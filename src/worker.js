/* Mega Truck's · Cloudflare Worker
   Serve os arquivos do site e, na página inicial, acrescenta a lista de produtos
   em HTML simples (<noscript>) e em dados estruturados, para buscadores e
   ferramentas que não rodam JavaScript. O visual do site não muda. */
const PROJECT = 'mega-trucks';
const CAMPOS = ['name', 'price', 'oldPrice', 'category', 'vehicle', 'desc', 'active', 'pos'];
const CACHE_SEG = 600; // 10 minutos

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const brl = n => 'R$ ' + Number(n || 0).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
function valor(v) {
  if (!v) return null;
  if ('stringValue' in v) return v.stringValue;
  if ('doubleValue' in v) return Number(v.doubleValue);
  if ('integerValue' in v) return Number(v.integerValue);
  if ('booleanValue' in v) return v.booleanValue;
  return null;
}

async function produtos(ctx) {
  const url = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/products?pageSize=300&` +
    CAMPOS.map(c => 'mask.fieldPaths=' + c).join('&');
  const cache = caches.default, chave = new Request(url);
  let r = await cache.match(chave);
  if (!r) {
    r = await fetch(url, { cf: { cacheTtl: CACHE_SEG } });
    if (!r.ok) return [];
    r = new Response(r.body, r); r.headers.set('Cache-Control', 'public, max-age=' + CACHE_SEG);
    ctx.waitUntil(cache.put(chave, r.clone()));
  }
  const j = await r.json();
  return (j.documents || []).map(d => {
    const f = d.fields || {}, o = {};
    CAMPOS.forEach(c => { o[c] = valor(f[c]); });
    return o;
  }).filter(p => p.name && p.active !== false)
    .sort((a, b) => (a.pos ?? 1e9) - (b.pos ?? 1e9) || String(a.name).localeCompare(String(b.name), 'pt-BR'));
}

function blocos(lista, base) {
  const itens = lista.map(p => `<li><b>${esc(p.name)}</b> — ${brl(p.price)}${p.oldPrice > p.price ? ` (de ${brl(p.oldPrice)})` : ''}${p.category ? ` · ${esc(p.category)}` : ''}${p.vehicle ? ` · ${esc(p.vehicle)}` : ''}${p.desc ? ` · ${esc(p.desc)}` : ''}</li>`).join('');
  const html = `<noscript><section aria-label="Catálogo"><h2>Catálogo da Mega Truck's</h2><p>Acessórios e guinchos para caminhão em Ponta Grossa (PR). Peça pelo WhatsApp ou ligue (42) 3227-3632.</p><ul>${itens}</ul></section></noscript>`;
  const ld = {
    '@context': 'https://schema.org', '@type': 'ItemList', name: "Catálogo Mega Truck's",
    itemListElement: lista.map((p, i) => ({
      '@type': 'ListItem', position: i + 1,
      item: { '@type': 'Product', name: p.name, category: p.category || undefined, description: p.desc || undefined,
        offers: { '@type': 'Offer', price: Number(p.price || 0).toFixed(2), priceCurrency: 'BRL', url: base } }
    }))
  };
  return html + `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const resp = await env.ASSETS.fetch(request);
    const inicio = url.pathname === '/' || url.pathname === '/index.html';
    if (!inicio || request.method !== 'GET' || !resp.ok || !(resp.headers.get('content-type') || '').includes('text/html')) return resp;
    let extra = '';
    try { const l = await produtos(ctx); if (l.length) extra = blocos(l, url.origin + '/'); } catch (e) { /* sem catálogo extra, o site segue normal */ }
    if (!extra) return resp;
    return new HTMLRewriter().on('body', { element(el) { el.append(extra, { html: true }); } }).transform(resp);
  }
};
