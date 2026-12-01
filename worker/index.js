// Fotos que suben los clientes para productos personalizados (placas, etc.)
const FOTO_MAX_BYTES = 15 * 1024 * 1024;
const FOTO_TTL = 180 * 24 * 3600; // se borran solas a los 6 meses
const FOTO_ID = /^[a-f0-9]{32}$/;
const FOTO_MAX_POR_HORA = 20;

// Nombre de los productos personalizados (chanclas, etc.)
const NOMBRE = /^[\p{L}\p{N}][\p{L}\p{N} -]{0,11}$/u;

// ── Vales de premio (tabla "vales" en D1, ver schema.sql) ──────────────────────
// Cada código vale lo que cuesta su producto de premio (columna "producto") y se descuenta de
// cualquier compra en la tienda, una sola vez. El código se reserva al ir a pagar
// y queda usado cuando Stripe confirma el pedido; si el cliente abandona el pago, se libera.
const VALE_MAX_FALLOS = 5;
const VALE_VENTANA_MS = 15 * 60 * 1000;
const normalizarVale = c => (typeof c === 'string' ? c : '').toUpperCase().replace(/[\s-]/g, '');

// Valor del vale en céntimos: el precio actual del producto del premio en el catálogo
const valeValorCent = (catalog, vale) => {
  const p = (catalog || []).find(x => x.id === vale.producto);
  return p && p.price > 0 ? Math.round(p.price * 100) : 0;
};

class ValeError extends Error {
  constructor(message, status = 400, motivo = 'error') { super(message); this.status = status; this.motivo = motivo; }
}

// Límite anti fuerza bruta: solo cuentan los códigos que no existen
async function valeLimite(env, ip) {
  const desde = Date.now() - VALE_VENTANA_MS;
  const { n } = await env.VALES.prepare('SELECT COUNT(*) AS n FROM vale_intentos WHERE ip = ? AND ts > ?').bind(ip, desde).first();
  if (n >= VALE_MAX_FALLOS) {
    throw new ValeError('Demasiados intentos con códigos incorrectos. Espera 15 minutos y vuelve a probar.', 429, 'limite');
  }
}

async function valeFallo(env, ip) {
  await env.VALES.batch([
    env.VALES.prepare('INSERT INTO vale_intentos (ip, ts) VALUES (?, ?)').bind(ip, Date.now()),
    env.VALES.prepare('DELETE FROM vale_intentos WHERE ts < ?').bind(Date.now() - VALE_VENTANA_MS),
  ]);
}

