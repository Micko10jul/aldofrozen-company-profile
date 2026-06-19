// NAVBAR SCROLL
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 50);
}, {passive:true});

// HAMBURGER
const hamburger = document.getElementById('hamburger');
const navMenu   = document.getElementById('navMenu');
hamburger?.addEventListener('click', () => navMenu.classList.toggle('open'));
document.querySelectorAll('.nav-link').forEach(l => l.addEventListener('click', () => navMenu.classList.remove('open')));

// COUNTER
function animCount(el){
  const target = parseInt(el.dataset.target);
  const dur = 1600, step = target/(dur/16);
  let cur = 0;
  const t = setInterval(()=>{ cur=Math.min(cur+step,target); el.textContent=Math.floor(cur); if(cur>=target)clearInterval(t); },16);
}

// INTERSECTION OBSERVER
const io = new IntersectionObserver(entries=>{
  entries.forEach(e=>{
    if(e.isIntersecting){
      e.target.classList.add('visible');
      io.unobserve(e.target);
    }
  });
},{threshold:.15});
document.querySelectorAll('.fade-up').forEach(el=>io.observe(el));

// COUNTER SECTION
const cSec = document.querySelector('.counter-sec');
if(cSec){
  const cio = new IntersectionObserver(entries=>{
    entries.forEach(e=>{
      if(e.isIntersecting){
        document.querySelectorAll('.c-num').forEach(el=>{ if(!el.dataset.done){el.dataset.done='1';animCount(el);} });
        cio.unobserve(e.target);
      }
    });
  },{threshold:.3});
  cio.observe(cSec);
}

// BRAND FILTER & DYNAMIC LOAD
let searchQ = '';

function initFilterLogic() {
  const tabs  = document.querySelectorAll('.tab-btn');
  const cards = document.querySelectorAll('.prod-card');

  function applyFilter(){
    const active = document.querySelector('.tab-btn.active')?.dataset.brand || 'all';
    cards.forEach(c=>{
      const brandMatch = active === 'all' || c.dataset.brand === active;
      const nameMatch  = !searchQ || c.querySelector('.prod-name').textContent.toLowerCase().includes(searchQ);
      c.classList.toggle('hidden', !(brandMatch && nameMatch));
    });
  }

  tabs.forEach(btn=>{
    btn.addEventListener('click',()=>{
      tabs.forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      applyFilter();
    });
  });

  const searchEl = document.getElementById('prodSearch');
  if(searchEl){
    searchEl.addEventListener('input', e=>{ searchQ=e.target.value.toLowerCase().trim(); applyFilter(); });
  }
}

// Initial binding for static fallbacks
initFilterLogic();

// Fetch real-time products from database API
const brandTabsContainer = document.getElementById('brandTabs');
const prodGridContainer = document.getElementById('prodGrid');

if (brandTabsContainer && prodGridContainer) {
  fetch('/admin/api/public/produk')
    .then(response => {
      if (!response.ok) throw new Error('Network response was not ok');
      return response.json();
    })
    .then(brands => {
      if (!brands || brands.length === 0) return;

      // 1. Generate Brand Tabs
      let tabsHtml = `<button class="tab-btn active" data-brand="all"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>Semua</button>`;
      
      // 2. Generate Product Cards
      let cardsHtml = '';

      brands.forEach(brand => {
        const brandSlug = brand.nama_brand.toLowerCase().replace(/[^a-z0-9]/g, '-');
        
        // Hanya tampilkan tab jika brand memiliki produk
        if (brand.produk && brand.produk.length > 0) {
          // Custom SVG icon logic or default icon
          tabsHtml += `<button class="tab-btn" data-brand="${brandSlug}"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>${brand.nama_brand}</button>`;

          brand.produk.forEach(prod => {
            cardsHtml += `
              <div class="prod-card" data-brand="${brandSlug}">
                <span class="prod-brand b-${brandSlug}">${brand.nama_brand}</span>
                <div class="prod-name">${prod.nama_produk.toUpperCase()}</div>
                <div class="prod-qty">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
                  </svg>
                  Per ${prod.satuan || 'Karton'}
                </div>
              </div>`;
          });
        }
      });

      // Update DOM dengan data real-time
      brandTabsContainer.innerHTML = tabsHtml;
      prodGridContainer.innerHTML = cardsHtml;

      // Re-initialize filter listeners for new elements
      initFilterLogic();
    })
    .catch(err => {
      console.warn('Menggunakan fallback data statis. Gagal memuat data API real-time:', err);
    });
}

// ACTIVE NAV
const sections  = document.querySelectorAll('section[id]');
const navLinks2 = document.querySelectorAll('.nav-link[href^="#"]');
window.addEventListener('scroll',()=>{
  let cur='';
  sections.forEach(s=>{ if(window.scrollY>=s.offsetTop-130) cur=s.id; });
  navLinks2.forEach(l=>l.classList.toggle('active',l.getAttribute('href')==='#'+cur));
},{passive:true});

// SMOOTH CARD APPEAR ANIMATION
const st=document.createElement('style');
st.textContent=`@keyframes ca{from{opacity:0;transform:translateY(14px) scale(.97)}to{opacity:1;transform:none}}.prod-card:not(.hidden){animation:ca .25s ease forwards}`;
document.head.appendChild(st);
