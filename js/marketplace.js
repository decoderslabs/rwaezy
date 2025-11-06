(function(){
  const state = {
    assets: [],
    filtered: [],
  };

  function fmtUSD(n){
    return '$' + Number(n).toLocaleString(undefined, {maximumFractionDigits: 0});
  }
  function pct(n){
    return (Number(n).toFixed(1)) + '%';
  }
  function pctBar(current, total){
    const v = total > 0 ? Math.max(0, Math.min(100, (current/total)*100)) : 0;
    return `<div class="mp-progress"><div class="mp-progress__bar" style="width:${v}%"></div></div>`;
  }

  function computeKpis(list){
    const count = list.length;
    const totalValue = list.reduce((s,a)=>s + (a.valueUSD||0), 0);
    const avgYield = count ? (list.reduce((s,a)=>s + (a.estYield||0), 0) / count) : 0;
    const authenticated = list.filter(a=>a.authenticated).length;
    return {count, totalValue, avgYield, authenticated};
  }

  function renderKpis(){
    const {count, totalValue, avgYield, authenticated} = computeKpis(state.filtered);
    const k1 = document.getElementById('kpi-assets');
    const k2 = document.getElementById('kpi-total');
    const k3 = document.getElementById('kpi-yield');
    const k4 = document.getElementById('kpi-auth');
    if(k1) k1.textContent = String(count);
    if(k2) k2.textContent = fmtUSD(totalValue);
    if(k3) k3.textContent = pct(avgYield);
    if(k4) k4.textContent = String(authenticated);
  }

  function cardHTML(a){
    const tokens = `${a.tokensAvailable.toLocaleString()} / ${a.tokensTotal.toLocaleString()}`;
    return `
      <div class="col-12 col-md-6 col-xl-3 mxd-blog-preview__item mxd-grid-item animate-card-4">
        <a class="mxd-blog-preview__media" href="project-details.html">
          <div class="mxd-blog-preview__image parallax-img-small">
            <img class="parallax-img-small" src="${a.image}" alt="${a.name}">
          </div>
          <div class="mxd-preview-hover">
            <i class="mxd-preview-hover__icon"><img src="img/icons/icon-eye.svg" alt="View"></i>
          </div>
          <div class="mxd-blog-preview__tags">
            ${a.authenticated ? '<span class="tag tag-default tag-permanent">Authenticated</span>' : ''}
            <span class="tag tag-default tag-permanent">${a.category}</span>
          </div>
        </a>
        <div class="mxd-blog-preview__data">
          <p class="anim-uni-in-up">${a.name}</p>
          <p class="t-xsmall t-muted anim-uni-in-up">${a.location}</p>
          <p class="t-xsmall anim-uni-in-up">${fmtUSD(a.valueUSD)} · <span class="t-success">${pct(a.estYield)}</span> · Tokens ${tokens}</p>
          ${pctBar(a.tokensAvailable, a.tokensTotal)}
          <a class="btn btn-line-xsmall btn-muted slide-right anim-no-delay" href="project-details.html"><span class="btn-caption">Invest Now</span><i class="ph ph-arrow-right"></i></a>
        </div>
      </div>`;
  }

  function renderGrid(){
    const grid = document.getElementById('marketplace-grid');
    if(!grid) return;
    grid.innerHTML = state.filtered.map(cardHTML).join('');
  }

  function applyFilters(){
    const q = (document.getElementById('mp-search')?.value || '').toLowerCase();
    const f = (document.getElementById('mp-filter')?.value || 'All');
    state.filtered = state.assets.filter(a=>{
      const matchesText = !q || (a.name.toLowerCase().includes(q) || a.location.toLowerCase().includes(q));
      const matchesCat = f === 'All' || a.category === f;
      return matchesText && matchesCat;
    });
    renderKpis();
    renderGrid();
  }

  function bindToolbar(){
    const s = document.getElementById('mp-search');
    const f = document.getElementById('mp-filter');
    if(s) s.addEventListener('input', applyFilters);
    if(f) f.addEventListener('change', applyFilters);
  }

  async function init(){
    let data = null;
    try {
      const res = await fetch('data/assets.json', {cache:'no-store'});
      if (res.ok) {
        data = await res.json();
      }
    } catch (e) {
      // likely blocked by file:// CORS; we'll try inline fallback
    }
    if (!data) {
      const inline = document.getElementById('assets-json');
      if (inline && inline.textContent) {
        try { data = JSON.parse(inline.textContent); } catch (_) {}
      }
    }
    if (!Array.isArray(data)) {
      console.warn('No marketplace data found. Ensure assets.json is served or inline script#assets-json exists.');
      data = [];
    }
    state.assets = data;
    state.filtered = data.slice();
    bindToolbar();
    renderKpis();
    renderGrid();
  }

  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', init);
  }else{
    init();
  }
})();