async function stripeApi(env, method, path, body) {
  const res = await fetch('https://api.stripe.com/v1/' + path, {
    method,
    headers: { 'Authorization': 'Bearer ' + env.STRIPE_SECRET_KEY, 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });
  return { ok: res.ok, data: await res.json() };
}

// Busca el vale y pone al día su estado con Stripe. Con liberar=true (al ir a pagar), una
// reserva con el pago todavía abierto se cancela para que el cliente pueda volver a intentarlo.
async function valeBuscar(env, gymId, codigoCliente, ip, liberar) {
  await valeLimite(env, ip);
  const codigo = normalizarVale(codigoCliente);
  const vale = /^[A-Z0-9]{4,32}$/.test(codigo)
    ? await env.VALES.prepare('SELECT * FROM vales WHERE codigo = ? AND campana = ?').bind(codigo, gymId).first()
    : null;
  if (!vale) {
    await valeFallo(env, ip);
    throw new ValeError('Ese código no existe. Revisa que esté bien escrito.', 404, 'no_existe');
  }

  if (vale.estado === 'reservado') {
    const usado = () => env.VALES.prepare("UPDATE vales SET estado = 'usado', usado_at = ? WHERE codigo = ? AND estado = 'reservado'").bind(Date.now(), codigo).run();
    const soltar = () => env.VALES.prepare("UPDATE vales SET estado = 'libre', session_id = NULL, reservado_at = NULL WHERE codigo = ? AND estado = 'reservado' AND session_id IS ?").bind(codigo, vale.session_id).run();
    if (vale.session_id) {
      const { data: s } = await stripeApi(env, 'GET', 'checkout/sessions/' + vale.session_id);
      if (s.status === 'complete') { await usado(); vale.estado = 'usado'; }
      else if (s.status === 'expired') { await soltar(); vale.estado = 'libre'; }
      else if (s.status === 'open' && liberar) {
        const exp = await stripeApi(env, 'POST', `checkout/sessions/${vale.session_id}/expire`);
        if (exp.ok) { await soltar(); vale.estado = 'libre'; }
        else { // no se pudo cancelar: probablemente se acaba de pagar
          const { data: s2 } = await stripeApi(env, 'GET', 'checkout/sessions/' + vale.session_id);
          if (s2.status === 'complete') { await usado(); vale.estado = 'usado'; }
        }
      }
    } else if (Date.now() - vale.reservado_at > 2 * 60 * 1000) {
      await soltar(); vale.estado = 'libre'; // reserva que se quedó a medias (error al crear el pago)
    }
  }

  if (vale.estado === 'usado') {
    throw new ValeError(`El vale ${vale.visible} ya se ha canjeado.`, 409, 'usado');
  }
  if (vale.estado === 'reservado' && liberar) {
    throw new ValeError(`El vale ${vale.visible} se está usando en otro pedido ahora mismo. Prueba en un par de minutos.`, 409, 'en_uso');
  }
  return vale;
}

// ── Aviso de pedido por email ───────────────────────────────────────────────────
// Stripe llama a /stripe-webhook cuando se confirma un pago y el worker manda por Resend
// un email con todo lo que hay que preparar. Secretos (wrangler secret put):
//   STRIPE_WEBHOOK_SECRET  whsec_... del endpoint del webhook en Stripe
//   RESEND_API_KEY         re_... de resend.com (dominio brandingcorp.es verificado)
// Opcionales (vars): PEDIDOS_EMAIL (a quién llega) y PEDIDOS_FROM (remitente).
const PEDIDOS_EMAIL = 'contacto@brandingcorp.es';
const PEDIDOS_FROM = 'BrandingCorp Pedidos <pedidos@brandingcorp.es>';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const euros = cents => (cents / 100).toLocaleString('es-ES', { style: 'currency', currency: 'EUR' });

// Firma del webhook: HMAC-SHA256 de "timestamp.cuerpo" con el secreto whsec_
async function stripeFirmaValida(cuerpo, cabecera, secreto) {
  if (!cabecera || !secreto) return false;
  const partes = cabecera.split(',').map(p => p.split('='));
  const t = partes.find(([k]) => k === 't')?.[1];
  const firmas = partes.filter(([k]) => k === 'v1').map(([, v]) => v);
  if (!t || !firmas.length || Math.abs(Date.now() / 1000 - Number(t)) > 300) return false;
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secreto), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`${t}.${cuerpo}`)));
  const hex = [...mac].map(b => b.toString(16).padStart(2, '0')).join('');
  return firmas.some(f => f.length === hex.length && [...f].reduce((d, c, i) => d | (c.charCodeAt(0) ^ hex.charCodeAt(i)), 0) === 0);
}

async function emailPedido(env, session) {
  const { data: li } = await stripeApi(env, 'GET', `checkout/sessions/${session.id}/line_items?limit=100&expand[]=data.price.product`);
  const lineas = (li.data || []).map(l => ({
    nombre: l.description || l.price?.product?.name || 'Producto',
    detalle: l.price?.product?.description || '',
    qty: l.quantity,
    total: l.amount_total,
  }));

  const meta = session.metadata || {};
  const gymId = meta.gym_id || 'desconocido';
  let gymNombre = gymId;
  try {
    const cfg = await (await fetch(`https://brandingcorp.es/g/${gymId}/config.json`)).json();
    gymNombre = cfg.gym?.name || gymId;
  } catch { /* sin nombre bonito, vale el id */ }

  const c = session.customer_details || {};
  const a = c.address || {};
  const direccion = [a.line1, a.line2, [a.postal_code, a.city].filter(Boolean).join(' '), a.state, a.country].filter(Boolean).join(', ');
  const nif = (c.tax_ids || []).map(t => t.value).join(', ');
  const fotos = Object.keys(meta).filter(k => k.startsWith('foto_')).sort().map(k => meta[k]);
  const urlStripe = `https://dashboard.stripe.com/${session.livemode ? '' : 'test/'}` +
    (session.payment_intent ? `payments/${session.payment_intent}` : `checkout/sessions/${session.id}`);
  const prueba = session.livemode ? '' : '[PRUEBA] ';

  const fila = (k, v) => v ? `<tr><td style="padding:4px 12px 4px 0;color:#666;vertical-align:top">${esc(k)}</td><td style="padding:4px 0">${v}</td></tr>` : '';
  const html = `<div style="font-family:Arial,sans-serif;font-size:14px;color:#111;max-width:600px">
<h2 style="margin:0 0 4px">${esc(prueba)}Nuevo pedido · ${esc(gymNombre)}</h2>
<p style="margin:0 0 16px;color:#666">${esc(new Date(session.created * 1000).toLocaleString('es-ES', { timeZone: 'Europe/Madrid' }))}</p>
<h3 style="margin:16px 0 8px;border-bottom:2px solid #C41C1C;padding-bottom:4px">Qué preparar</h3>
<table style="border-collapse:collapse;width:100%">${lineas.map(l => `<tr>
<td style="padding:8px 8px 8px 0;border-bottom:1px solid #eee;vertical-align:top;font-weight:bold;white-space:nowrap">${l.qty} ×</td>
<td style="padding:8px 0;border-bottom:1px solid #eee"><b>${esc(l.nombre)}</b>${l.detalle ? `<br><span style="color:#444">${esc(l.detalle)}</span>` : ''}</td>
<td style="padding:8px 0 8px 8px;border-bottom:1px solid #eee;text-align:right;white-space:nowrap">${esc(euros(l.total))}</td></tr>`).join('')}
<tr><td></td><td style="padding:8px 0;text-align:right"><b>Total</b></td><td style="padding:8px 0 8px 8px;text-align:right"><b>${esc(euros(session.amount_total || 0))}</b></td></tr></table>
${fotos.length ? `<h3 style="margin:16px 0 8px;border-bottom:2px solid #C41C1C;padding-bottom:4px">Fotos para imprimir</h3><ul>${fotos.map(f => {
    const m = f.match(/^(.*): (https:\/\/\S+)$/);
    return m ? `<li>${esc(m[1])}: <a href="${esc(m[2])}">ver / descargar foto</a></li>` : `<li>${esc(f)}</li>`;
  }).join('')}</ul>` : ''}
${meta.vale ? `<p><b>Vale canjeado:</b> ${esc(meta.vale)}</p>` : ''}
<h3 style="margin:16px 0 8px;border-bottom:2px solid #C41C1C;padding-bottom:4px">Cliente</h3>
<table style="border-collapse:collapse">${fila('Nombre', esc(c.name))}${fila('Email', c.email ? `<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>` : '')}${fila('Teléfono', esc(c.phone))}${fila('Dirección', esc(direccion))}${fila('NIF/CIF', esc(nif))}</table>
<p style="margin-top:24px"><a href="${esc(urlStripe)}" style="background:#C41C1C;color:#fff;padding:10px 16px;text-decoration:none;border-radius:2px">Ver el pedido en Stripe</a></p>
<p style="color:#999;font-size:12px">Responde a este email para escribir directamente al cliente.</p></div>`;

  const texto = [
    `${prueba}Nuevo pedido · ${gymNombre}`, '',
    'QUÉ PREPARAR:',
    ...lineas.map(l => `- ${l.qty} × ${l.nombre}${l.detalle ? ` (${l.detalle})` : ''}: ${euros(l.total)}`),
    `Total: ${euros(session.amount_total || 0)}`,
    ...(fotos.length ? ['', 'FOTOS:', ...fotos.map(f => '- ' + f)] : []),
    ...(meta.vale ? ['', 'Vale: ' + meta.vale] : []),
    '', 'CLIENTE:', c.name, c.email, c.phone, direccion, nif ? 'NIF/CIF: ' + nif : null,
    '', 'Stripe: ' + urlStripe,
  ].filter(v => v != null && v !== false).join('\n');

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { 'Authorization': 'Bearer ' + env.RESEND_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.PEDIDOS_FROM || PEDIDOS_FROM,
      to: (env.PEDIDOS_EMAIL || PEDIDOS_EMAIL).split(',').map(s => s.trim()),
      reply_to: c.email || undefined,
      subject: `${prueba}🛒 Pedido ${gymNombre} · ${euros(session.amount_total || 0)} · ${c.name || c.email || 'cliente'}`,
      html,
      text: texto,
    }),
  });
  if (!res.ok) throw new Error('Resend ' + res.status + ': ' + await res.text());
}

async function stripeWebhook(request, env) {
  const cuerpo = await request.text();
  if (!(await stripeFirmaValida(cuerpo, request.headers.get('Stripe-Signature'), env.STRIPE_WEBHOOK_SECRET))) {
    return new Response('Firma no válida', { status: 400 });
  }
  const evento = JSON.parse(cuerpo);
  const session = evento.data?.object;
  const pagado = evento.type === 'checkout.session.async_payment_succeeded' ||
    (evento.type === 'checkout.session.completed' && session?.payment_status !== 'unpaid');
  if (!pagado) return new Response('ignorado');

  // El vale del pedido queda usado ya (antes solo se marcaba al volver a consultarlo)
  if (env.VALES) {
    await env.VALES.prepare("UPDATE vales SET estado = 'usado', usado_at = ? WHERE session_id = ? AND estado = 'reservado'")
      .bind(Date.now(), session.id).run().catch(() => {});
  }

  // Stripe puede repetir el aviso: un solo email por pedido
  const marca = 'pedido-avisado:' + session.id;
  if (await env.FOTOS.get(marca)) return new Response('ya avisado');
  await emailPedido(env, session); // si falla, Stripe lo reintenta
  await env.FOTOS.put(marca, '1', { expirationTtl: 60 * 24 * 3600 });
  return new Response('ok');
}

// Detecta el formato por los primeros bytes, sin fiarse de lo que diga el navegador
function fotoType(b) {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return 'image/png';
  const ascii = (from, to) => String.fromCharCode(...b.slice(from, to));
  if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return 'image/webp';
  if (ascii(4, 8) === 'ftyp' && /^(heic|heix|mif1|msf1)$/.test(ascii(8, 12))) return 'image/heic';
  return null;
}

export default {
  async fetch(request, env) {
    // CORS para permitir llamadas desde brandingcorp.es
    const headers = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Content-Type': 'application/json',
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers });
    }

    const { pathname } = new URL(request.url);

    // Stripe avisa de cada pago confirmado → email con el pedido
    if (pathname === '/stripe-webhook' && request.method === 'POST') {
      try {
        return await stripeWebhook(request, env);
      } catch (err) {
        return new Response('Error: ' + err.message, { status: 500 });
      }
    }

    // Subir foto: devuelve un id que la tienda guarda en el carrito
    if (pathname === '/foto' && request.method === 'POST') {
      // Límite por IP para que nadie use el worker como almacén de fotos gratis
      const ipFoto = request.headers.get('CF-Connecting-IP') || 'desconocida';
      const rlKey = `rl-foto:${ipFoto}:${Math.floor(Date.now() / 3600000)}`;
      const subidas = Number(await env.FOTOS.get(rlKey)) || 0;
      if (subidas >= FOTO_MAX_POR_HORA) {
        return new Response(JSON.stringify({ error: 'Has subido demasiadas fotos. Espera un rato y vuelve a probar.' }), { status: 429, headers });
      }
      await env.FOTOS.put(rlKey, String(subidas + 1), { expirationTtl: 3700 });
      const bytes = new Uint8Array(await request.arrayBuffer());
      if (bytes.length > FOTO_MAX_BYTES) {
        return new Response(JSON.stringify({ error: 'La foto pesa demasiado (máximo 15 MB).' }), { status: 413, headers });
      }
      const type = fotoType(bytes);
      if (!type) {
        return new Response(JSON.stringify({ error: 'El archivo no es una foto válida (JPG, PNG, WEBP o HEIC).' }), { status: 400, headers });
      }
      const id = crypto.randomUUID().replace(/-/g, '');
      await env.FOTOS.put('foto:' + id, bytes, { expirationTtl: FOTO_TTL, metadata: { type } });
      await env.FOTOS.put('ok:' + id, '1', { expirationTtl: FOTO_TTL });
      return new Response(JSON.stringify({ id }), { headers });
    }

    // Ver/descargar foto (el enlace llega en el pedido de Stripe)
    const fotoMatch = pathname.match(/^\/foto\/([a-f0-9]{32})$/);
    if (fotoMatch && request.method === 'GET') {
      const { value, metadata } = await env.FOTOS.getWithMetadata('foto:' + fotoMatch[1], { type: 'arrayBuffer' });
      if (!value) return new Response('Foto no encontrada o caducada', { status: 404 });
      return new Response(value, {
        headers: {
          'Content-Type': metadata?.type || 'application/octet-stream',
          'Cache-Control': 'private, max-age=86400',
          'Access-Control-Allow-Origin': '*',
        },
      });
    }

    const ip = request.headers.get('CF-Connecting-IP') || 'desconocida';

    // Comprobar un vale desde el carrito (no lo reserva ni lo gasta)
    if (pathname === '/vale/comprobar' && request.method === 'POST') {
      try {
        const { gym_id, codigo } = await request.json();
        const vale = await valeBuscar(env, String(gym_id || ''), codigo, ip, false);
        const catalog = (await (await fetch(`https://brandingcorp.es/g/${gym_id}/config.json?v=${Date.now()}`, { cf: { cacheTtl: 0 } })).json()).products;
        const valor = valeValorCent(catalog, vale);
        if (!valor) throw new ValeError(`El vale ${vale.visible} no se puede usar ahora mismo. Escríbenos y lo solucionamos.`, 400, 'sin_valor');
        return new Response(JSON.stringify({ ok: true, codigo: vale.visible, producto: vale.producto, valor: valor / 100 }), { headers });
      } catch (err) {
        if (err instanceof ValeError) return new Response(JSON.stringify({ error: err.message, motivo: err.motivo }), { status: err.status, headers });
        return new Response(JSON.stringify({ error: 'Error interno: ' + err.message }), { status: 500, headers });
      }
    }

    if (request.method !== 'POST' || pathname !== '/') {
      return new Response(JSON.stringify({ error: 'Método no permitido' }), { status: 405, headers });
    }

    let valeReservado = null; // si falla la creación del pago, se libera
    try {
      const { items, gym_id, success_url, cancel_url, vale: valeCodigo } = await request.json();

      if (!items || items.length === 0) {
        return new Response(JSON.stringify({ error: 'Carrito vacío' }), { status: 400, headers });
      }

      // Los precios se leen del catálogo publicado, nunca del navegador del cliente
      if (!/^[a-z0-9-]+$/.test(gym_id || '')) {
        return new Response(JSON.stringify({ error: 'Tienda no válida' }), { status: 400, headers });
      }
      const configRes = await fetch(`https://brandingcorp.es/g/${gym_id}/config.json?v=${Date.now()}`, { cf: { cacheTtl: 0 } });
      if (!configRes.ok) {
        return new Response(JSON.stringify({ error: 'Tienda no encontrada' }), { status: 400, headers });
      }
      const catalog = (await configRes.json()).products;

      const line_items = [];
      const fotos = []; // enlaces a las fotos de los productos personalizados
      const nombres = []; // nombres que hay que imprimir en los productos personalizados
      const modelos = []; // modelo elegido en productos con varios diseños (calcetines, etc.)
      const origin = new URL(request.url).origin;
      for (const item of items) {
        const product = catalog.find(p => p.id === item.id);
        const qty = Number(item.qty);
        if (!product || !Number.isInteger(qty) || qty < 1 || qty > 50 || !product.sizes.includes(item.size)) {
          return new Response(JSON.stringify({ error: 'El carrito ha cambiado. Recarga la página e inténtalo de nuevo.' }), { status: 400, headers });
        }
        if (product.needs_photo) {
          if (!FOTO_ID.test(item.photo || '') || !(await env.FOTOS.get('ok:' + item.photo))) {
            return new Response(JSON.stringify({ error: `Falta la foto de «${product.name}». Quítalo del carrito y vuelve a añadirlo subiendo la foto.` }), { status: 400, headers });
          }
          fotos.push(`${product.name} x${qty}: ${origin}/foto/${item.photo}`);
        }
        if (product.needs_name) {
          if (typeof item.nombre !== 'string' || !NOMBRE.test(item.nombre)) {
            return new Response(JSON.stringify({ error: `Falta el nombre de «${product.name}». Quítalo del carrito y vuelve a añadirlo escribiendo el nombre.` }), { status: 400, headers });
          }
          nombres.push(`${product.name}, talla ${item.size}, x${qty}: ${item.nombre}`);
        }
        let modelo = '';
        if (product.models) {
          const ids = item.modelo;
          if (!Array.isArray(ids) || ids.length !== (product.model_slots || 1) || !ids.every(id => product.models.some(m => m.id === id))) {
            return new Response(JSON.stringify({ error: `Falta el modelo de «${product.name}». Quítalo del carrito y vuelve a añadirlo eligiendo el modelo.` }), { status: 400, headers });
          }
          const labels = ids.map(id => product.models.find(m => m.id === id).label);
          modelo = (labels.length > 1 ? 'Modelos: ' : 'Modelo: ') + labels.join(' + ');
          modelos.push(`${product.name}, talla ${item.size}, x${qty}: ${labels.join(' + ')}`);
        }
        const desc = [
          modelo,
          product.sizes.length > 1 ? `Talla: ${item.size}` : '',
          product.needs_photo ? 'Con tu foto' : '',
          product.needs_name ? `Nombre: ${item.nombre}` : '',
        ].filter(Boolean).join(' · ');
        line_items.push({
          id: product.id,
          price_data: {
            currency: 'eur',
            product_data: {
              name: product.name,
              description: desc || undefined,
            },
            unit_amount: Math.round(product.price * 100), // céntimos
          },
          quantity: qty,
        });
      }

      // Vale de premio: vale lo que cuesta su producto en el catálogo (p. ej. la gorra, 15 €) y ese
      // importe se descuenta de lo que haya en el carrito, sea el producto que sea. Se reserva aquí
      // de forma atómica (solo una petición puede pasarlo de "libre" a "reservado").
      let vale = null;
      let valeValor = 0, valeUsado = 0; // céntimos
      if (valeCodigo) {
        vale = await valeBuscar(env, gym_id, valeCodigo, ip, true);
        valeValor = valeValorCent(catalog, vale);
        if (!valeValor) throw new ValeError(`El vale ${vale.visible} no se puede usar ahora mismo. Escríbenos y lo solucionamos.`, 400, 'sin_valor');
        // El descuento se aplica unidad a unidad, empezando por la más cara
        let resto = valeValor;
        for (const l of [...line_items].sort((a, b) => b.price_data.unit_amount - a.price_data.unit_amount)) {
          while (resto > 0 && l.quantity > 0 && l.price_data.unit_amount > 0) {
            const d = Math.min(resto, l.price_data.unit_amount);
            resto -= d; valeUsado += d;
            l.quantity--;
            line_items.splice(line_items.indexOf(l) + 1, 0, {
              ...l,
              quantity: 1,
              price_data: {
                ...l.price_data,
                unit_amount: l.price_data.unit_amount - d,
                product_data: { ...l.price_data.product_data, name: `${l.price_data.product_data.name} · Vale ${vale.visible} (−${euros(d)})` },
              },
            });
          }
        }
        for (let i = line_items.length - 1; i >= 0; i--) if (line_items[i].quantity < 1) line_items.splice(i, 1);

        const r = await env.VALES.prepare("UPDATE vales SET estado = 'reservado', session_id = NULL, reservado_at = ? WHERE codigo = ? AND estado = 'libre'")
          .bind(Date.now(), vale.codigo).run();
        if (r.meta.changes !== 1) {
          throw new ValeError(`El vale ${vale.visible} se está usando en otro pedido ahora mismo. Prueba en un par de minutos.`, 409, 'en_uso');
        }
        valeReservado = vale.codigo;
      }
      // Un pedido de 0 € (solo el premio) no tiene pago: Stripe no admite payment_intent_data
      const hayPago = line_items.some(l => l.price_data.unit_amount > 0);

      // Crear sesión de Stripe Checkout
      const body = new URLSearchParams();
      body.append('mode', 'payment');
      // Tras pagar solo se vuelve a la propia tienda (nada de redirigir a webs de terceros)
      const tienda = 'https://brandingcorp.es/g/' + gym_id + '/';
      const propia = u => typeof u === 'string' && u.startsWith(tienda) ? u : null;
      body.append('success_url', propia(success_url) || tienda + '?pedido=ok');
      body.append('cancel_url', propia(cancel_url) || tienda);
      body.append('locale', 'es');
      // En el pago (Stripe → Pagos → el pedido → Metadatos) aparece el enlace a cada foto, etc.
      const meta = (k, v) => {
        body.append(`metadata[${k}]`, v);
        if (hayPago) body.append(`payment_intent_data[metadata][${k}]`, v);
      };
      meta('gym_id', gym_id || 'desconocido');
      if (vale) meta('vale', `${vale.visible} (valor ${euros(valeValor)}, premio: ${vale.producto}) → descontado ${euros(valeUsado)}`);
      fotos.forEach((f, i) => meta(`foto_${i + 1}`, f));
      nombres.forEach((n, i) => meta(`nombre_${i + 1}`, n));
      modelos.forEach((m, i) => meta(`modelo_${i + 1}`, m));

      // Datos de facturación: Stripe los pide en la propia página de pago
      body.append('billing_address_collection', 'required');
      body.append('phone_number_collection[enabled]', 'true');
      body.append('tax_id_collection[enabled]', 'true'); // NIF/CIF opcional para empresas

      line_items.forEach((item, i) => {
        body.append(`line_items[${i}][price_data][currency]`, item.price_data.currency);
        body.append(`line_items[${i}][price_data][unit_amount]`, item.price_data.unit_amount);
        body.append(`line_items[${i}][price_data][product_data][name]`, item.price_data.product_data.name);
        if (item.price_data.product_data.description) {
          body.append(`line_items[${i}][price_data][product_data][description]`, item.price_data.product_data.description);
        }
        body.append(`line_items[${i}][quantity]`, item.quantity);
      });

      const stripeRes = await fetch('https://api.stripe.com/v1/checkout/sessions', {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer ' + env.STRIPE_SECRET_KEY,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: body.toString(),
      });

      const session = await stripeRes.json();

      if (!stripeRes.ok) {
        throw new Error(session.error?.message || 'Error de Stripe');
      }

      if (valeReservado) {
        await env.VALES.prepare('UPDATE vales SET session_id = ? WHERE codigo = ?').bind(session.id, valeReservado).run();
      }
      return new Response(JSON.stringify({ url: session.url }), { headers });

    } catch (err) {
      if (valeReservado) {
        await env.VALES.prepare("UPDATE vales SET estado = 'libre', reservado_at = NULL WHERE codigo = ? AND estado = 'reservado' AND session_id IS NULL")
          .bind(valeReservado).run().catch(() => {});
      }
      if (err instanceof ValeError) {
        return new Response(JSON.stringify({ error: err.message, motivo: err.motivo }), { status: err.status, headers });
      }
      return new Response(JSON.stringify({ error: 'Error: ' + err.message }), { status: 500, headers });
    }
  }
};
