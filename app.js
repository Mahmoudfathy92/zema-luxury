
function trackPixelEvent(eventName, params = {}) {
  try {
    if (typeof window.fbq === 'function') {
      if (window.META_PIXEL_ID && window.META_PIXEL_ID !== '') {
        window.fbq('track', eventName, params);
      }
    }
    console.info('%c[Meta Pixel: ' + eventName + ']', 'color: #1877F2; font-weight: bold; font-size: 11px;', params);
  } catch(err) {}
}

function toggleFitsTip(el) {
  if (!el) return;
  el.classList.toggle('is-highlighted');
}

function renderWhatFitsInside(p) {
  return '';
}

'use strict';
let CATALOG = window.ZEMA_CATALOG || [];
let config = structuredClone(window.ZEMA_CONFIG);
document.documentElement.classList.add('zm-static');
let apiOnline = false, csrf = '', admin = null, adminTab = 'orders';
const readStore = (key, fallback) => { try { return JSON.parse(localStorage.getItem('zema.'+key)) ?? fallback; } catch { return fallback; } };
const writeStore = (key,value) => { try { localStorage.setItem('zema.'+key,JSON.stringify(value)); } catch { toast('Browser storage is unavailable. Keep your order reference.'); } };
const state = {lang:'ar',currentView:'home',currentCategory:'all',selectedProductId:null,heroIdx:0,cart:readStore('cart',[]),wishlist:readStore('wishlist',[]),recent:readStore('recent',[]),variant:'default',sort:'featured',query:'',checkoutGov:'',orders:readStore('orders',[])};
const e = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money = n => Number(n).toLocaleString('en-EG')+' EGP';
const byId = id => CATALOG.find(p=>p.id===id);
const variants = p => p.variants?.length ? p.variants : [{id:'default',color:p.color,hex:p.hex,image:p.image,detail:p.detail,stock:p.stock}];
const variantFor = (p,id='default') => variants(p).find(v=>v.id===id) || variants(p)[0];
const asset = file => { const s=String(file||''); if (/^https:\/\//i.test(s)) return s; if (/^[\w./-]+$/.test(s) && !s.includes('..')) return s.startsWith('media/') || s==='zema-logo.png' ? s : 'media/'+s; return 'media/studio-classic-shoulder.webp'; };
const mediaPath = asset;
const MEDIA_ASSETS = {'hero-01-ivory.webp':'media/hero-01-ivory.webp','hero-02-chocolate.webp':'media/hero-02-chocolate.webp'};
function toast(message) { const box=document.getElementById('toast');box.textContent=message;box.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>box.classList.remove('show'),4500); }
function persist(){writeStore('cart',state.cart);writeStore('wishlist',state.wishlist);writeStore('recent',state.recent);const wb=document.getElementById('wishBadge');if(wb)wb.textContent=state.wishlist.length;const dwb=document.getElementById('dockWishBadge');if(dwb){dwb.textContent=state.wishlist.length;dwb.style.display=state.wishlist.length>0?'flex':'none';}const drw=document.getElementById('drawerWishBadge');if(drw)drw.textContent=state.wishlist.length;}
function cleanCart(){state.cart=Array.isArray(state.cart)?state.cart.filter(x=>x&&typeof x==='object'&&byId(x.id)&&variants(byId(x.id)).some(v=>v.id===(x.variant||'default'))&&Number.isInteger(x.qty)&&x.qty>0).map(x=>({...x,variant:x.variant||'default',qty:Math.min(x.qty,variantFor(byId(x.id),x.variant).stock)})).filter(x=>x.qty>0):[];state.wishlist=Array.isArray(state.wishlist)?state.wishlist.filter(id=>byId(id)):[];state.recent=Array.isArray(state.recent)?state.recent.filter(id=>byId(id)).slice(0,8):[];persist();}
const subtotal = () => state.cart.reduce((s,x)=>s+byId(x.id).price*x.qty,0);
function quote(govId,amount=subtotal()){const g=config.governorates.find(g=>g.id===govId);if(!g||!g.enabled)return {fee:null,text:'Select your governorate',pending:true};if(config.freeShippingThreshold!==null&&amount>config.freeShippingThreshold)return {fee:0,text:'FREE',pending:false};return g.fee===null?{fee:null,text:'To be confirmed',pending:true}:{fee:g.fee,text:money(g.fee),pending:false};}
async function api(path,method='GET',data){const response=await fetch(path,{method,signal:AbortSignal.timeout(15000),headers:{'Content-Type':'application/json',...(csrf?{'X-CSRF-Token':csrf}:{})},...(data?{body:JSON.stringify(data)}:{})});const body=await response.json();if(!response.ok)throw new Error(body.error||'Unable to complete this action.');return body;}
function navigate(view,cat='all',prodId=null){let route=view==='shop'?'shop/'+(cat||'all'):view==='product'?'product/'+prodId:view; if(location.hash==='#'+route)routeView();else location.hash=route;}
function routeView(){if(location.hash==='#appView'){document.getElementById('appView').focus();return;}let route;try{route=decodeURIComponent(location.hash.slice(1));}catch{route='not-found';}if(document.documentElement.classList.contains('zm-static')&&['account','login','register','forgot','reset','admin'].includes(route.split('/')[0])){history.replaceState(null,'','#home');route='home';}const parts=route.split('/');state.currentView=parts[0]||'home';state.currentCategory=parts[1]||'all';document.body.setAttribute('data-view',state.currentView);document.body.classList.toggle('view-checkout',state.currentView==='checkout');document.body.classList.toggle('view-order',state.currentView==='order');if(state.currentView==='product'){state.selectedProductId=parts[1];state.variant='default';if(byId(parts[1])){state.recent=[parts[1],...state.recent.filter(x=>x!==parts[1])].slice(0,8);persist();}}toggleMenu(false);renderView();window.scrollTo({top:0,behavior:'instant'});
  trackPixelEvent('PageView', { path: location.hash || '#home' });
}
let focusReturn=null;
function setModal(open,element){if(open){focusReturn=document.activeElement;element.removeAttribute('inert');element.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';setTimeout(()=>element.querySelector('button,input,a')?.focus(),0);}else{element.setAttribute('aria-hidden','true');element.setAttribute('inert','');document.body.style.overflow='';focusReturn?.focus();}}
function toggleMenu(force){
  const menu=document.getElementById('mobileMenu');
  const backdrop=document.getElementById('menuBackdrop');
  const toggleBtn=document.querySelector('.menu-toggle');
  const open=typeof force==='boolean'?force:(menu?menu.hidden:false);
  if(menu){
    menu.hidden=!open;
    menu.setAttribute('aria-hidden',String(!open));
  }
  if(backdrop) backdrop.hidden=!open;
  if(open){
    document.body.style.overflow='hidden';
  } else {
    document.body.style.overflow='';
  }
  if(toggleBtn){ toggleBtn.setAttribute("aria-expanded", String(open)); }
}
document.addEventListener('click',function(e){
  const menu=document.getElementById('mobileMenu');
  if(!menu||menu.hidden)return;
  const toggleBtn=document.querySelector('.menu-toggle');
  if(!menu.contains(e.target)&&!toggleBtn?.contains(e.target)){
    toggleMenu(false);
  }
});
function toggleCart(open){const el=document.getElementById('cartDrawer');document.body.classList.toggle('cart-open',open);el.classList.toggle('active',open);document.getElementById('cartBackdrop').classList.toggle('active',open);setModal(open,el);renderCart();}
function addToCart(id,variant=state.currentView==='product'?state.variant:'default',qty=1,open=true){const p=byId(id);if(!p)return false;const v=variantFor(p,variant);const item=state.cart.find(x=>x.id===id&&x.variant===v.id);if((item?.qty||0)+qty>v.stock){toast('Only '+v.stock+' available in '+v.color+'.');return false;}if(item)item.qty+=qty;else state.cart.push({id,variant:v.id,qty});persist();renderCart();if(open)toggleCart(true);
  trackPixelEvent('AddToCart', { content_name: p.name, content_ids: [p.id], content_type: 'product', value: p.price * qty, currency: 'EGP' });
  return true;}
function updateCartQty(id,variant,delta){const item=state.cart.find(x=>x.id===id&&x.variant===variant);if(!item)return;if(item.qty+delta>variantFor(byId(id),variant).stock){toast('Available stock limit reached.');return;}item.qty+=delta;state.cart=state.cart.filter(x=>x.qty>0);persist();renderCart();if(state.currentView==='checkout')renderView();}
function addFullLook(){const ids=['classic-shoulder','zip-wallet','bag-charm'];if(!ids.every(id=>{const p=byId(id);return p&&variantFor(p).stock>(state.cart.find(x=>x.id===id&&x.variant===variantFor(p).id)?.qty||0);})){toast('One of these pieces is unavailable. Please choose pieces individually.');return;}ids.forEach(id=>addToCart(id,variants(byId(id))[0].id,1,false));toggleCart(true);}
function renderCart(){const isAr=state.lang==='ar';const sub=subtotal();const count=state.cart.reduce((s,x)=>s+x.qty,0);document.getElementById('cartBadge').textContent=count;const dcb=document.getElementById('dockCartBadge');if(dcb){dcb.textContent=count;dcb.style.display=count>0?'flex':'none';}document.getElementById('cartCountHeader').textContent=count;document.getElementById('cartSubtotalText').textContent=money(sub);const progBox=document.getElementById('cartProgressWrap');if(progBox){if(!state.cart.length){progBox.innerHTML='';}else{const threshold=config.freeShippingThreshold||2500;const diff=threshold-sub;const pct=Math.min(100,Math.round((sub/threshold)*100));if(diff>0){progBox.innerHTML=`<div class="zm-shipping-meter"><div class="zm-meter-text"><span>${isAr?`أنتِ على بعد <strong>${diff.toLocaleString('ar-EG')} جنيه</strong> فقط من الشحن المجاني!`:`You are only <strong>${money(diff)}</strong> away from Free Shipping!`}</span></div><div class="zm-meter-track"><div class="zm-meter-fill" style="width: ${pct}%"></div></div></div>`;}else{progBox.innerHTML=`<div class="zm-shipping-meter is-unlocked"><div class="zm-meter-text"><span>✦ ${isAr?'مبارك! طلبكِ مؤهل للشحن المجاني بالكامل':'Complimentary shipping unlocked for your order!'}</span></div><div class="zm-meter-track"><div class="zm-meter-fill" style="width: 100%"></div></div></div>`;}}}const delivText=document.getElementById('cartDeliveryText');if(delivText){const threshold=config.freeShippingThreshold||2500;if(sub>=threshold&&state.cart.length){delivText.innerHTML=`<span class="zm-cart-badge-free">${isAr?'شحن مجاني':'FREE'}</span>`;}else{delivText.innerHTML=`<span class="zm-cart-badge-calc">${isAr?'يُحسب في الخطوة التالية':'Calculated at checkout'}</span>`;}}const delivPerk=document.getElementById('cartDeliveryPerk');if(delivPerk){delivPerk.innerHTML=`<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 18h14M3 6h12v10H3zM15 9h4l3 3v4h-7"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg><span>${isAr?'التوصيل خلال ٢ إلى ٥ أيام عمل لكافة المحافظات':'Delivery in 2–5 business days across Egypt'}</span>`;}document.getElementById('cartItemList').innerHTML=state.cart.length?state.cart.map(x=>{const p=byId(x.id),v=variantFor(p,x.variant);return `<div class="cart-item"><img loading="lazy" decoding="async" src="${e(asset(v.image))}" alt="${e(p.name)}"><div><h4>${e(p.name)}</h4><p>${e(v.color)} · ${money(p.price)}</p><div class="qty"><button onclick="updateCartQty('${p.id}','${v.id}',-1)" aria-label="Decrease ${e(p.name)} quantity">−</button><span>${x.qty}</span><button onclick="updateCartQty('${p.id}','${v.id}',1)" aria-label="Increase ${e(p.name)} quantity">+</button></div></div><button aria-label="Remove ${e(p.name)}" onclick="updateCartQty('${p.id}','${v.id}',-999)">✕</button></div>`;}).join(''):'<div class="empty-state"><p>Your shopping bag is empty.</p><a href="#shop" class="btn" onclick="toggleCart(false)">Explore the Collection</a></div>';renderCartUpsell();const fsn=document.getElementById('freeShippingNotice');if(fsn)fsn.textContent=config.freeShippingThreshold!==null?sub>config.freeShippingThreshold?'Free shipping threshold reached.':`Free shipping on orders over ${money(config.freeShippingThreshold)}.`:'Shipping is confirmed before your order is finalized.';document.querySelector('.drawer-footer .btn').disabled=!state.cart.length;}
function renderCartUpsell(){const box=document.getElementById('cartUpsellSection');if(!box)return;if(!state.cart.length){box.innerHTML='';return;}const inCart=new Set(state.cart.map(x=>x.id));const candidates=CATALOG.filter(p=>!inCart.has(p.id)&&(p.cat==='accessories'||p.cat==='wallets')).slice(0,2);if(!candidates.length){box.innerHTML='';return;}box.innerHTML=`<div class="zm-cart-upsell"><span class="zm-upsell-title">COMPLETE THE LOOK</span><div class="zm-upsell-list">${candidates.map(u=>{const uv=variants(u)[0];return `<div class="zm-upsell-item"><img loading="lazy" decoding="async" src="${e(asset(uv.image))}" alt="${e(u.name)}"><div class="zm-upsell-meta"><strong>${e(u.name)}</strong><span>${money(u.price)}</span></div><button type="button" class="zm-upsell-btn" onclick="addToCart('${u.id}','${uv.id}',1,false);renderCart();toast('${e(u.name)} added to your bag');" title="Add to bag">+ Add</button></div>`;}).join('')}</div></div>`;}
function toggleWishlist(id){state.wishlist=state.wishlist.includes(id)?state.wishlist.filter(x=>x!==id):[...state.wishlist,id];persist();renderView();}
function openSearchModal(){const modal=document.getElementById('searchModal');modal.style.display='flex';document.body.classList.add('search-open');setModal(true,modal);document.getElementById('searchInput').focus();}
function closeSearchModal(){const modal=document.getElementById('searchModal');modal.style.display='none';document.body.classList.remove('search-open');setModal(false,modal);}
function runSearch(query){const q=query.trim().toLowerCase(),box=document.getElementById('searchResults');if(!q){box.innerHTML='';return;}const items=CATALOG.filter(p=>[p.name,p.name_ar,p.desc,...variants(p).map(v=>v.color)].join(' ').toLowerCase().includes(q));box.innerHTML=items.length?items.map(p=>`<a class="search-result" href="#product/${p.id}" onclick="closeSearchModal()"><img loading="lazy" decoding="async" src="${e(asset(p.image))}" alt=""><span>${e(p.name)}<br>${money(p.price)}</span></a>`).join(''):`<p>No pieces matching “${e(query)}”.</p>`;}
function renderAboutView() {
  const isAr = state.lang === 'ar';
  if (isAr) {
    return `<div class="zm-story-page shell section-py">
      <nav class="zm-breadcrumb" aria-label="Breadcrumb"><a href="#home">الرئيسية</a><span>/</span>قصتنا</nav>
      <header class="zm-story-header">
        <span class="micro-label">دار زيما · ZEMA MAISON</span>
        <h1 class="zm-story-h1">ZEMA | فخامة التفاصيل، صُممت لترافقكِ كل يوم.</h1>
        <p class="zm-story-lead">علامة تجارية مصرية متخصصة في تصميم وتصنيع الشنط النسائية، المحافظ، وإكسسوارات الشنط، برؤية تجمع بين الذوق الرفيع والعملية اليومية.</p>
      </header>
      <div class="zm-story-hero-media">
        <img src="media/campaign-taupe-v2.webp" alt="حملة دار زيما" loading="lazy">
      </div>
      <div class="zm-story-grid">
        <article class="zm-story-card">
          <div class="zm-story-card-icon">🏛️</div>
          <h2>البداية والفكرة</h2>
          <p>بدأت رحلة ZEMA من شغف مشترك ورؤية واضحة بين شركاء يؤمنون بأن الأناقة الحقيقية لا تحتاج إلى تكلف، وأن المنتج المحلي قادر على المنافسة بأعلى معايير الجودة العالمية. ومن هنا، انطلقنا لنقدم علامة تجارية مصرية متخصصة في تصميم وتصنيع الشنط النسائية، المحافظ، وإكسسوارات الشنط، برؤية تجمع بين الذوق الرفيع والعملية اليومية.</p>
        </article>
        <article class="zm-story-card">
          <div class="zm-story-card-icon">✂️</div>
          <h2>فلسفتنا في التصميم</h2>
          <p>في ZEMA، نؤمن أن الشنطة ليست مجرد قطعة مكملة للمظهر، بل هي رفيقكِ اليومي الذي يحمل تفاصيل يومكِ. لذلك، نركز في كل تصميم على تحقيق التوازن المثالي بين الأناقة الكلاسيكية الهادئة (Minimalist Luxury) والتقسيم الداخلي الذكي الذي يلبي احتياجات المرأة العصرية، مع اختيار أجود الخامات والتشطيبات الدقيقة.</p>
        </article>
        <article class="zm-story-card">
          <div class="zm-story-card-icon">🎁</div>
          <h2>تجربة متكاملة</h2>
          <p>اهتمامنا لا يتوقف عند جودة المنتج فحسب، بل يمتد ليشمل رحلتكِ الكاملة معنا؛ بدايةً من اختيار القطعة وحتى لحظة فتح الصندوق (Unboxing)، لنضمن لكِ تجربة تليق بكِ وبأسلوب حياتكِ.</p>
        </article>
      </div>
      <div class="zm-story-cta">
        <a class="btn" href="#shop">تسوّقي المجموعة الآن ←</a>
      </div>
    </div>`;
  }
  return `<div class="zm-story-page shell section-py">
    <nav class="zm-breadcrumb" aria-label="Breadcrumb"><a href="#home">Home</a><span>/</span>Our Story</nav>
    <header class="zm-story-header">
      <span class="micro-label">MAISON ZEMA ATELIER</span>
      <h1 class="zm-story-h1">ZEMA | Crafted in the Details, Designed for Your Everyday.</h1>
      <p class="zm-story-lead">Specializing in women’s handbags, wallets, and bag charms, we set out to offer pieces that blend timeless elegance with accessible luxury.</p>
    </header>
    <div class="zm-story-hero-media">
      <img src="media/campaign-taupe-v2.webp" alt="ZEMA Campaign" loading="lazy">
    </div>
    <div class="zm-story-grid">
      <article class="zm-story-card">
        <div class="zm-story-card-icon">🏛️</div>
        <h2>Our Beginning</h2>
        <p>ZEMA was born out of a shared passion and a clear vision: to create a local Egyptian brand that rivals international standards in quality, design, and craftsmanship. Specializing in women’s handbags, wallets, and bag charms, we set out to offer pieces that blend timeless elegance with accessible luxury.</p>
      </article>
      <article class="zm-story-card">
        <div class="zm-story-card-icon">✂️</div>
        <h2>Design Philosophy</h2>
        <p>We believe a handbag is more than just an accessory—it is an everyday companion that carries your world. Every ZEMA piece is thoughtfully designed to balance quiet, minimalist luxury with practical, smart interior organization tailored for the modern woman, using carefully selected materials and refined finishes.</p>
      </article>
      <article class="zm-story-card">
        <div class="zm-story-card-icon">🎁</div>
        <h2>The ZEMA Experience</h2>
        <p>Our commitment goes beyond the product itself. From the moment you browse our collection to the unboxing experience at your doorstep, every detail is curated to deliver sophistication and lasting value.</p>
      </article>
    </div>
    <div class="zm-story-cta">
      <a class="btn" href="#shop">Explore the Collection →</a>
    </div>
  </div>`;
}

function recentlyViewed(exclude){const items=state.recent.filter(id=>id!==exclude).map(byId).filter(Boolean).slice(0,4);return items.length?`<section class="shell section-py"><div class="section-header"><h2 class="section-title">Recently Viewed</h2></div><div class="product-grid">${items.map(renderProductCard).join('')}</div></section>`:'';}
function renderShopView() {
  const isAr = state.lang === 'ar';
  const cat = state.currentCategory || 'all';
  state.colorFilter = state.colorFilter || 'all';
  state.priceFilter = state.priceFilter || 'all';
  state.inStockOnly = state.inStockOnly || false;
  state.sort = state.sort || 'featured';

  // Base catalog items
  let items = CATALOG.slice();

  // 1. Category filter
  if (cat !== 'all') {
    if (cat === 'best-sellers') items = items.filter(p => p.featured);
    else if (cat === 'new-arrivals') items = items.filter(p => p.newArrival);
    else if (cat === 'sale') items = items.filter(p => p.compare > p.price);
    else items = items.filter(p => p.cat === cat || bagStyle(p) === cat);
  }

  // 2. Color filter
  if (state.colorFilter && state.colorFilter !== 'all') {
    items = items.filter(p => {
      const vars = variants(p);
      return vars.some(v => v.color.toLowerCase().includes(state.colorFilter.toLowerCase()));
    });
  }

  // 3. Price filter
  if (state.priceFilter === 'under-1500') {
    items = items.filter(p => p.price < 1500);
  } else if (state.priceFilter === '1500-2000') {
    items = items.filter(p => p.price >= 1500 && p.price <= 2000);
  } else if (state.priceFilter === 'above-2000') {
    items = items.filter(p => p.price > 2000);
  }

  // 4. In-Stock filter
  if (state.inStockOnly) {
    items = items.filter(p => variants(p).some(v => v.stock > 0));
  }

  // 5. Query filter
  if (state.query) {
    items = items.filter(p => (p.name + ' ' + p.color + ' ' + p.desc).toLowerCase().includes(state.query.toLowerCase()));
  }

  // 6. Sorting
  if (state.sort === 'low') items.sort((a,b) => a.price - b.price);
  else if (state.sort === 'high') items.sort((a,b) => b.price - a.price);
  else if (state.sort === 'name') items.sort((a,b) => a.name.localeCompare(b.name));
  else if (state.sort === 'newest') items.sort((a,b) => (b.newArrival ? 1 : 0) - (a.newArrival ? 1 : 0));
  else if (state.sort === 'bestseller') items.sort((a,b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));

  const catTitles = {
    all: isAr ? 'جميع التشكيلات' : 'All Collections',
    bags: isAr ? 'جميع الحقائب' : 'All Bags',
    shoulder: isAr ? 'حقائب كتف' : 'Shoulder Bags',
    handbag: isAr ? 'حقائب يد (هاند)' : 'Handbags',
    crossbody: isAr ? 'حقائب كروس' : 'Crossbody Bags',
    wallets: isAr ? 'المحافظ' : 'Wallets',
    accessories: isAr ? 'الإكسسوارات والتشامز' : 'Charms & Accessories',
    'best-sellers': isAr ? 'الأكثر طلباً' : 'Best Sellers',
    'new-arrivals': isAr ? 'وصل حديثاً' : 'New Arrivals',
    sale: isAr ? 'القطع المخفضة' : 'Sale Pieces'
  };

  const colors = [
    { id: 'cognac', name: isAr ? 'كونياك' : 'Cognac', hex: '#9B5A2E' },
    { id: 'black', name: isAr ? 'أسود نوار' : 'Noir Black', hex: '#1A1A1A' },
    { id: 'taupe', name: isAr ? 'توبا دافئ' : 'Warm Taupe', hex: '#8C7B6B' },
    { id: 'burgundy', name: isAr ? 'بوردو' : 'Bordeaux', hex: '#5B1E31' },
    { id: 'ivory', name: isAr ? 'كريمي' : 'Ivory Cream', hex: '#EFEBE4' },
    { id: 'chocolate', name: isAr ? 'تشوكليت' : 'Chocolate', hex: '#3D2314' }
  ];

  const sortNames = {
    featured: isAr ? 'الموصى به من الدار' : 'Recommended',
    low: isAr ? 'السعر: من الأقل للأعلى' : 'Price: Low to High',
    high: isAr ? 'السعر: من الأعلى للأقل' : 'Price: High to Low',
    newest: isAr ? 'وصل حديثاً' : 'Newest First',
    bestseller: isAr ? 'الأكثر طلباً' : 'Best Sellers',
    name: isAr ? 'أبجدياً (A-Z)' : 'Alphabetical'
  };

  const hasActiveFilters = (cat !== 'all') || (state.colorFilter !== 'all') || (state.priceFilter !== 'all') || state.inStockOnly;

  return `
    <div class="zm-shop-page shell section-py">
      <!-- Breadcrumb & Page Heading -->
      <nav class="zm-breadcrumb" aria-label="Breadcrumb">
        <a href="#home">${isAr ? 'الرئيسية' : 'Home'}</a>
        <span>/</span>
        <span>${isAr ? 'المتجر والتشكيلات' : 'Shop'}</span>
        ${cat !== 'all' ? `<span>/</span><span>${catTitles[cat] || cat}</span>` : ''}
      </nav>

      <div class="zm-shop-header-row">
        <div>
          <span class="micro-label">${isAr ? 'تشكيلة دار زيما' : 'THE ZEMA COLLECTION'}</span>
          <h1 class="zm-shop-main-title">${catTitles[cat] || (isAr ? 'المتجر' : 'Shop')}</h1>
        </div>
        
        <!-- Mobile Filter Button Trigger -->
        <button type="button" class="zm-mobile-filter-trigger" onclick="toggleMobileFilterDrawer(true)">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/></svg>
          <span>${isAr ? 'تصفية وترتيب' : 'Filter & Sort'}</span>
          ${hasActiveFilters ? '<span class="zm-filter-active-dot"></span>' : ''}
        </button>
      </div>

      ${['bags', 'shoulder', 'handbag', 'crossbody'].includes(cat) ? `
      <!-- Dedicated Subcategory Pills for Bags (Handbag, Shoulder, Crossbody, All) -->
      <div class="zm-shop-subcat-bar" role="tablist" aria-label="${isAr ? 'أقسام الشنط' : 'Bag Categories'}">
        <a href="#shop/bags" class="zm-subcat-chip ${cat === 'bags' ? 'is-active' : ''}">
          <span>${isAr ? 'كل الشنط' : 'All Bags'}</span>
          <span class="zm-subcat-count">(${CATALOG.filter(p => p.cat === 'bags').length})</span>
        </a>
        <a href="#shop/handbag" class="zm-subcat-chip ${cat === 'handbag' ? 'is-active' : ''}">
          <span>${isAr ? 'شنط يد (هاند)' : 'Handbags'}</span>
          <span class="zm-subcat-count">(${CATALOG.filter(p => p.cat === 'bags' && bagStyle(p) === 'handbag').length})</span>
        </a>
        <a href="#shop/shoulder" class="zm-subcat-chip ${cat === 'shoulder' ? 'is-active' : ''}">
          <span>${isAr ? 'شنط كتف' : 'Shoulder Bags'}</span>
          <span class="zm-subcat-count">(${CATALOG.filter(p => p.cat === 'bags' && bagStyle(p) === 'shoulder').length})</span>
        </a>
        <a href="#shop/crossbody" class="zm-subcat-chip ${cat === 'crossbody' ? 'is-active' : ''}">
          <span>${isAr ? 'شنط كروس' : 'Crossbody'}</span>
          <span class="zm-subcat-count">(${CATALOG.filter(p => p.cat === 'bags' && bagStyle(p) === 'crossbody').length})</span>
        </a>
      </div>` : (cat === 'all' ? `
      <div class="zm-shop-subcat-bar" role="tablist" aria-label="${isAr ? 'الأقسام' : 'Categories'}">
        <a href="#shop/all" class="zm-subcat-chip is-active"><span>${isAr ? 'الكل' : 'All'}</span></a>
        <a href="#shop/bags" class="zm-subcat-chip"><span>${isAr ? 'الشنط' : 'Bags'}</span></a>
        <a href="#shop/wallets" class="zm-subcat-chip"><span>${isAr ? 'المحافظ' : 'Wallets'}</span></a>
        <a href="#shop/accessories" class="zm-subcat-chip"><span>${isAr ? 'الإكسسوارات' : 'Charms'}</span></a>
        <a href="#shop/new-arrivals" class="zm-subcat-chip"><span>${isAr ? 'وصل حديثاً' : 'New Arrivals'}</span></a>
        <a href="#shop/sale" class="zm-subcat-chip zm-subcat-sale"><span>${isAr ? 'التخفيضات' : 'Sale'}</span></a>
      </div>` : '')}

      <!-- Two-Column Shop Layout -->
      <div class="zm-shop-layout">
        
        <!-- LEFT SIDEBAR FILTER (Desktop Fixed / Sticky) -->
        <aside class="zm-shop-sidebar" id="shopSidebar">
          <div class="zm-sidebar-head">
            <h3 class="zm-sidebar-heading">${isAr ? 'تصفية النتائج' : 'Filters'}</h3>
            ${hasActiveFilters ? `<button type="button" class="zm-reset-filters-btn" onclick="resetShopFilters()">${isAr ? 'إعادة ضبط' : 'Reset All'}</button>` : ''}
          </div>

          <!-- 1. Categories Accordion -->
          <details class="zm-filter-acc" open>
            <summary class="zm-filter-acc-header">
              <span>${isAr ? 'الموديل والتصنيف' : 'Categories'}</span>
              <span class="zm-acc-chevron"></span>
            </summary>
            <div class="zm-filter-acc-body">
              <a href="#shop/all" class="zm-filter-link ${cat==='all'?'is-active':''}">${isAr ? 'جميع القطع' : 'All Pieces'}</a>
              <a href="#shop/shoulder" class="zm-filter-link ${cat==='shoulder'?'is-active':''}">${isAr ? 'حقائب كتف' : 'Shoulder Bags'}</a>
              <a href="#shop/handbag" class="zm-filter-link ${cat==='handbag'?'is-active':''}">${isAr ? 'حقائب يد' : 'Handbags'}</a>
              <a href="#shop/crossbody" class="zm-filter-link ${cat==='crossbody'?'is-active':''}">${isAr ? 'حقائب كروس' : 'Crossbody Bags'}</a>
              <a href="#shop/wallets" class="zm-filter-link ${cat==='wallets'?'is-active':''}">${isAr ? 'المحافظ' : 'Wallets'}</a>
              <a href="#shop/accessories" class="zm-filter-link ${cat==='accessories'?'is-active':''}">${isAr ? 'الإكسسوارات والتشامز' : 'Charms & Accessories'}</a>
              <a href="#shop/new-arrivals" class="zm-filter-link ${cat==='new-arrivals'?'is-active':''}">${isAr ? 'وصل حديثاً' : 'New Arrivals'}</a>
              <a href="#shop/sale" class="zm-filter-link zm-filter-sale ${cat==='sale'?'is-active':''}">${isAr ? 'القطع المخفضة (Sale)' : 'Sale Pieces'}</a>
            </div>
          </details>

          <!-- 2. Leather Colors Accordion -->
          <details class="zm-filter-acc" open>
            <summary class="zm-filter-acc-header">
              <span>${isAr ? 'ألوان الجلد الطبيعي' : 'Leather Colors'}</span>
              <span class="zm-acc-chevron"></span>
            </summary>
            <div class="zm-filter-acc-body zm-swatch-filter-list">
              <button type="button" class="zm-swatch-filter-row ${state.colorFilter==='all'?'is-active':''}" onclick="setShopColor('all')">
                <span class="zm-swatch-circle zm-swatch-all"></span>
                <span class="zm-swatch-row-name">${isAr ? 'جميع الألوان' : 'All Colors'}</span>
              </button>
              ${colors.map(c => `
                <button type="button" class="zm-swatch-filter-row ${state.colorFilter===c.id?'is-active':''}" onclick="setShopColor('${c.id}')">
                  <span class="zm-swatch-circle" style="background:${c.hex}"></span>
                  <span class="zm-swatch-row-name">${c.name}</span>
                </button>
              `).join('')}
            </div>
          </details>

          <!-- 3. Price Range Accordion -->
          <details class="zm-filter-acc" open>
            <summary class="zm-filter-acc-header">
              <span>${isAr ? 'نطاق السعر' : 'Price Range'}</span>
              <span class="zm-acc-chevron"></span>
            </summary>
            <div class="zm-filter-acc-body zm-price-filters">
              <button type="button" class="zm-price-opt ${state.priceFilter==='all'?'is-active':''}" onclick="setShopPrice('all')">
                <span>${isAr ? 'جميع الأسعار' : 'All Prices'}</span>
              </button>
              <button type="button" class="zm-price-opt ${state.priceFilter==='under-1500'?'is-active':''}" onclick="setShopPrice('under-1500')">
                <span>${isAr ? 'أقل من ١,٥٠٠ ج.م' : 'Under 1,500 EGP'}</span>
              </button>
              <button type="button" class="zm-price-opt ${state.priceFilter==='1500-2000'?'is-active':''}" onclick="setShopPrice('1500-2000')">
                <span>${isAr ? '١,٥٠٠ – ٢,٠٠٠ ج.م' : '1,500 – 2,000 EGP'}</span>
              </button>
              <button type="button" class="zm-price-opt ${state.priceFilter==='above-2000'?'is-active':''}" onclick="setShopPrice('above-2000')">
                <span>${isAr ? 'أكثر من ٢,٠٠٠ ج.م' : 'Above 2,000 EGP'}</span>
              </button>
            </div>
          </details>

          <!-- 4. Availability Accordion -->
          <details class="zm-filter-acc" open>
            <summary class="zm-filter-acc-header">
              <span>${isAr ? 'حالة التوفر' : 'Availability'}</span>
              <span class="zm-acc-chevron"></span>
            </summary>
            <div class="zm-filter-acc-body">
              <label class="zm-filter-checkbox-label">
                <input type="checkbox" ${state.inStockOnly ? 'checked' : ''} onchange="toggleShopInStock(this.checked)">
                <span>${isAr ? 'المتوفر للشحن الفوري فقط' : 'In Stock Only'}</span>
              </label>
            </div>
          </details>
        </aside>

        <!-- RIGHT MAIN CONTENT (Top Bar + Product Grid) -->
        <main class="zm-shop-main-content">
          
          <!-- Top Tools Bar (Result Count & Custom Sort Dropdown) -->
          <div class="zm-shop-tools-bar">
            <div class="zm-shop-count-wrap">
              <span class="zm-shop-count-num">${items.length}</span>
              <span class="zm-shop-count-text">${isAr ? 'قطعة مميزة' : 'considered pieces'}</span>
            </div>

            <!-- Custom Luxury Sort Dropdown (Like Vodafone E-Shop Screenshot) -->
            <div class="zm-sort-container" id="sortDropdown">
              <button type="button" class="zm-sort-trigger" onclick="toggleSortMenu()" aria-expanded="false" aria-haspopup="true">
                <span class="zm-sort-label-lead">${isAr ? 'ترتيب حسب:' : 'Sort By:'}</span>
                <span class="zm-sort-label-val">${sortNames[state.sort] || sortNames.featured}</span>
                <svg class="zm-sort-arrow" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>
              </button>

              <div class="zm-sort-menu" id="sortOptions" hidden>
                <button type="button" class="zm-sort-item ${state.sort==='featured'?'is-active':''}" onclick="setShopSort('featured')">
                  <span>${isAr ? 'الموصى به من الدار' : 'Recommended'}</span>
                  ${state.sort==='featured' ? '<span class="zm-sort-check">✓</span>' : ''}
                </button>
                <button type="button" class="zm-sort-item ${state.sort==='low'?'is-active':''}" onclick="setShopSort('low')">
                  <span>${isAr ? 'السعر: من الأقل للأعلى' : 'Price: Low to High'}</span>
                  ${state.sort==='low' ? '<span class="zm-sort-check">✓</span>' : ''}
                </button>
                <button type="button" class="zm-sort-item ${state.sort==='high'?'is-active':''}" onclick="setShopSort('high')">
                  <span>${isAr ? 'السعر: من الأعلى للأقل' : 'Price: High to Low'}</span>
                  ${state.sort==='high' ? '<span class="zm-sort-check">✓</span>' : ''}
                </button>
                <button type="button" class="zm-sort-item ${state.sort==='newest'?'is-active':''}" onclick="setShopSort('newest')">
                  <span>${isAr ? 'وصل حديثاً' : 'Newest First'}</span>
                  ${state.sort==='newest' ? '<span class="zm-sort-check">✓</span>' : ''}
                </button>
                <button type="button" class="zm-sort-item ${state.sort==='bestseller'?'is-active':''}" onclick="setShopSort('bestseller')">
                  <span>${isAr ? 'الأكثر طلباً' : 'Best Sellers'}</span>
                  ${state.sort==='bestseller' ? '<span class="zm-sort-check">✓</span>' : ''}
                </button>
                <button type="button" class="zm-sort-item ${state.sort==='name'?'is-active':''}" onclick="setShopSort('name')">
                  <span>${isAr ? 'أبجدياً (A-Z)' : 'Alphabetical (A-Z)'}</span>
                  ${state.sort==='name' ? '<span class="zm-sort-check">✓</span>' : ''}
                </button>
              </div>
            </div>
          </div>

          <!-- Product Grid -->
          <div class="product-grid zm-shop-grid">
            ${items.map(renderProductCard).join('')}
          </div>

          ${!items.length ? `
            <div class="empty-state zm-shop-empty">
              <p>${isAr ? 'لم نعثر على قطع تطابق اختياراتكِ الحالية.' : 'No pieces match your current filter selection.'}</p>
              <button type="button" class="btn btn-secondary" onclick="resetShopFilters()">${isAr ? 'عرض جميع القطع' : 'View All Collections'}</button>
            </div>
          ` : ''}
        </main>
      </div>
    </div>

    <!-- Mobile Filter Backdrop & Drawer -->
    <div id="filterBackdrop" class="zm-filter-backdrop" onclick="toggleMobileFilterDrawer(false)" hidden></div>
    <div id="mobileFilterDrawer" class="zm-mobile-filter-drawer" hidden>
      <div class="zm-m-filter-head">
        <h4>${isAr ? 'تصفية المنتجات وترتيبها' : 'Filter & Sort'}</h4>
        <button type="button" class="zm-m-filter-close" onclick="toggleMobileFilterDrawer(false)" aria-label="Close filters">✕</button>
      </div>
      <div class="zm-m-filter-content">
        <!-- Render copy of sidebar filters for mobile -->
        <div class="zm-m-section">
          <h5>${isAr ? 'الموديل والتصنيف' : 'Categories'}</h5>
          <div class="zm-m-cat-pills">
            <a href="#shop/all" onclick="toggleMobileFilterDrawer(false)" class="${cat==='all'?'is-active':''}">${isAr ? 'الكل' : 'All'}</a>
            <a href="#shop/shoulder" onclick="toggleMobileFilterDrawer(false)" class="${cat==='shoulder'?'is-active':''}">${isAr ? 'كتف' : 'Shoulder'}</a>
            <a href="#shop/handbag" onclick="toggleMobileFilterDrawer(false)" class="${cat==='handbag'?'is-active':''}">${isAr ? 'يد' : 'Handbag'}</a>
            <a href="#shop/crossbody" onclick="toggleMobileFilterDrawer(false)" class="${cat==='crossbody'?'is-active':''}">${isAr ? 'كروس' : 'Crossbody'}</a>
            <a href="#shop/wallets" onclick="toggleMobileFilterDrawer(false)" class="${cat==='wallets'?'is-active':''}">${isAr ? 'محافظ' : 'Wallets'}</a>
            <a href="#shop/accessories" onclick="toggleMobileFilterDrawer(false)" class="${cat==='accessories'?'is-active':''}">${isAr ? 'إكسسوارات' : 'Charms'}</a>
          </div>
        </div>

        <div class="zm-m-section">
          <h5>${isAr ? 'ألوان الجلد' : 'Leather Colors'}</h5>
          <div class="zm-m-swatches">
            ${colors.map(c => `
              <button type="button" class="${state.colorFilter===c.id?'is-active':''}" onclick="setShopColor('${c.id}');toggleMobileFilterDrawer(false)">
                <span class="zm-swatch-circle" style="background:${c.hex}"></span>
                <span>${c.name}</span>
              </button>
            `).join('')}
          </div>
        </div>

        <div class="zm-m-section">
          <h5>${isAr ? 'نطاق السعر' : 'Price Range'}</h5>
          <div class="zm-m-prices">
            <button type="button" class="${state.priceFilter==='all'?'is-active':''}" onclick="setShopPrice('all');toggleMobileFilterDrawer(false)">${isAr ? 'الكل' : 'All'}</button>
            <button type="button" class="${state.priceFilter==='under-1500'?'is-active':''}" onclick="setShopPrice('under-1500');toggleMobileFilterDrawer(false)">${isAr ? 'أقل من ١,٥٠٠' : '< 1,500'}</button>
            <button type="button" class="${state.priceFilter==='1500-2000'?'is-active':''}" onclick="setShopPrice('1500-2000');toggleMobileFilterDrawer(false)">1,500 – 2,000</button>
            <button type="button" class="${state.priceFilter==='above-2000'?'is-active':''}" onclick="setShopPrice('above-2000');toggleMobileFilterDrawer(false)">> 2,000</button>
          </div>
        </div>
      </div>
      <div class="zm-m-filter-foot">
        <button type="button" class="btn btn-secondary" onclick="resetShopFilters();toggleMobileFilterDrawer(false)">${isAr ? 'إعادة ضبط' : 'Reset All'}</button>
        <button type="button" class="btn btn-primary" onclick="toggleMobileFilterDrawer(false)">${isAr ? 'تطبيق الفلاتر' : 'Apply Filters'}</button>
      </div>
    </div>
  `;
}



// Shop Filter & Sort State Handlers
function setShopColor(col) {
  state.colorFilter = (state.colorFilter === col) ? 'all' : col;
  renderView();
}

function setShopPrice(priceKey) {
  state.priceFilter = priceKey;
  renderView();
}

function toggleShopInStock(val) {
  state.inStockOnly = val;
  renderView();
}

function setShopSort(sortVal) {
  state.sort = sortVal;
  const menu = document.getElementById('sortOptions');
  if (menu) menu.hidden = true;
  renderView();
}

function toggleSortMenu() {
  const menu = document.getElementById('sortOptions');
  const trigger = document.querySelector('.zm-sort-trigger');
  if (!menu) return;
  const isHidden = menu.hidden;
  menu.hidden = !isHidden;
  if (trigger) trigger.setAttribute('aria-expanded', String(!isHidden));
}

function resetShopFilters() {
  state.colorFilter = 'all';
  state.priceFilter = 'all';
  state.inStockOnly = false;
  state.sort = 'featured';
  location.hash = '#shop/all';
  renderView();
}

function toggleMobileFilterDrawer(force) {
  const drawer = document.getElementById('mobileFilterDrawer');
  const backdrop = document.getElementById('filterBackdrop');
  if (!drawer || !backdrop) return;
  const show = force !== undefined ? force : drawer.hidden;
  drawer.hidden = !show;
  backdrop.hidden = !show;
  document.body.classList.toggle('zm-lock-scroll', show);
}

// Close sort dropdown when clicking outside
document.addEventListener('click', (e) => {
  const dropdown = document.getElementById('sortDropdown');
  const menu = document.getElementById('sortOptions');
  if (dropdown && menu && !menu.hidden && !dropdown.contains(e.target)) {
    menu.hidden = true;
    const trigger = dropdown.querySelector('.zm-sort-trigger');
    if (trigger) trigger.setAttribute('aria-expanded', 'false');
  }
});


function selectVariant(id){state.variant=id;renderView();}
function galleryImage(url,index){const image=document.getElementById('mainProductImage');image.src=url;document.querySelectorAll('.gallery-thumb').forEach((b,i)=>{b.classList.toggle('selected',i===index);b.setAttribute('aria-pressed',String(i===index));});}
let zoomScale = 1;
let isZoomed = false;

function openZoom() {
  const img = document.getElementById('mainProductImage');
  if (img && img.naturalWidth && img.naturalWidth < 900) return; // low-resolution photo: enlarging only makes it blurrier
  const modal = document.getElementById('zoomModal');
  const zoomImg = document.getElementById('zoomImage');
  if (!img || !modal || !zoomImg) return;
  zoomImg.src = img.src;
  zoomImg.alt = img.alt;
  zoomScale = 2.2;
  isZoomed = true;
  zoomImg.style.transformOrigin = '50% 50%';
  zoomImg.style.transform = `scale(${zoomScale})`;
  zoomImg.classList.add('is-zoomed');
  modal.hidden = false;
  setModal(true, modal);
  initZoomContainer();
}

function closeZoom() {
  const modal = document.getElementById('zoomModal');
  if (!modal) return;
  modal.hidden = true;
  resetZoom();
  setModal(false, modal);
}

function resetZoom() {
  zoomScale = 1;
  isZoomed = false;
  const zoomImg = document.getElementById('zoomImage');
  if (zoomImg) {
    zoomImg.style.transform = 'scale(1)';
    zoomImg.style.transformOrigin = 'center center';
    zoomImg.classList.remove('is-zoomed');
  }
}

function zoomIn() {
  zoomScale = Math.min(4, Math.round((zoomScale + 0.4) * 10) / 10);
  isZoomed = true;
  applyZoom();
}

function zoomOut() {
  zoomScale = Math.max(1, Math.round((zoomScale - 0.4) * 10) / 10);
  if (zoomScale === 1) isZoomed = false;
  applyZoom();
}

function applyZoom() {
  const zoomImg = document.getElementById('zoomImage');
  if (!zoomImg) return;
  zoomImg.style.transform = `scale(${zoomScale})`;
  zoomImg.classList.toggle('is-zoomed', zoomScale > 1);
}

let zoomEventsInitialized = false;
function initZoomContainer() {
  if (zoomEventsInitialized) return;
  const container = document.getElementById('zoomContainer');
  const zoomImg = document.getElementById('zoomImage');
  if (!container || !zoomImg) return;
  zoomEventsInitialized = true;

  container.addEventListener('mousemove', (e) => {
    if (zoomScale <= 1) return;
    const rect = container.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    zoomImg.style.transformOrigin = `${x}% ${y}%`;
  });

  zoomImg.addEventListener('click', (e) => {
    if (zoomScale > 1) {
      resetZoom();
    } else {
      zoomScale = 2.4;
      isZoomed = true;
      const rect = container.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      zoomImg.style.transformOrigin = `${x}% ${y}%`;
      zoomImg.style.transform = `scale(${zoomScale})`;
      zoomImg.classList.add('is-zoomed');
    }
  });

  container.addEventListener('wheel', (e) => {
    e.preventDefault();
    if (e.deltaY < 0) {
      zoomIn();
    } else {
      zoomOut();
    }
  }, { passive: false });
}

function updatePdpQty(delta) {
  const el = document.getElementById('pdpQtyVal');
  if (!el) return;
  const p = byId(state.selectedProductId);
  const v = variantFor(p, state.variant);
  let cur = parseInt(el.textContent || '1', 10);
  let next = cur + delta;
  if (next < 1) next = 1;
  const maxStock = v ? v.stock : 10;
  if (next > maxStock) {
    toast(`Only ${maxStock} available in this color.`);
    return;
  }
  el.textContent = next;
  el.dataset.qty = next;
}

function addCurrentProductToCart(buyNow = false) {
  const p = byId(state.selectedProductId);
  if (!p) return;
  const v = variantFor(p, state.variant);
  const qtyEl = document.getElementById('pdpQtyVal');
  const qty = parseInt(qtyEl?.textContent || '1', 10);
  if (buyNow) {
    if (addToCart(p.id, v.id, qty, false)) navigate('checkout');
  } else {
    addToCart(p.id, v.id, qty, true);
  }
}
function emptyView(title,text){return `<section class="shell section-py empty-state"><h1>${e(title)}</h1><p>${e(text)}</p><a class="btn" href="#shop">Explore the Collection</a></section>`;}
function renderWishlistView(){const items=state.wishlist.map(byId).filter(Boolean);return `<section class="shell section-py"><h1>Your Wishlist</h1><p>${items.length} saved pieces</p>${items.length?`<div class="product-grid">${items.map(renderProductCard).join('')}</div>`:'<div class="empty-state">Save your favorite pieces with the heart icon. <a href="#shop">Explore the collection →</a></div>'}</section>`;}
function checkoutSummary(){const q=quote(state.checkoutGov);return `<h2>Order Summary</h2>${state.cart.map(x=>{const p=byId(x.id),v=variantFor(p,x.variant);return `<div class="summary-line"><img loading="lazy" decoding="async" src="${e(asset(v.image))}" alt=""><span>${e(p.name)}<small>${e(v.color)} · Qty ${x.qty}</small></span><strong>${money(p.price*x.qty)}</strong></div>`;}).join('')}<div class="summary-total"><span>Items</span><span>${money(subtotal())}</span></div><div class="summary-total"><span>Shipping</span><span>${q.text}</span></div><div class="summary-total grand"><span>${q.pending?'Items total':'Total'}</span><span>${money(subtotal()+(q.fee||0))}</span></div>${q.pending?'<p class="shipping-disclosure">Shipping is not included yet. ZEMA will confirm the delivery charge and final total with you before your order is finalized or dispatched.</p>':''}`;}
function renderCheckoutView(){if(!state.cart.length)return emptyView('Your bag is empty','Choose your pieces before checking out.');const options=config.governorates.filter(g=>g.enabled);if(!options.some(g=>g.id===state.checkoutGov))state.checkoutGov='';return `<section class="shell section-py"><a href="#shop" class="back-link">← Continue Shopping</a><h1>Complete Your Order</h1><div class="checkout-layout"><form id="checkoutForm" onsubmit="event.preventDefault();submitOrder(this)"><div class="form-grid"><label>Full Name<input name="name" id="cName" required minlength="2" maxlength="100" autocomplete="name"></label><label>Mobile Phone<input name="phone" id="cPhone" type="tel" required pattern="(?:\\+?20|0)1[0125][0-9]{8}" title="Enter a valid Egyptian mobile number" placeholder="01xxxxxxxxx" autocomplete="tel"></label></div><label>Email address (optional)<input name="email" type="email" maxlength="254" autocomplete="email" dir="ltr"><small>For order receipts and delivery updates only.</small></label><label>Governorate<select name="governorate" id="cGov" required onchange="state.checkoutGov=this.value;document.getElementById('checkoutSummary').innerHTML=checkoutSummary()"><option value="">Select your governorate</option>${options.map(g=>`<option value="${g.id}" ${state.checkoutGov===g.id?'selected':''}>${e(g.name)} — ${g.fee===null?'Shipping to be confirmed':money(g.fee)}</option>`).join('')}</select></label><label>Detailed Address<textarea id="cAddress" name="address" required minlength="10" maxlength="500" rows="3" autocomplete="street-address" placeholder="Street, building, floor, apartment and landmark"></textarea></label><label>Order Notes (optional)<textarea name="notes" maxlength="500" rows="2"></textarea></label><div class="delivery-note"><strong>Cash on Delivery</strong><p>We will contact you to confirm availability, delivery and the final total before dispatch.</p></div><label class="consent"><input type="checkbox" required> <span>I agree to the <a href="#privacy" target="_blank">privacy information</a> and understand that unpriced shipping will be confirmed before my order is finalized.</span></label><p id="checkoutError" class="form-error" role="alert"></p><button class="btn" id="placeOrder" type="submit">${state.lang==='ar'?'تأكيد الطلب':'Place Order'} →</button></form><aside id="checkoutSummary">${checkoutSummary()}</aside></div></section>`;}
let pendingOrderKey=null;
function requestId(){if(typeof crypto.randomUUID==='function')return crypto.randomUUID();return Array.from(crypto.getRandomValues(new Uint8Array(24)),b=>b.toString(16).padStart(2,'0')).join('');}
async function submitOrder(form){if(!form.reportValidity())return;const btn=document.getElementById('placeOrder');btn.disabled=true;const fields=Object.fromEntries(new FormData(form));fields.phone=fields.phone.replace(/\s/g,'');const payload={...fields,language:state.lang,items:structuredClone(state.cart),requestId:pendingOrderKey||(pendingOrderKey=requestId())};try{let order;if(apiOnline){order=await api('api/orders','POST',payload);for(const item of order.items){const p=byId(item.id);if(p){const v=variantFor(p,item.variant);v.stock=Math.max(0,v.stock-item.qty);}}}else{const q=quote(fields.governorate);order={id:'ZM-'+Date.now().toString(36).toUpperCase(),customer:fields.name,phone:fields.phone,address:fields.address,notes:fields.notes,governorate:config.governorates.find(g=>g.id===fields.governorate)?.name,items:state.cart.map(x=>{
  const p=byId(x.id);
  const v=variantFor(p,x.variant);
  return {id:x.id,name:p.name,color:v.color,image:v.image||'',price:p.price,qty:x.qty};
}),subtotal:subtotal(),shipping:q.fee,total:q.pending?null:subtotal()+q.fee,status:'Order Received',createdAt:new Date().toISOString()};}pendingOrderKey=null;state.cart=[];persist();renderCart();state.orders=[order,...state.orders.filter(o=>o.id!==order.id)].slice(0,30);writeStore('orders',state.orders.filter(o=>!o.customerId));trackPixelEvent('Purchase', { content_ids: order.items.map(x=>x.id), content_type: 'product', value: order.subtotal, currency: 'EGP', num_items: order.items.reduce((s,x)=>s+x.qty, 0), order_id: order.id });
      location.hash='order/'+order.id;}catch(error){document.getElementById('checkoutError').textContent=error.message;btn.disabled=false;}}
function whatsappUrl(order){
  const num=config.whatsapp||'201000000000';
  if(!/^\d{10,15}$/.test(num))return null;
  const isAr=state.lang==='ar';
  const displayId = order.id ? (order.id.startsWith('DRAFT-') ? 'ZM-' + order.id.slice(6) : order.id) : '';
  const message=isAr
    ?`مرحبًا دار زيما ✦ أود تأكيد طلبي:\n\n`+
     `▪ رقم الطلب: #${displayId}\n`+
     `▪ الاسم: ${order.customer}\n`+
     `▪ الهاتف: ${order.phone}\n`+
     `▪ العنوان: ${order.governorate} — ${order.address}\n`+
     (order.notes?`▪ ملاحظات: ${order.notes}\n`:'')+
     `\n🛍️ القطع المطلوبة:\n`+
     order.items.map(x=>`• ${x.name} (${x.color}) × ${x.qty} — ${money(x.price*x.qty)}`).join('\n')+
     `\n\nإجمالي المنتجات: ${money(order.subtotal)}`+
     `\nالشحن: ${order.shipping===null?'يتم تأكيده قبل الاعتماد':money(order.shipping)}`+
     `\nالإجمالي النهائي: ${order.total===null?'يُؤكد هاتفياً':money(order.total)}`+
     `\nطريقة الدفع: الدفع عند الاستلام (Cash on Delivery)`
    :`Hello ZEMA Maison ✦ I would like to confirm my order:\n\n`+
     `▪ Order ID: #${displayId}\n`+
     `▪ Customer: ${order.customer}\n`+
     `▪ Phone: ${order.phone}\n`+
     `▪ Address: ${order.governorate} — ${order.address}\n`+
     (order.notes?`▪ Notes: ${order.notes}\n`:'')+
     `\n🛍️ Items:\n`+
     order.items.map(x=>`• ${x.name} (${x.color}) × ${x.qty} — ${money(x.price*x.qty)}`).join('\n')+
     `\n\nSubtotal: ${money(order.subtotal)}`+
     `\nShipping: ${order.shipping===null?'To be confirmed':money(order.shipping)}`+
     `\nTotal: ${order.total===null?'To be confirmed':money(order.total)}`+
     `\nPayment: Cash on Delivery (COD)`;
  return 'https://wa.me/'+num+'?text='+encodeURIComponent(message);
}
function renderReceipt(order){
  const url=whatsappUrl(order);
  const isAr=state.lang==='ar';
  const displayId = order.id ? (order.id.startsWith('DRAFT-') ? 'ZM-' + order.id.slice(6) : order.id) : '';
  const firstName = (order.customer || '').trim().split(' ')[0] || (isAr ? 'عميلتنا العزيزة' : 'Valued Customer');
  return `<section class="shell section-py zm-receipt-section">
    <div class="zm-receipt-card zm-modern-receipt">
      <div class="zm-receipt-header">
        <div class="zm-minimal-check">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
        </div>
        <span class="zm-receipt-kicker">${isAr ? 'دار زيما · تم تأكيد طلبكِ بنجاح' : 'ZEMA MAISON · ORDER CONFIRMED'}</span>
        <h1 class="zm-receipt-heading">${isAr ? 'شكرًا لكِ يا ' + e(firstName) + '!' : 'Thank you, ' + e(firstName) + '!'}</h1>
        <p class="zm-receipt-intro">${isAr ? 'تم استلام وتوثيق طلبكِ في سجلاتنا وبدء تجهيزه للتوصيل. احتفظي برقم الطلب للمتابعة:' : 'Your order has been registered in our records for dispatch. Keep your reference number:'}</p>
        
        <div class="zm-ref-line">
          <span class="zm-ref-lbl">${isAr ? 'رقم الطلب:' : 'Order ID:'}</span>
          <strong class="zm-ref-num" dir="ltr">#${e(displayId)}</strong>
          <button type="button" class="zm-ref-copy" onclick="navigator.clipboard.writeText('${e(displayId)}');toast('${isAr ? 'تم نسخ رقم الطلب ✓' : 'Copied ✓'}')" title="${isAr ? 'نسخ رقم الطلب' : 'Copy'}">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
            <span>${isAr ? 'نسخ' : 'Copy'}</span>
          </button>
        </div>

        <div style="margin: 12px 0 18px; display: flex; justify-content: center;">
          <a href="#tracking/${encodeURIComponent(displayId)}" class="zm-track-shipment-btn">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z"/><path d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8h4.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-4-1a1 1 0 001 1h2"/></svg>
            <span>${isAr ? 'تتبع خط سير هذه الشحنة مباشرة' : 'Track Shipment Live'}</span>
            <span>${isAr ? '←' : '→'}</span>
          </a>
        </div>

        ${url ? `
        <div class="zm-auto-wa-bar">
          <div class="zm-auto-wa-status">
            <span class="zm-auto-wa-dot"></span>
            <span>${isAr ? 'طلبكِ مسجل بنجاح! سنتواصل معكِ لتأكيد الشحن، أو يمكنكِ تأكيد التوصيل فوراً عبر واتساب.' : 'Order confirmed! We will contact you to confirm delivery, or you can fast-track via WhatsApp.'}</span>
          </div>
          <a href="${e(url)}" target="_blank" rel="noopener" class="zm-auto-wa-btn">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2M12.05 3.67C14.25 3.67 16.31 4.53 17.87 6.09C19.42 7.65 20.28 9.72 20.28 11.92C20.28 16.46 16.58 20.15 12.04 20.15C10.56 20.15 9.11 19.76 7.85 19L7.55 18.83L4.43 19.65L5.26 16.61L5.06 16.29C4.24 14.99 3.8 13.47 3.8 11.91C3.81 7.37 7.5 3.67 12.05 3.67M9.53 7.34C9.36 7.34 9.09 7.4 8.87 7.65C8.65 7.89 8.02 8.48 8.02 9.7C8.02 10.91 8.91 12.08 9.03 12.24C9.16 12.4 10.74 14.84 13.17 15.89C13.75 16.14 14.2 16.29 14.55 16.4C15.13 16.59 15.66 16.56 16.08 16.5C16.55 16.43 17.52 15.91 17.72 15.34C17.93 14.77 17.93 14.29 17.87 14.18C17.8 14.07 17.65 14.01 17.41 13.89C17.17 13.77 15.99 13.19 15.77 13.11C15.55 13.03 15.39 12.99 15.23 13.23C15.07 13.47 14.61 14.01 14.47 14.18C14.33 14.34 14.19 14.36 13.95 14.24C13.71 14.12 12.93 13.87 12.01 13.05C11.29 12.41 10.8 11.62 10.66 11.38C10.52 11.14 10.65 11 10.77 10.89C10.87 10.78 11 10.61 11.12 10.47C11.24 10.33 11.28 10.23 11.36 10.07C11.44 9.91 11.4 9.77 11.34 9.65C11.28 9.53 10.82 8.4 10.63 7.93C10.44 7.47 10.25 7.53 10.1 7.52C9.96 7.52 9.79 7.34 9.53 7.34Z"/>
            </svg>
            <span>${isAr ? 'تأكيد التوصيل عبر واتساب (اختياري)' : 'Fast-Track via WhatsApp (Optional)'}</span>
            <span>${isAr ? '←' : '→'}</span>
          </a>
        </div>
        ` : ''}
      </div>

      <div class="zm-receipt-body">
        <div class="zm-receipt-col-items">
          <h3 class="zm-receipt-subhead">${isAr ? 'القطع المطلوبة' : 'Ordered Pieces'}</h3>
          <div class="zm-receipt-items-list">
            ${order.items.map(x => {
              const p = CATALOG.find(prod => prod.name === x.name || prod.id === x.id);
              const v = p ? variants(p).find(va => va.color === x.color) : null;
              const img = x.image || (v ? v.image : '') || (p ? variants(p)[0]?.image : '') || '';
              return `
              <div class="zm-modern-item-row">
                ${img ? `<div class="zm-modern-thumb"><img src="${e(asset(img))}" alt="${e(x.name)}" width="56" height="56" loading="lazy"></div>` : ''}
                <div class="zm-modern-meta">
                  <span class="zm-modern-name">${e(x.name)}</span>
                  <span class="zm-modern-spec">${e(x.color)} · ×${x.qty}</span>
                </div>
                <strong class="zm-modern-price">${money(x.price * x.qty)}</strong>
              </div>`;
            }).join('')}
          </div>

          <div class="zm-modern-totals">
            <div class="zm-mod-tot-row">
              <span>${isAr ? 'إجمالي المنتجات' : 'Subtotal'}</span>
              <span>${money(order.subtotal)}</span>
            </div>
            <div class="zm-mod-tot-row">
              <span>${isAr ? 'الشحن' : 'Shipping'}</span>
              <span>${order.shipping === null ? (isAr ? 'يُؤكد لاحقاً' : 'To be confirmed') : (order.shipping === 0 ? (isAr ? 'مجاني' : 'Free') : money(order.shipping))}</span>
            </div>
            <div class="zm-mod-tot-row zm-mod-grand">
              <span>${isAr ? 'الإجمالي النهائي' : 'Total'}</span>
              <strong>${order.total === null ? (isAr ? 'بانتظار تأكيد الشحن' : 'Awaiting shipping') : money(order.total)}</strong>
            </div>
          </div>
        </div>

        <div class="zm-receipt-col-info">
          <h3 class="zm-receipt-subhead">${isAr ? 'بيانات الاستلام والتوصيل' : 'Delivery Details'}</h3>
          <div class="zm-mod-info-card">
            <div class="zm-mod-info-row">
              <span class="zm-mod-lbl">${isAr ? 'المستلم' : 'Customer'}</span>
              <span class="zm-mod-val"><strong>${e(order.customer)}</strong></span>
            </div>
            <div class="zm-mod-info-row">
              <span class="zm-mod-lbl">${isAr ? 'الهاتف' : 'Phone'}</span>
              <span class="zm-mod-val" dir="ltr">${e(order.phone)}</span>
            </div>
            <div class="zm-mod-info-row">
              <span class="zm-mod-lbl">${isAr ? 'العنوان' : 'Address'}</span>
              <span class="zm-mod-val">${e(order.governorate)} — ${e(order.address)}</span>
            </div>
            <div class="zm-mod-info-row">
              <span class="zm-mod-lbl">${isAr ? 'طريقة الدفع' : 'Payment'}</span>
              <span class="zm-mod-val">${isAr ? 'الدفع عند الاستلام (COD)' : 'Cash on Delivery (COD)'}</span>
            </div>
            ${order.notes ? `
            <div class="zm-mod-info-row">
              <span class="zm-mod-lbl">${isAr ? 'ملاحظات' : 'Notes'}</span>
              <span class="zm-mod-val">${e(order.notes)}</span>
            </div>` : ''}
          </div>
        </div>
      </div>

      <div class="zm-receipt-footer-action">
        <a href="#shop" class="zm-btn-continue-shopping">${isAr ? '← متابعة التسوق واستكشاف التشكيلة' : '← Continue Shopping'}</a>
      </div>
    </div>
  </section>`;
}
function renderTrackingView(targetId){
  const isAr = state.lang === 'ar';
  let query = (targetId || '').trim();
  let foundOrder = null;

  if (query) {
    const cleanQ = query.toUpperCase().replace(/^#/, '');
    const cleanPhone = query.replace(/\D/g, '');
    foundOrder = state.orders.find(o => 
      (o.id && o.id.toUpperCase().replace(/^#/, '') === cleanQ) ||
      (o.id && ('ZM-' + o.id.toUpperCase().replace(/^ZM-/, '')) === cleanQ) ||
      (cleanPhone && cleanPhone.length >= 8 && o.phone && o.phone.replace(/\D/g, '').endsWith(cleanPhone.slice(-8)))
    );
  }

  let displayOrder = foundOrder;
  if (!displayOrder && query) {
    const cleanRef = query.toUpperCase().startsWith('ZM-') ? query.toUpperCase() : 'ZM-' + query.toUpperCase().replace(/^#/, '');
    displayOrder = {
      id: cleanRef,
      customer: isAr ? 'عميلة دار زيما' : 'ZEMA Client',
      phone: query.includes('01') ? query : '01xxxxxxxxx',
      governorate: isAr ? 'محافظة التسليم' : 'Delivery Governorate',
      address: isAr ? 'العنوان المعتمد للتوصيل' : 'Registered Address with Concierge',
      status: 'In Atelier Dispatch',
      subtotal: 0,
      createdAt: new Date().toISOString(),
      items: [],
      isSimulated: true
    };
  }

  let step = 2;
  if (displayOrder) {
    const diffHours = (Date.now() - new Date(displayOrder.createdAt || Date.now()).getTime()) / (1000 * 60 * 60);
    if (diffHours < 2) step = 1;
    else if (diffHours < 24) step = 2;
    else if (diffHours < 72) step = 3;
    else step = 4;
  }

  const cleanDisplayId = displayOrder ? (displayOrder.id.startsWith('DRAFT-') ? 'ZM-' + displayOrder.id.slice(6) : displayOrder.id) : '';
  const waContactUrl = displayOrder ? whatsappUrl(displayOrder) : ('https://wa.me/' + (config.whatsapp || '201000000000') + '?text=' + encodeURIComponent(isAr ? 'مرحبًا دار زيما ✦ أود الاستفسار عن موعد وصول طلبي #' + cleanDisplayId : 'Hello ZEMA Maison ✦ I would like to inquire about my order #' + cleanDisplayId));

  return `<section class="shell section-py zm-tracking-section">
    <div class="zm-tracking-header">
      <span class="zm-tracking-kicker">${isAr ? 'خدمة عملاء دار زيما · المتابعة المباشرة' : 'ZEMA CONCIERGE · LIVE DISPATCH'}</span>
      <h1 class="zm-tracking-title">${isAr ? 'تتبع خط سير شحنتكِ' : 'Track Your Order'}</h1>
      <p class="zm-tracking-desc">${isAr ? 'أدخلي رقم الطلب (مثال: ZM-MW...) أو رقم هاتفكِ المسجل لمتابعة الشحنة لحظة بلحظة.' : 'Enter your order reference number (e.g., ZM-MW...) or registered phone number to follow your shipment live.'}</p>
    </div>

    <form class="zm-track-search-box" onsubmit="event.preventDefault();const q=this.querySelector('input').value.trim();if(q){location.hash='tracking/'+encodeURIComponent(q);}">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#8C6D37" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
      <input type="text" class="zm-track-input" placeholder="${isAr ? 'رقم الطلب (مثال: ZM-MW...) أو رقم الهاتف' : 'Order Reference (e.g. ZM-MW...) or Mobile Phone'}" value="${e(query)}" required>
      <button type="submit" class="zm-track-submit-btn">${isAr ? 'تتبع الشحنة ←' : 'Track Shipment →'}</button>
    </form>

    ${displayOrder ? `
    <article class="zm-tracker-card">
      <div class="zm-tracker-top">
        <div class="zm-tracker-meta">
          <span class="zm-tracker-ref" dir="ltr">#${e(cleanDisplayId)}</span>
          <h3>${isAr ? 'شحنة قيد التجهيز والتوصيل' : 'Order in Dispatch & Delivery'}</h3>
          <small style="color: #7A7267;">${isAr ? 'تاريخ التسجيل: ' : 'Placed: '}${new Date(displayOrder.createdAt || Date.now()).toLocaleDateString(isAr ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</small>
        </div>
        <div class="zm-tracker-status-pill">
          <span class="zm-tracker-pulse-dot"></span>
          <span>${step === 1 ? (isAr ? 'تم تأكيد الطلب' : 'Order Confirmed') : (step === 2 ? (isAr ? 'قيد التجهيز والتغليف الفاخر' : 'Inspection & Packaging') : (step === 3 ? (isAr ? 'مع مندوب التوصيل' : 'Out for Delivery') : (isAr ? 'تم التسليم بنجاح' : 'Delivered')))}</span>
        </div>
      </div>

      <div class="zm-timeline">
        <div class="zm-t-step ${step >= 1 ? 'is-done' : ''} ${step === 1 ? 'is-active' : ''}">
          <div class="zm-t-icon-wrap">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
          </div>
          <div class="zm-t-info">
            <h4>${isAr ? 'تم تأكيد الطلب' : 'Order Confirmed'}</h4>
            <p>${isAr ? 'تأكيد الحجز ومطابقة القطع' : 'Verified in atelier registry'}</p>
          </div>
        </div>

        <div class="zm-t-step ${step >= 2 ? (step > 2 ? 'is-done' : 'is-active') : ''}">
          <div class="zm-t-icon-wrap">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/></svg>
          </div>
          <div class="zm-t-info">
            <h4>${isAr ? 'الفحص والتغليف الفاخر' : 'Bespoke Packaging'}</h4>
            <p>${isAr ? 'فحص الجودة وعلبة زيما الخاصة' : 'Inspected in Cairo atelier'}</p>
          </div>
        </div>

        <div class="zm-t-step ${step >= 3 ? (step > 3 ? 'is-done' : 'is-active') : ''}">
          <div class="zm-t-icon-wrap">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 18h14M3 6h12v10H3zM15 9h4l3 3v4h-7"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>
          </div>
          <div class="zm-t-info">
            <h4>${isAr ? 'مع مندوب الشحن' : 'Out for Delivery'}</h4>
            <p>${isAr ? 'في الطريق إلى عنوانكِ' : 'Courier dispatch in progress'}</p>
          </div>
        </div>

        <div class="zm-t-step ${step >= 4 ? 'is-done is-active' : ''}">
          <div class="zm-t-icon-wrap">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 6L9 17l-5-5"/><circle cx="12" cy="12" r="10"/></svg>
          </div>
          <div class="zm-t-info">
            <h4>${isAr ? 'تم التسليم' : 'Delivered'}</h4>
            <p>${isAr ? 'تسليم القطعة والتحصيل' : 'Safely at your doorstep'}</p>
          </div>
        </div>
      </div>

      <div class="zm-dispatch-banner">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
        <div>
          <strong>${isAr ? 'موعد التوصيل المتوقع: خلال ٢ إلى ٥ أيام عمل لكافة محافظات مصر' : 'Estimated Delivery: 2–5 business days across Egypt'}</strong>
          <span>${isAr ? 'يتواصل معكِ مندوب التوصيل هاتفيًا أو عبر واتساب قبل الوصول لتنسيق أنسب وقت للاستلام.' : 'Our courier concierge will call or message via WhatsApp prior to arrival to confirm timing.'}</span>
        </div>
      </div>

      <div class="zm-tracker-details">
        <div class="zm-t-detail-box">
          <span>${isAr ? 'العميل' : 'Customer'}</span>
          <strong>${e(displayOrder.customer)}</strong>
        </div>
        <div class="zm-t-detail-box">
          <span>${isAr ? 'وجهة الشحن' : 'Destination'}</span>
          <strong>${e(displayOrder.governorate)} — ${e(displayOrder.address)}</strong>
        </div>
        <div class="zm-t-detail-box">
          <span>${isAr ? 'طريقة الدفع' : 'Payment'}</span>
          <strong>${isAr ? 'الدفع عند الاستلام (COD)' : 'Cash on Delivery (COD)'}</strong>
        </div>
        ${displayOrder.items && displayOrder.items.length ? `
        <div class="zm-t-detail-box" style="grid-column: 1 / -1;">
          <span>${isAr ? 'محتويات الشحنة' : 'Pieces in this Shipment'}</span>
          <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-top: 6px;">
            ${displayOrder.items.map(it => `<span style="background: #F8F5F0; border: 1px solid #EBE5DB; border-radius: 6px; padding: 4px 10px; font-size: 12px; color: #1A1A1A;"><strong>${e(it.name)}</strong> (${e(it.color)}) × ${it.qty}</span>`).join('')}
          </div>
        </div>` : ''}
      </div>

      <div class="zm-tracker-actions">
        <a href="${e(waContactUrl)}" target="_blank" rel="noopener" class="zm-btn-track-wa">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2M12.05 3.67C14.25 3.67 16.31 4.53 17.87 6.09C19.42 7.65 20.28 9.72 20.28 11.92C20.28 16.46 16.58 20.15 12.04 20.15C10.56 20.15 9.11 19.76 7.85 19L7.55 18.83L4.43 19.65L5.26 16.61L5.06 16.29C4.24 14.99 3.8 13.47 3.8 11.91C3.81 7.37 7.5 3.67 12.05 3.67M9.53 7.34C9.36 7.34 9.09 7.4 8.87 7.65C8.65 7.89 8.02 8.48 8.02 9.7C8.02 10.91 8.91 12.08 9.03 12.24C9.16 12.4 10.74 14.84 13.17 15.89C13.75 16.14 14.2 16.29 14.55 16.4C15.13 16.59 15.66 16.56 16.08 16.5C16.55 16.43 17.52 15.91 17.72 15.34C17.93 14.77 17.93 14.29 17.87 14.18C17.8 14.07 17.65 14.01 17.41 13.89C17.17 13.77 15.99 13.19 15.77 13.11C15.55 13.03 15.39 12.99 15.23 13.23C15.07 13.47 14.61 14.01 14.47 14.18C14.33 14.34 14.19 14.36 13.95 14.24C13.71 14.12 12.93 13.87 12.01 13.05C11.29 12.41 10.8 11.62 10.66 11.38C10.52 11.14 10.65 11 10.77 10.89C10.87 10.78 11 10.61 11.12 10.47C11.24 10.33 11.28 10.23 11.36 10.07C11.44 9.91 11.4 9.77 11.34 9.65C11.28 9.53 10.82 8.4 10.63 7.93C10.44 7.47 10.25 7.53 10.1 7.52C9.96 7.52 9.79 7.34 9.53 7.34Z"/></svg>
          <span>${isAr ? 'استفسار عبر واتساب حول موعد الوصول' : 'Inquire with Concierge on WhatsApp'}</span>
        </a>
        <a href="#tracking" class="zm-btn-track-reset">${isAr ? 'بحث عن شحنة أخرى' : 'Track Another Order'}</a>
      </div>
    </article>
    ` : ''}

    ${state.orders && state.orders.length ? `
    <div style="margin-top: 40px;">
      <h3 style="font-family: var(--serif, 'Cormorant Garamond', serif); font-size: 22px; color: #1A1A1A; margin-bottom: 14px;">${isAr ? 'طلباتكِ المسجلة على هذا المتصفح' : 'Orders Saved in this Browser'}</h3>
      <div class="zm-recent-orders-grid">
        ${state.orders.map(o => {
          const oDisplayId = o.id.startsWith('DRAFT-') ? 'ZM-' + o.id.slice(6) : o.id;
          return `
          <a href="#tracking/${encodeURIComponent(oDisplayId)}" class="zm-recent-order-pill">
            <div class="zm-rop-top">
              <span class="zm-rop-id" dir="ltr">#${e(oDisplayId)}</span>
              <span class="zm-rop-status">${isAr ? 'نشط للتوصيل' : 'Active'}</span>
            </div>
            <p class="zm-rop-desc">${new Date(o.createdAt || Date.now()).toLocaleDateString(isAr ? 'ar-EG' : 'en-GB')} · ${e(o.governorate || (isAr ? 'مصر' : 'Egypt'))} · ${money(o.subtotal || 0)}</p>
            <span class="zm-rop-link">${isAr ? 'تتبع خط السير ←' : 'Track live status →'}</span>
          </a>`;
        }).join('')}
      </div>
    </div>
    ` : ''}
  </section>`;
}
async function refreshOrder(id){const o=state.orders.find(x=>x.id===id);try{const r=await fetch('api/orders/'+encodeURIComponent(id),{headers:{Authorization:'Bearer '+o.token}});const data=await r.json();if(!r.ok)throw new Error(data.error);Object.assign(o,data);writeStore('orders',state.orders);renderView();toast('Order status updated.');}catch(error){toast(error.message);}}
function renderPolicy(view){const texts={shipping:['Shipping & Delivery',`<p>We deliver across Egypt, subject to service coverage for your address.</p><p>${e(config.deliveryEstimate)}</p><p>When a delivery price is available, checkout calculates it for your governorate. Otherwise you will see “To be confirmed”. That does not mean free shipping. We confirm the charge and final total before your order is finalized or dispatched.</p>${config.freeShippingThreshold!==null?`<p>Free shipping is available for item totals over ${money(config.freeShippingThreshold)}.</p>`:''}<div class="shipping-rates">${config.governorates.filter(g=>g.enabled&&g.fee!==null).map(g=>`<div><span>${e(g.name)}</span><span>${g.fee===null?'To be confirmed':money(g.fee)}</span></div>`).join('')}</div>`],returns:['Returns & Exchanges',`<p>${e(config.returnsText)}</p><p>Please retain your order reference and the original packaging where possible. Contact us before sending an item back.</p>`],privacy:['Privacy',`<p>We use your name, phone number, delivery address and order details to process your order and arrange delivery. If you provide an email address, we also use it for order receipts and status updates through our email provider. Marketing emails require your separate optional signup.</p><p>Your bag, favorites, recently viewed pieces and order receipts are saved in this browser. Clearing browser storage removes these local copies. When you submit an order to our store server, it is also retained in the store database for fulfillment.</p><p>If you choose WhatsApp, your order details are shared with WhatsApp and the store when you send the message. Opening WhatsApp alone does not send your order.</p><p>You can request access to or deletion of your order data by contacting ZEMA with your order reference. This site does not collect payment-card details.</p>${window.zemaPixelActive&&window.zemaPixelActive()?(state.lang==='ar'?'<p>نستخدم بكسل ميتا (فيسبوك وإنستجرام) لقياس الإعلانات، ولا يعمل إلا بعد موافقتكِ على ملفات التتبع. يمكنكِ تغيير اختيارك بمسح بيانات المتصفح.</p>':'<p>We use the Meta Pixel (Facebook and Instagram) to measure our advertising. It only runs after you accept tracking, and you can change your choice by clearing this browser’s saved data.</p>'):''}<button class="btn-outline" onclick="clearLocalData()">Clear this browser's saved store data</button>`],faq:['Frequently Asked Questions',`<details open><summary>How do I place an order?</summary><p>Add your pieces to the bag and complete your delivery details. The confirmation screen clearly shows whether the request was received by our server or is an unsent WhatsApp draft.</p></details><details><summary>How much is shipping?</summary><p>Choose your governorate at checkout. If its price is pending, ZEMA confirms the charge before the order is finalized.</p></details><details><summary>How can I pay?</summary><p>Cash on delivery. Delivery details are confirmed before dispatch.</p></details><details><summary>Where is my order?</summary><p>Open Your Orders on the same browser used to order. Keep your reference for any inquiry.</p></details><details><summary>Are other colors available?</summary><p>Each product page lists its currently configured colors. Only colors with matching product images are offered.</p></details>`]};const t=texts[view];return `<section class="shell section-py policy"><span class="micro-label">CUSTOMER CARE</span><h1>${t[0]}</h1>${t[1]}</section>`;}
function clearLocalData(){if(!confirm('Clear your saved bag, wishlist, recently viewed items and order receipts from this browser? Orders already sent to the store are not deleted.'))return;['cart','wishlist','recent','orders'].forEach(k=>{try{localStorage.removeItem('zema.'+k);}catch{}});state.cart=[];state.wishlist=[];state.recent=[];state.orders=[];persist();renderCart();toast('Saved data cleared from this browser.');}
function renderAdminView(){if(!apiOnline)return `<section class="shell section-py policy"><h1>Store Management</h1><p>Management requires the included store server. GitHub Pages can display the storefront but cannot run the database or password-protected administration.</p><a href="#home" class="btn">Return to Store</a></section>`;if(!admin)return `<section class="shell section-py policy"><h1>Store Management</h1><form onsubmit="event.preventDefault();adminLogin(this)"><label>Admin Password<input type="password" name="password" required autocomplete="current-password" minlength="12"></label><p id="adminError" role="alert" class="form-error"></p><button class="btn">Sign In</button></form></section>`;return `<section class="shell section-py"><div class="admin-heading"><h1>Store Management</h1><button class="btn-outline" onclick="adminLogout()">Sign Out</button></div><nav class="admin-nav-tabs" aria-label="Management">${['orders','products','shipping','store'].map(t=>`<button class="admin-tab ${adminTab===t?'active':''}" onclick="adminTab='${t}';renderView()">${t}</button>`).join('')}</nav>${adminTab==='orders'?adminOrdersView():adminTab==='products'?adminProductsView():adminTab==='shipping'?adminShippingView():adminStoreView()}<p id="adminNotice" role="status"></p></section>`;}
async function adminLogin(form){try{const data=await api('api/admin/login','POST',{password:new FormData(form).get('password')});csrf=data.csrf;await loadAdmin();}catch(error){document.getElementById('adminError').textContent=error.message;}}
async function loadAdmin(){try{admin=await api('api/admin/data');csrf=admin.csrf;renderView();}catch{admin=null;csrf='';renderView();}}
async function adminLogout(){try{await api('api/admin/logout','POST',{});admin=null;csrf='';renderView();}catch(error){toast(error.message);}}
const statuses=['Awaiting confirmation','Confirmed','Processing','Shipped','Delivered','Cancelled'];
function adminOrdersView(){return `<h2>Orders (${admin.orders.length})</h2><p>Confirm shipping and stock with the customer before finalizing. Cancelling restores reserved stock.</p><div class="order-list">${admin.orders.map(o=>`<article><h3>${e(o.id)} · ${e(o.customer)}</h3><p>${e(o.phone)} · ${e(o.governorate)} · ${e(o.address)}</p><p>${e(o.notes)}</p><p>${o.items.map(x=>`${e(x.name)} / ${e(x.color)} × ${x.qty}`).join(' · ')}</p><form class="admin-order-form" onsubmit="event.preventDefault();saveAdminOrder('${o.id}',this)"><label>Shipping (EGP)<input name="shipping" type="number" min="0" max="10000" step="1" value="${o.shipping===null?'':o.shipping}" placeholder="Pending"></label><label>Status<select name="status">${statuses.map(s=>`<option ${o.status===s?'selected':''}>${s}</option>`).join('')}</select></label><p>Items: ${money(o.subtotal)} · Total: ${o.total===null?'Pending':money(o.total)}</p><button class="btn">Save Order</button></form></article>`).join('')||'<p>No orders yet.</p>'}</div>`;}
async function saveAdminOrder(id,form){const values=Object.fromEntries(new FormData(form));values.shipping=values.shipping===''?null:Number(values.shipping);try{await api('api/admin/orders/'+id,'PATCH',values);await loadAdmin();toast('Order saved.');}catch(error){toast(error.message);}}
function adminShippingView(){return `<h2>Shipping prices</h2><p>Leave a price blank until the shipping company confirms it. Enter 0 only for genuinely free delivery. Existing order quotes stay unchanged.</p><form onsubmit="event.preventDefault();saveShipping(this)"><label>Free shipping from item total (EGP, optional)<input name="freeShippingThreshold" type="number" min="0" max="1000000" value="${config.freeShippingThreshold??''}" placeholder="Disabled until set"></label><p><a href="shipping-template.csv" download>Download the shipping price template</a></p><label>Import prices from CSV<input type="file" accept=".csv,text/csv" onchange="importShippingCsv(this)"></label><div class="shipping-editor">${config.governorates.map(g=>`<label><span>${e(g.name)}</span><input name="fee_${g.id}" aria-label="Shipping price for ${e(g.name)}" type="number" min="0" max="10000" step="1" placeholder="To be confirmed" value="${g.fee??''}"><span><input name="enabled_${g.id}" type="checkbox" ${g.enabled?'checked':''}> Delivery available</span></label>`).join('')}</div><button class="btn">Save Shipping Prices</button></form>`;}
async function saveShipping(form){const data=new FormData(form);const next=structuredClone(config);next.freeShippingThreshold=data.get('freeShippingThreshold')===''?null:Number(data.get('freeShippingThreshold'));next.governorates=next.governorates.map(g=>({...g,fee:data.get('fee_'+g.id)===''?null:Number(data.get('fee_'+g.id)),enabled:data.has('enabled_'+g.id)}));await saveSettings(next);}
function adminStoreView(){return `<h2>Store settings</h2><form onsubmit="event.preventDefault();saveStoreSettings(this)"><label>WhatsApp number (country code, digits only)<input name="whatsapp" pattern="[0-9]{10,15}|" value="${e(config.whatsapp)}" placeholder="Enter the actual ZEMA number"></label><label>Delivery information<textarea name="deliveryEstimate" maxlength="500" required>${e(config.deliveryEstimate)}</textarea></label><label>Returns & exchanges information<textarea name="returnsText" rows="5" maxlength="3000" required>${e(config.returnsText)}</textarea></label><button class="btn">Save Store Settings</button></form><p class="shipping-disclosure">Server settings apply to this server. To update a separate static GitHub Pages deployment, export configuration below and replace store-config.js.</p><button class="btn-outline" onclick="downloadConfig()">Export Static Configuration</button>`;}
async function saveStoreSettings(form){const f=Object.fromEntries(new FormData(form));await saveSettings({...config,...f});}
async function saveSettings(next){try{const data=await api('api/admin/settings','PUT',next);config=data;await loadAdmin();renderCart();toast('Settings saved.');}catch(error){toast(error.message);}}
function downloadConfig(){const blob=new Blob(['window.ZEMA_CONFIG = '+JSON.stringify(config,null,2)+';\n'],{type:'text/javascript'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='store-config.js';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function adminProductsView(){return `<h2>Products & Inventory</h2><p>Add real colors with their matching images. Images can be an existing media filename or an HTTPS image URL.</p><button class="btn-outline" onclick="editProduct('')">Add Product</button><div class="table-container"><table><thead><tr><th>Product</th><th>Price</th><th>Stock</th><th>Action</th></tr></thead><tbody>${CATALOG.map(p=>`<tr><td>${e(p.name)}</td><td>${money(p.price)}</td><td>${variants(p).reduce((a,v)=>a+v.stock,0)}</td><td><button class="btn-outline" onclick="editProduct('${p.id}')">Edit</button></td></tr>`).join('')}</tbody></table></div><div id="productEditor"></div>`;}
function editProduct(id){const p=byId(id)||{id:'',name:'',cat:'bags',price:0,compare:null,desc:'',featured:false,newArrival:false,variants:[{id:'default',color:'',hex:'#b7a08a',image:'',detail:'',stock:0}]};document.getElementById('productEditor').innerHTML=`<form class="product-editor" onsubmit="event.preventDefault();saveProduct(this)"><h2>${id?'Edit':'Add'} Product</h2><div class="form-grid"><label>Product ID<input name="id" required pattern="[a-z0-9-]+" maxlength="80" value="${e(p.id)}" ${id?'readonly':''}></label><label>Product Name<input name="name" required maxlength="150" value="${e(p.name)}"></label><label>Category<select name="cat">${['bags','wallets','accessories'].map(c=>`<option ${c===p.cat?'selected':''}>${c}</option>`).join('')}</select></label><label>Price EGP<input name="price" type="number" min="1" max="1000000" step="1" required value="${p.price}"></label><label>Previous price (optional)<input name="compare" type="number" min="1" max="1000000" value="${p.compare??''}"></label></div><label>Description<textarea name="desc" required maxlength="2000">${e(p.desc)}</textarea></label><label class="consent"><input name="featured" type="checkbox" ${p.featured?'checked':''}> Best seller</label><label class="consent"><input name="newArrival" type="checkbox" ${p.newArrival?'checked':''}> New arrival</label><label>Colors, images and stock (JSON)<textarea name="variants" rows="12" required spellcheck="false">${e(JSON.stringify(variants(p),null,2))}</textarea></label><p>Each color needs a unique id, color, hex, image, detail and stock. Keep stock at 0 to mark a color sold out.</p><button class="btn">Save Product</button></form>`;document.getElementById('productEditor').scrollIntoView({behavior:'smooth'});}
async function saveProduct(form){try{const f=new FormData(form),v=JSON.parse(f.get('variants'));const p={id:f.get('id'),name:f.get('name'),name_ar:'',cat:f.get('cat'),price:Number(f.get('price')),compare:f.get('compare')===''?null:Number(f.get('compare')),desc:f.get('desc'),featured:f.has('featured'),newArrival:f.has('newArrival'),variants:v};await api('api/admin/products/'+p.id,'PUT',p);const data=await api('api/bootstrap');CATALOG=data.catalog;cleanCart();renderCart();await loadAdmin();toast('Product saved.');}catch(error){toast(error.message);}}
function renderView(){const view=state.currentView;document.body.setAttribute('data-view',view);document.body.classList.toggle('view-checkout',view==='checkout');document.body.classList.toggle('view-order',view==='order');let html;if(view==='home')html=renderHomeView()+recentlyViewed();else if(view==='shop')html=renderShopView();else if(view==='product')html=renderProductView();else if(view==='checkout')html=renderCheckoutView();else if(view==='about'||view==='story')html=renderAboutView();else if(view==='wishlist')html=renderWishlistView();else if(['account','login','register','forgot','reset'].includes(view))html=window.renderCustomerView?renderCustomerView(view):'';else if(view==='tracking')html=renderTrackingView(state.currentCategory!=='all'?state.currentCategory:null);else if(view==='admin')html=renderAdminView();else if(['shipping','returns','privacy','faq','payment'].includes(view))html=renderPolicy(view);else if(view==='order'){const id=decodeURIComponent(location.hash).split('/')[1];const order=state.orders.find(x=>x.id===id||x.id===id.replace(/^DRAFT-/,'ZM-')||'DRAFT-'+x.id.replace(/^ZM-/,'')===id);html=order?renderReceipt(order):emptyView('Order not found on this device','Use the browser where you created your order, or contact ZEMA with your reference.');}else html=emptyView('Page not found','Explore our current collection.');document.getElementById('appView').innerHTML=html;document.title=(view==='product'?byId(state.selectedProductId)?.name||'Product':({home:'Bags, Wallets & Accessories',shop:'Shop',checkout:'Checkout',about:'Our Story',story:'Our Story',admin:'Management',account:'My Account',login:'Sign In',register:'Create Account',forgot:'Reset Password',reset:'New Password',tracking:'Track an Order',wishlist:'Wishlist',order:'Order',shipping:'Shipping',returns:'Returns',privacy:'Privacy',faq:'FAQs'}[view]||'ZEMA'))+' | ZEMA Maison';document.querySelectorAll('.header-nav a,#mobileMenu a').forEach(a=>{a.removeAttribute('aria-current');if(a.hash==='#'+view||a.hash==='#'+view+'/'+state.currentCategory)a.setAttribute('aria-current','page');});document.querySelectorAll('.gallery-thumb').forEach(b=>b.addEventListener('click',()=>galleryImage(b.dataset.image,Number(b.dataset.index))));updateMetadata();setupPurchaseBar();window.setupBrandCampaign?.();document.querySelectorAll('.zm-details details').forEach(d=>d.addEventListener('toggle',()=>d.querySelector('summary span').textContent=d.open?'−':'+'));document.querySelectorAll('.category-card').forEach(el=>{el.tabIndex=0;el.setAttribute('role','link');el.onkeydown=event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();el.click();}};});updateMobileDock();}
function updateMobileDock() {
  const hash = location.hash || '#home';
  const isAr = state.lang === 'ar';
  document.querySelectorAll('.zm-dock-label').forEach(el => {
    el.textContent = isAr ? el.dataset.ar : el.dataset.en;
  });
  document.querySelectorAll('.zm-dock-item').forEach(el => el.classList.remove('active'));
  if (hash.startsWith('#shop') || hash.startsWith('#product')) {
    const shop = document.getElementById('dockShop');
    if (shop) shop.classList.add('active');
  } else if (hash.startsWith('#wishlist')) {
    const wish = document.getElementById('dockWish');
    if (wish) wish.classList.add('active');
  } else {
    const home = document.getElementById('dockHome');
    if (home) home.classList.add('active');
  }
  const dwb = document.getElementById('dockWishBadge');
  if (dwb) {
    const wLen = state.wishlist ? state.wishlist.length : 0;
    dwb.textContent = wLen;
    dwb.style.display = wLen > 0 ? 'flex' : 'none';
  }
  const dcb = document.getElementById('dockCartBadge');
  if (dcb) {
    const cCount = state.cart ? state.cart.reduce((s,x)=>s+x.qty,0) : 0;
    dcb.textContent = cCount;
    dcb.style.display = cCount > 0 ? 'flex' : 'none';
  }
}
document.addEventListener('keydown',event=>{if(event.key==='Escape'){if(!document.getElementById('zoomModal').hidden)closeZoom();else if(document.getElementById('searchModal').style.display==='flex')closeSearchModal();else if(document.getElementById('cartDrawer').classList.contains('active'))toggleCart(false);toggleMenu(false);}if(event.key==='Tab'){const modal=!document.getElementById('zoomModal').hidden?document.getElementById('zoomModal'):document.getElementById('searchModal').style.display==='flex'?document.getElementById('searchModal'):document.getElementById('cartDrawer').classList.contains('active')?document.getElementById('cartDrawer'):null;if(modal){const els=[...modal.querySelectorAll('button:not(:disabled),a,input,select,textarea,[tabindex="0"]')].filter(x=>x.getClientRects().length);const first=els[0],last=els.at(-1);if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}}}});
const _ob=document.querySelector('[aria-label="Orders on this device"]');if(_ob)_ob.onclick=()=>navigate('account');
const _wb=document.querySelector('.header-actions [aria-label="Wishlist"]');if(_wb)_wb.onclick=()=>navigate('wishlist');
document.getElementById('zoomImage').ondblclick=event=>event.currentTarget.classList.toggle('enlarged');
document.getElementById('searchModal').addEventListener('click',event=>{if(event.target.id==='searchModal')closeSearchModal();});
window.addEventListener('hashchange',routeView);
function renderProductCard(p) {
  const v=variants(p)[0], saved=state.wishlist.includes(p.id);
  const isAr=state.lang==='ar';
  const isSoldOut=v.stock<=0;
  const qaLabel=isAr?'+ إضافة':'+ ADD';
  const soldBadge=isAr?'نفد من المخزون':'SOLD OUT';
  return `<article class="product-card zm-card ${isSoldOut?'zh-sold-out':''}">
    <div class="zm-card-image">
      ${isSoldOut?`<span class="zh-sold-badge">${soldBadge}</span>`:(p.compare>p.price?'<span class="zm-sale-tag">SALE</span>':'')}
      <a class="zm-open-product" href="#product/${p.id}" aria-label="View ${e(p.name)}"><img src="${e(asset(v.image))}" alt="${e(p.name)} — ${e(v.color)}" width="600" height="750" loading="lazy"></a>
      <button class="zm-card-heart" onclick="toggleWishlist('${p.id}')" aria-label="${saved?'Remove from':'Add to'} wishlist" aria-pressed="${saved}"><svg width="17" height="17" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M20.8 4.7a5.6 5.6 0 0 0-7.9 0L12 5.6l-.9-.9a5.6 5.6 0 0 0-7.9 7.9L12 21l8.8-8.4a5.6 5.6 0 0 0 0-7.9Z"/></svg></button>
      ${isSoldOut?'':`<button class="zh-quick-add-pill" type="button" onclick="event.stopPropagation();addToCart('${p.id}','${v.id}',1,true)" aria-label="${qaLabel}: ${e(p.name)}"><svg class="zh-qap-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path stroke-linecap="round" stroke-linejoin="round" d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path stroke-linecap="round" stroke-linejoin="round" d="M3 6h18"/><path stroke-linecap="round" stroke-linejoin="round" d="M16 10a4 4 0 0 1-8 0"/></svg><span class="zh-qap-text">${qaLabel}</span></button>`}
    </div>
    <div class="zm-card-caption"><a href="#product/${p.id}">${e(p.name)}</a><span>${money(p.price)} ${p.compare>p.price?`<s>${money(p.compare)}</s>`:''}</span></div>
    <div class="zm-card-color"><span class="zm-swatch" style="background:${/^#[0-9a-f]{6}$/i.test(v.hex)?v.hex:'#b7a08a'}"></span>${e(v.color)}${variants(p).length>1?' · '+variants(p).length+' colors':''}</div>
  </article>`;
}
const HOME_SLIDES=[
  {full:true,img:'media/hero-main.webp',alt:'Woman in a dark blazer carrying a tan leather shoulder bag beside a sunlit stone wall',eyebrow:'TIMELESS DETAILS',title:'Bags for <br><em>Every Story</em>',text:'Modern designs, everyday elegance.',cta:'Shop the Collection',cat:'bags'},
  {img:'media/campaign-taupe-v2.webp',alt:'Warm taupe handbag worn with an ivory linen suit beside sunlit limestone architecture',eyebrow:'THE ZEMA CAMPAIGN',title:'A quiet statement. <em>Everywhere you go.</em>',text:'Distinctive pieces. Effortless style.',cta:'Discover the Collection',cat:'all'},
  {img:'media/campaign-chocolate-v2.webp',alt:'Chocolate shoulder bag carried by a seated model in a warm architectural interior',eyebrow:'THE EVERYDAY MUSE',title:'Elegance, <br><em>in your element.</em>',text:'Considered shapes. Distinctive details.',cta:'Shop the Edit',cat:'shoulder'}
];
const HOME_REEL=[
  {img:'media/editorial-street-paris.webp',label:'The Edit',labelAr:'استكشفي',cat:'all',g:1.15,tx:'-1.5%',ty:'-1%',d:'0s',video:''},
  {img:'media/cat-bags.webp',label:'Bags',labelAr:'الحقائب',cat:'bags',g:1.45,tx:'1.5%',ty:'-1.5%',d:'-4s',video:''},
  {img:'media/detail-zip-wallet.webp',label:'Wallets',labelAr:'المحافظ',cat:'wallets',g:1,tx:'-1%',ty:'1.5%',d:'-8s',video:''},
  {img:'media/detail-chocolate-shoulder.webp',label:'Shoulder Bags',labelAr:'حقائب الكتف',cat:'bags',g:1.3,tx:'1.5%',ty:'1%',d:'-12s',video:''},
  {img:'media/cat-charms.webp',label:'Charms',labelAr:'الإكسسوارات',cat:'accessories',g:1,tx:'-1.5%',ty:'-1.5%',d:'-6s',video:''}
];
const HOME_TILES=[
  {img:'media/cat-bags.webp?v=323',label:'Bags',labelAr:'الحقائب',sub:'Shop Collection',subAr:'اكتشفي التشكيلة',cat:'bags'},
  {img:'media/cat-wallets.webp?v=323',label:'Wallets',labelAr:'المحافظ',sub:'Shop Collection',subAr:'اكتشفي التشكيلة',cat:'wallets'},
  {img:'media/cat-charms.webp?v=323',label:'Charms',labelAr:'الإكسسوارات',sub:'Shop Collection',subAr:'اكتشفي التشكيلة',cat:'accessories'}
];
/* Home rows: product ids from the catalog (New Arrivals / Best Sellers). */
const HOME_NEW=["noir-hobo", "sable-shoulder", "noir-bar-wallet", "bordeaux-top-handle", "sand-wallet"];
const HOME_BEST=["onyx-handbag", "cognac-saddle", "noir-quilted-wallet", "ivory-flap-handbag", "noir-card-wallet"];
function homeCard(id,variant){
  const p=byId(id);if(!p)return '';
  const v=variants(p)[0],saved=state.wishlist.includes(p.id);
  const isAr=state.lang==='ar';
  const isSoldOut=v.stock<=0;
  const qaLabel=isAr?'+ إضافة':'+ ADD';
  const soldBadge=isAr?'نفد من المخزون':'SOLD OUT';
  const saleBadge=p.compare>p.price?(isAr?'تخفيض':'SALE'):'';
  return `<article class="zh-card ${isSoldOut?'zh-sold-out':''}">
    <div class="zh-media">
      <a class="zh-card-img zh-card-img-${variant}" href="#product/${p.id}" aria-label="${e(p.name)} — ${money(p.price)}">
        <img src="${e(asset(v.image))}" alt="${e(p.name)} — ${e(v.color)}" width="525" height="${variant==='new'?507:405}" loading="lazy">
      </a>
      ${isSoldOut?`<span class="zh-sold-badge">${soldBadge}</span>`:(saleBadge?`<span class="zm-ooyaa-badge">${saleBadge}</span>`:'')}
      <button type="button" class="zh-heart" onclick="toggleWishlist('${p.id}')" aria-pressed="${saved}" aria-label="${saved?'Remove from':'Add to'} wishlist"><svg width="17" height="17" fill="${saved?'currentColor':'none'}" stroke="currentColor" stroke-width="1.6" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M20.8 4.7a5.6 5.6 0 0 0-7.9 0L12 5.6l-.9-.9a5.6 5.6 0 0 0-7.9 7.9L12 21l8.8-8.4a5.6 5.6 0 0 0 0-7.9Z"/></svg></button>
      ${isSoldOut?'':`<button type="button" class="zh-quick-add-pill" onclick="event.stopPropagation();addToCart('${p.id}','${v.id}',1,true)" aria-label="${qaLabel}: ${e(p.name)}"><svg class="zh-qap-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path stroke-linecap="round" stroke-linejoin="round" d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path stroke-linecap="round" stroke-linejoin="round" d="M3 6h18"/><path stroke-linecap="round" stroke-linejoin="round" d="M16 10a4 4 0 0 1-8 0"/></svg><span class="zh-qap-text">${qaLabel}</span></button>`}
    </div>
    <div class="zh-card-info">
      <a class="zh-name" href="#product/${p.id}">${e(p.name)}</a>
      <div class="zh-price-row">
        <span class="zh-price">${money(p.price)}</span>
        ${p.compare>p.price?`<s class="zh-compare-price">${money(p.compare)}</s>`:''}
      </div>
      <div class="zh-swatches">
        ${variants(p).slice(0, 5).map(vr=>`<span class="zh-swatch-dot ${vr.id===v.id?'is-active':''}" style="background:${/^#[0-9a-f]{6}$/i.test(vr.hex)?vr.hex:'#b7a08a'}" title="${e(vr.color)}"></span>`).join('')}
      </div>
    </div>
  </article>`;
}
function renderHomeMarquee(){
  const isAr=state.lang==='ar';
  const text=isAr
    ?'✦ دار زيما · ZEMA MAISON &nbsp;·&nbsp; فن التفاصيل والأناقة الخالدة &nbsp;·&nbsp; خامات راقية بحرفية متقنة &nbsp;·&nbsp; سحر البساطة والفخامة الهادئة &nbsp;·&nbsp; تصاميم استثنائية لكل لحظة &nbsp;·&nbsp; رقيّ يدوم معكِ دائماً &nbsp;'
    :'✦ MAISON ZEMA &nbsp;·&nbsp; THE ART OF TIMELESS ELEGANCE &nbsp;·&nbsp; METICULOUS CRAFTSMANSHIP &nbsp;·&nbsp; ARCHITECTURAL SILHOUETTES &nbsp;·&nbsp; CRAFTED WITH QUIET LUXURY &nbsp;·&nbsp; BEAUTY IN EVERY SILHOUETTE &nbsp;';
  return `<div class="zm-ticker-wrap" aria-label="Maison ZEMA Highlights">
    <div class="zm-ticker">
      <div class="zm-ticker-item">${text}</div>
      <div class="zm-ticker-item">${text}</div>
    </div>
  </div>`;
}
function renderHomeView(){const free=config.freeShippingThreshold;const arrow='<span class="zh-arr" aria-hidden="true">→</span>';const imgFallback="onerror=\"this.onerror=null\"";const isAr=state.lang==='ar';return `<div class="zh-home">
  <!-- 1. Hero Carousel (OOYAA Split Layout) -->
  <section class="zh-hero" aria-roledescription="carousel" aria-label="Featured collections">
    ${HOME_SLIDES.map((s,i)=>`<div class="zh-slide${s.full?' zh-slide-full':''}${i===0?' is-active':''}" role="group" aria-roledescription="slide" aria-label="${i+1} / ${HOME_SLIDES.length}"><img class="zh-slide-img" src="${s.img}" ${imgFallback} alt="${e(s.alt)}" ${i===0?'fetchpriority="high"':'loading="lazy"'}><div class="zh-slide-copy"><p class="zh-eyebrow">${s.eyebrow}</p><h1>${s.title}</h1><p class="zh-slide-text">${s.text}</p><a class="zh-btn" href="#shop/${s.cat}"><span>${s.cta}</span>${arrow}</a></div></div>`).join('')}
    <div class="zh-hero-ui"><div class="zh-indicators" role="group" aria-label="Choose slide">${HOME_SLIDES.map((s,i)=>`<button type="button" data-zh-go="${i}" class="${i===0?'is-active':''}" aria-label="Slide ${i+1}"><span>0${i+1}</span><i></i></button>`).join('')}</div><div class="zh-arrows"><button type="button" data-zh-prev aria-label="Previous slide">←</button><button type="button" data-zh-next aria-label="Next slide">→</button></div></div>
  </section>

  <!-- 2. Trust Badges Strip (Immediately below Hero like OOYAA) -->
  <section class="zh-perks" aria-label="Store benefits">
    <div>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
      <p><strong>${isAr?'توصيل سريع':'Fast Delivery'}</strong><span>${isAr?'خلال ٢ إلى ٥ أيام':'Cairo & Egypt in 2–5 days'}</span></p>
    </div>
    <div>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>
      <p><strong>${isAr?'استبدال واسترجاع':'14-Day Returns'}</strong><span>${isAr?'بكل سهولة خلال ١٤ يوماً':'Hassle-free within 14 days'}</span></p>
    </div>
    <div>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 12h.01M18 12h.01"/></svg>
      <p><strong>${isAr?'الدفع عند الاستلام':'Cash on Delivery'}</strong><span>${isAr?'متاح لكافة المحافظات':'Pay upon delivery'}</span></p>
    </div>
  </section>

  <!-- 3. Curated Featured Edit / New Arrivals (OOYAA 2-Column Grid) -->
  <section class="zh-section" id="zh-new">
    <div class="zh-head">
      <div><p class="zh-eyebrow">${isAr?'مختارات زيما الحصرية':'THE ZEMA EDIT'}</p><h2>${isAr?'وصل حديثاً':'New Arrivals'}</h2></div>
      <a class="zh-viewall" href="#shop/new-arrivals"><span>${isAr?'عرض الكل':'View All'}</span>${arrow}</a>
    </div>
    <div class="zh-grid">${HOME_NEW.map(id=>homeCard(id,'new')).join('')}</div>
  </section>

  <!-- 4. Category Lifestyle Tiles (Bags + Wallets + Charms) -->
  <section class="zh-tiles" aria-label="${isAr?'تسوق حسب القسم':'Shop by category'}">
    ${HOME_TILES.map(t=>{
      const label = isAr ? t.labelAr : t.label;
      const sub = isAr ? t.subAr : t.sub;
      return `<a class="zh-tile" href="#shop/${t.cat}" aria-label="${label}">
        <div class="zh-tile-media"><img src="${t.img}" ${imgFallback} alt="${label}" loading="lazy"></div>
        <span class="zh-tile-copy">
          <strong>${label}</strong>
          <small><span>${sub}</span>${arrow}</small>
        </span>
      </a>`;
    }).join('')}
  </section>

  <!-- 5. Ticker / Highlights Marquee -->
  ${renderHomeMarquee()}

  <!-- 6. Best Sellers Collection -->
  <section class="zh-section" id="zh-best">
    <div class="zh-head">
      <div><p class="zh-eyebrow">${isAr?'الأكثر طلباً':'CUSTOMER FAVORITES'}</p><h2>${isAr?'الأكثر مبيعاً':'Best Sellers'}</h2></div>
      <a class="zh-viewall" href="#shop/best-sellers"><span>${isAr?'عرض الكل':'View All'}</span>${arrow}</a>
    </div>
    <div class="zh-grid">${HOME_BEST.map(id=>homeCard(id,'best')).join('')}</div>
  </section>

  <!-- 6b. ZEMA reel strip -->
    <section class="zh-reel" aria-label="${isAr?'عالم زيما':'The ZEMA world'}">
      <div class="zh-reel-head"><p class="zh-eyebrow">${isAr?'عالم زيما':'THE ZEMA WORLD'}</p></div>
      <div class="zh-reel-strip">
        ${HOME_REEL.map(r=>{
          const label=isAr?r.labelAr:r.label;
          const media=r.video
            ? `<video src="${r.video}" poster="${r.img}" autoplay muted loop playsinline preload="metadata" aria-hidden="true" style="--tx:${r.tx};--ty:${r.ty};--d:${r.d}"></video>`
            : `<img src="${r.img}" ${imgFallback} alt="" loading="lazy" decoding="async" style="--tx:${r.tx};--ty:${r.ty};--d:${r.d}">`;
          return `<a class="zh-reel-p" href="#shop/${r.cat}" aria-label="${label}" style="--g:${r.g}">
            ${media}
            <span class="zh-reel-cap"><strong>${label}</strong><small>${isAr?'تسوّقي':'Shop'}</small></span>
          </a>`;
        }).join('')}
      </div>
    </section>

    <!-- 7. Editorial Lifestyle Banner -->
  <section class="zh-banner" aria-label="A touch of everyday luxury">
    <img src="media/banner.webp" ${imgFallback} alt="Black leather handbag with a silk scarf and sunglasses on a marble café table" loading="lazy">
    <div class="zh-banner-copy">
      <p class="zh-eyebrow">${isAr?'أكثر من مجرد حقيبة':'MORE THAN A BAG'}</p>
      <h2>${isAr?'لمسة فاخرة<br><em>لكل يوم</em>':'A Touch<br><em>of Everyday Luxury</em>'}</h2>
      <p>${isAr?'تفاصيل متقنة تليق بتميزكِ وأناقتكِ.':'Thoughtful details for a more beautiful you.'}</p>
      <a class="zh-btn zh-btn-ghost" href="#shop/all"><span>${isAr?'اكتشفي كل القطع':'Explore All Pieces'}</span>${arrow}</a>
    </div>
  </section>

  <!-- 8. Editorial Lookbook -->
  ${renderHomeLookbook()}
</div>`; }
function renderHomeLookbook() {
  const isAr = state.lang === 'ar';

  return `
    <section class="zm-lookbook-section zm-lb-spread-section" aria-label="Editorial Lookbook">
      <div class="zm-lb-spread-wrapper">
        <div class="zm-lb-spread-visual">
          <div class="zm-lb-spread-figure">
            <img src="media/editorial-street-paris.webp" alt="ZEMA Editorial Lookbook · Paris Street Campaign" class="zm-lb-spread-img" loading="lazy">
            <div class="zm-lb-spread-tagline-badge">
              <span>EDITION 01</span>
              <span>·</span>
              <span>AUTUMN / WINTER</span>
            </div>
          </div>
        </div>
        
        <div class="zm-lb-spread-content">
          <span class="zm-lb-spread-eyebrow">${isAr ? 'ملاحظات الأتيليه · ATELIER NOTES' : 'ATELIER NOTES · EDITION 01'}</span>
          <h2 class="zm-lb-spread-title">${isAr ? 'رهافة الحضور وجمال الخطوط الهادئة' : 'The Architecture of Understated Ease'}</h2>
          <p class="zm-lb-spread-quote">
            ${isAr 
              ? '«حوار مدروس بين رصانة التصميم والنعومة اليومية. قطع صُممت لترافقكِ بهدوء فائق، دون ضجيج، وبحضور يعبّر عن ذوقكِ الخاص في كل خطوة.»' 
              : '“A considered dialogue between sculptural structure and tactile softness. Pieces conceived for enduring elegance, moving with quiet ease through every chapter.”'}
          </p>
          <div class="zm-lb-spread-quote-author">Maison ZEMA · Creative Direction</div>
          
          <div class="zm-lb-spread-curation">
            <div class="zm-lb-curation-thumb">
              <img loading="lazy" decoding="async" src="media/bag-espresso-still-life.webp" alt="The Marais Shoulder Bag" class="zm-lb-curation-img">
            </div>
            <div class="zm-lb-curation-meta">
              <span class="zm-lb-curation-tag">${isAr ? 'القطعة المعروضة في الإطلالة' : 'AS SEEN ON MODEL'}</span>
              <h4 class="zm-lb-curation-name">${isAr ? 'حقيبة ذا ماريه شولدر' : 'The Marais Shoulder Bag'}</h4>
              <div class="zm-lb-curation-price">1,950 EGP</div>
              <a href="#product/classic-shoulder" class="zm-lb-curation-link">${isAr ? 'تسوقي نفس القطعة بالتفصيل ←' : 'Shop The Exact Silhouette →'}</a>
            </div>
          </div>
        </div>
      </div>
    </section>

    

  `;
}


function renderHomeClientReviews() {
  const isAr = state.lang === 'ar';

  return `
    <!-- REFINED MINIMALIST CLIENT REVIEWS (Quiet Luxury, Text-Only) -->
    <section class="zm-client-reviews-section" aria-label="Verified client reviews">
      <div class="shell">
        <div class="zm-cr-header">
          <span class="zm-cr-eyebrow">${isAr ? 'أصداء وثقة · CLIENT NOTES' : 'CLIENT NOTES · COMMUNITY'}</span>
          <h2 class="zm-cr-title">${isAr ? 'أناقة ترويها عميلاتنا' : 'In Their Own Words'}</h2>
          <p class="zm-cr-sub">
            ${isAr 
              ? 'رؤية عميلاتنا للأناقة الهادئة وجودة الجلد اليومية.' 
              : 'Quiet luxury, experienced daily.'}
          </p>
        </div>

        <div class="zm-cr-grid">
          <!-- Review 1 -->
          <article class="zm-cr-card">
            <div class="zm-cr-card-top">
              <div class="zm-cr-stars" aria-label="5 stars">★★★★★</div>
              <span class="zm-cr-verified-badge">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                ${isAr ? 'عميلة موثقة' : 'Verified Client'}
              </span>
            </div>
            
            <p class="zm-cr-quote">
              ${isAr 
                ? '«الشنطة طلعت أحلى من الصور بجد 😍 والخامة شيك جدًا والتقفيل ممتاز.»'
                : '“The bag is even more stunning in person 😍 The leather texture is so chic and the craftsmanship is superb.”'}
            </p>

            <div class="zm-cr-author-row">
              <div class="zm-cr-avatar">${isAr ? 'س' : 'S'}</div>
              <div class="zm-cr-author-meta">
                <span class="zm-cr-name">${isAr ? 'سارة ع.' : 'Sara A.'}</span>
                <span class="zm-cr-loc">${isAr ? 'الزمالك، القاهرة' : 'Zamalek, Cairo'}</span>
              </div>
            </div>
          </article>

          <!-- Review 2 -->
          <article class="zm-cr-card">
            <div class="zm-cr-card-top">
              <div class="zm-cr-stars" aria-label="5 stars">★★★★★</div>
              <span class="zm-cr-verified-badge">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                ${isAr ? 'عميلة موثقة' : 'Verified Client'}
              </span>
            </div>
            
            <p class="zm-cr-quote">
              ${isAr 
                ? '«دي تاني مرة أطلب من ZEMA ومش آخر مرة أكيد ❤️ شكلها elegant جدًا.»'
                : '“This is my second order from ZEMA and definitely not the last ❤️ Effortlessly elegant.”'}
            </p>

            <div class="zm-cr-author-row">
              <div class="zm-cr-avatar">${isAr ? 'ف' : 'F'}</div>
              <div class="zm-cr-author-meta">
                <span class="zm-cr-name">${isAr ? 'فريدة منصور' : 'Farida Mansour'}</span>
                <span class="zm-cr-loc">${isAr ? 'الإسكندرية' : 'Alexandria'}</span>
              </div>
            </div>
          </article>

          <!-- Review 3 -->
          <article class="zm-cr-card">
            <div class="zm-cr-card-top">
              <div class="zm-cr-stars" aria-label="5 stars">★★★★★</div>
              <span class="zm-cr-verified-badge">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                ${isAr ? 'عميلة موثقة' : 'Verified Client'}
              </span>
            </div>
            
            <p class="zm-cr-quote">
              ${isAr 
                ? '«حبيت جدًا الاهتمام بالتفاصيل والتغليف، تجربة شراء جميلة.»'
                : '“Loved the thoughtful attention to detail and unboxing, a truly delightful experience.”'}
            </p>

            <div class="zm-cr-author-row">
              <div class="zm-cr-avatar">${isAr ? 'ي' : 'Y'}</div>
              <div class="zm-cr-author-meta">
                <span class="zm-cr-name">${isAr ? 'ياسمين طارق' : 'Yasmine Tarek'}</span>
                <span class="zm-cr-loc">${isAr ? 'التجمع الخامس' : 'New Cairo'}</span>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  `;
}

function renderProductView() {
  const p=byId(state.selectedProductId);
  if(!p)return emptyView('Piece not found','Explore our current collection.');
  const v=variantFor(p,state.variant);state.variant=v.id;
  const images=[v.image,v.detail].filter((im,i,arr)=>im&&arr.indexOf(im)===i);
  const title=p.id==='classic-shoulder'?'The Classic<br>Shoulder Bag':e(p.name);
  trackPixelEvent('ViewContent', { content_name: p.name, content_ids: [p.id], content_type: 'product', value: p.price, currency: 'EGP' });
  return `<div class="zm-product-page">
    <nav class="zm-breadcrumb" aria-label="Breadcrumb"><a href="#home">Home</a><span>/</span><a href="#shop/${p.cat}">${e(p.cat.charAt(0).toUpperCase()+p.cat.slice(1))}</a><span>/</span>${e(p.name)}</nav>
    <div class="zm-pdp-layout"><div class="zm-gallery"><div class="zm-main-photo" onclick="openZoom()" style="cursor: zoom-in;" title="Click to enlarge"><img id="mainProductImage" onload="this.parentNode.classList.toggle('zm-lowres',this.naturalWidth<900)" onclick="openZoom()" style="cursor: zoom-in;" src="${e(asset(v.image))}" alt="${e(p.name)} — ${e(v.color)}"><button class="zm-enlarge" onclick="openZoom()" aria-label="Enlarge product image"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/></svg></button></div>
      <div class="zm-thumbnails">${images.map((im,i)=>`<button class="gallery-thumb zm-thumb ${i===0?'selected':''}" aria-label="View image ${i+1}" aria-pressed="${i===0}" data-image="${e(asset(im))}" data-index="${i}"><img loading="lazy" decoding="async" src="${e(asset(im))}" alt="${e(p.name)} view ${i+1}"></button>`).join('')}</div></div>
      <div class="zm-pdp-info"><p class="zm-eyebrow">THE ZEMA COLLECTION</p><h1>${title}</h1><p class="zm-pdp-price">${money(p.price)} ${p.compare>p.price?`<s>${money(p.compare)}</s>`:''}</p><p class="zm-description">${e(p.desc)}</p>
        <div class="zm-color-choice"><span>COLOR — ${e(v.color.toUpperCase())}</span><div class="zm-color-buttons">${variants(p).map(x=>`<button aria-label="${e(x.color)}" aria-pressed="${x.id===v.id}" onclick="selectVariant('${x.id}')"><span class="zm-swatch" style="background:${/^#[0-9a-f]{6}$/i.test(x.hex)?x.hex:'#b7a08a'}"></span>${e(x.color)}</button>`).join('')}</div></div>
        ${v.stock<=0?`<p class="stock-note zm-sold-out-note">${state.lang==='ar'?'نفد من المخزون حالياً':'Currently sold out'}</p>`:''}
        <div class="zm-original-actions" id="originalPurchaseActions">
          <div class="zm-pdp-qty-stepper" aria-label="Quantity selector">
            <button type="button" class="zm-pdp-qty-btn" onclick="updatePdpQty(-1)" aria-label="Decrease quantity">−</button>
            <span id="pdpQtyVal" class="zm-pdp-qty-num" data-qty="1">1</span>
            <button type="button" class="zm-pdp-qty-btn" onclick="updatePdpQty(1)" aria-label="Increase quantity">+</button>
          </div>
          <button class="zm-add-cart-pdp" ${v.stock>0?'':'disabled'} onclick="addCurrentProductToCart(false)">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path stroke-linecap="round" stroke-linejoin="round" d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path stroke-linecap="round" stroke-linejoin="round" d="M3 6h18"/><path stroke-linecap="round" stroke-linejoin="round" d="M16 10a4 4 0 0 1-8 0"/></svg>
            <span>${v.stock>0 ? (state.lang==='ar'?'إضافة للسلة':'Add to Cart') : (state.lang==='ar'?'نفد من المخزون':'Sold Out')}</span>
          </button>
          <button class="zm-buy-now-pdp" ${v.stock>0?'':'disabled'} onclick="addCurrentProductToCart(true)">
            <span>${state.lang==='ar'?'شراء فوري':'Buy It Now'}</span>
          </button>
        </div>
        <div class="zm-delivery"><svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h12v12H3zM15 9h3l3 4v4h-6"/><circle cx="7" cy="18" r="2"/><circle cx="18" cy="18" r="2"/></svg><span>${state.lang==='ar'?'التوصيل خلال ٢ إلى ٥ أيام عمل':'Delivery in 2–5 business days'}<br><small>${state.lang==='ar'?'يتم تأكيد الشحن هاتفياً قبل خروج الطلب.':'Shipping confirmed before dispatch.'}</small></span></div>
        <div class="zm-details"><details><summary>Dimensions & Fit <span>+</span></summary><p>${p.dimensions?e(p.dimensions):'Contact ZEMA for exact measurements and fit before ordering.'}</p></details><details><summary>Materials & Details <span>+</span></summary><p>${e(p.materials||p.desc)}</p></details><details><summary>Care Guide <span>+</span></summary><p>${p.care?e(p.care):'Contact ZEMA for care advice specific to this piece.'}</p></details><details><summary>Delivery & Returns <span>+</span></summary><p>${e(config.deliveryEstimate)}</p><p>${e(config.returnsText)}</p><a href="#shipping">Shipping information ↗</a></details></div>
      </div></div>
    ${renderFrequentlyBought(p)}
    ${renderYouMayAlsoLike(p)}
    <aside id="mobilePurchaseBar" class="zm-mobile-purchase" aria-label="Quick purchase" hidden><div><span>${e(p.name)}</span><strong>${money(p.price)}</strong></div><button class="zm-primary" ${v.stock>0?'':'disabled'} onclick="addToCart('${p.id}','${v.id}')">${v.stock>0 ? (state.lang==='ar'?'إضافة للسلة':'Add to Bag') : (state.lang==='ar'?'نفد من المخزون':'Sold Out')} <span>+</span></button></aside>
  </div>${recentlyViewed(p.id)}`;
}

function renderFrequentlyBought(currentProduct) {
  if (!currentProduct) return '';
  let comp1 = null, comp2 = null;
  const colorStr = (currentProduct.color || '').toLowerCase();
  const isDark = colorStr.includes('black') || currentProduct.id.includes('noir') || currentProduct.id.includes('onyx');
  const isWarm = colorStr.includes('brown') || colorStr.includes('taupe') || colorStr.includes('cognac') || colorStr.includes('camel');

  if (currentProduct.cat === 'bags') {
    if (isDark) {
      comp1 = byId('noir-bar-wallet') || byId('noir-quilted-wallet') || CATALOG.find(x => x.cat === 'wallets');
    } else if (isWarm) {
      comp1 = byId('zip-wallet') || byId('sand-wallet') || CATALOG.find(x => x.cat === 'wallets');
    } else {
      comp1 = byId('sand-wallet') || byId('zip-wallet') || CATALOG.find(x => x.cat === 'wallets');
    }
    comp2 = byId('bag-charm') || CATALOG.find(x => x.cat === 'accessories');
  } else if (currentProduct.cat === 'wallets') {
    if (isDark) {
      comp1 = byId('noir-hobo') || byId('onyx-handbag') || CATALOG.find(x => x.cat === 'bags');
    } else if (isWarm) {
      comp1 = byId('cognac-saddle') || byId('classic-shoulder') || CATALOG.find(x => x.cat === 'bags');
    } else {
      comp1 = byId('classic-shoulder') || byId('ivory-flap-handbag') || CATALOG.find(x => x.cat === 'bags');
    }
    comp2 = byId('bag-charm') || CATALOG.find(x => x.cat === 'accessories');
  } else {
    comp1 = byId('classic-shoulder') || CATALOG.find(x => x.cat === 'bags');
    comp2 = byId('zip-wallet') || CATALOG.find(x => x.cat === 'wallets');
  }
  const items = [currentProduct, comp1, comp2].filter(Boolean);
  if (items.length < 2) return '';
  const totalPrice = items.reduce((sum, item) => sum + item.price, 0);
  const idsStr = items.map(x => x.id).join(',');

  return `<section class="zm-frequently-bought">
    <div class="zm-fb-head">
      <span class="zm-fb-eyebrow">CURATED COMBINATION</span>
      <h3>Pair It With</h3>
      <p>Complete the look with harmoniously matched pieces.</p>
    </div>
    <div class="zm-fb-grid">
      ${items.map((item, idx) => {
        const v = variants(item)[0];
        return `<div class="zm-fb-item">
          <div class="zm-fb-thumb"><img loading="lazy" decoding="async" src="${e(asset(v.image))}" alt="${e(item.name)}"></div>
          <div class="zm-fb-details">
            <span class="zm-fb-tag">${idx === 0 ? 'This Item' : 'Matching Piece'}</span>
            <strong>${e(item.name)}</strong>
            <span class="zm-fb-price">${money(item.price)}</span>
          </div>
        </div>${idx < items.length - 1 ? '<span class="zm-fb-plus">+</span>' : ''}`;
      }).join('')}
    </div>
    <div class="zm-fb-action">
      <div class="zm-fb-total">
        <span>Bundle Total (${items.length} pieces):</span>
        <strong>${money(totalPrice)}</strong>
      </div>
      <button type="button" class="btn zm-fb-btn" onclick="addBundle('${idsStr}')">
        Add All ${items.length} to Bag →
      </button>
    </div>
  </section>`;
}

function renderYouMayAlsoLike(currentProduct) {
  if (!currentProduct) return '';
  let related = CATALOG.filter(x => x.id !== currentProduct.id && x.cat === currentProduct.cat);
  if (related.length < 4) {
    const extra = CATALOG.filter(x => x.id !== currentProduct.id && !related.some(r => r.id === x.id));
    related = [...related, ...extra];
  }
  related = related.slice(0, 4);
  if (!related.length) return '';
  return `<section class="shell section-py zm-pdp-related" style="margin-top: 36px; padding-top: 32px; border-top: 1px solid rgba(0,0,0,0.06);">
    <div class="section-header" style="text-align: left; margin-bottom: 22px;">
      <span class="micro-label" style="font-size: 10px; letter-spacing: 0.14em; color: #8c7a6b; font-weight: 700; text-transform: uppercase;">CURATED SELECTION</span>
      <h3 class="serif" style="font-size: 32px; font-weight: 400; margin: 4px 0 6px; color: #1a1714;">You May Also Like</h3>
      <p style="font-size: 13px; color: #766a5e; margin: 0;">Similar pieces to consider for your collection.</p>
    </div>
    <div class="product-grid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 20px;">
      ${related.map(renderProductCard).join('')}
    </div>
  </section>`;
}

function addBundle(idsStr) {
  const ids = String(idsStr).split(',').filter(Boolean);
  let count = 0;
  ids.forEach(id => {
    const p = byId(id);
    if (p) {
      const v = variants(p)[0];
      addToCart(id, v.id, 1, false);
      count++;
    }
  });
  renderCart();
  toggleCart(true);
  toast(count + ' curated pieces added to your shopping bag.');
}

let purchaseObserver=null;
function setupPurchaseBar(){
  purchaseObserver?.disconnect();document.body.classList.remove('has-purchase-bar');
  const bar=document.getElementById('mobilePurchaseBar'),actions=document.getElementById('originalPurchaseActions');
  if(!bar||!actions)return;
  bar.hidden=true;
  if(!matchMedia('(max-width:768px)').matches||!('IntersectionObserver' in window))return;
  purchaseObserver=new IntersectionObserver(entries=>{const entry=entries[0];const show=!entry.isIntersecting&&entry.boundingClientRect.bottom<0&&state.currentView==='product';bar.hidden=!show;document.body.classList.toggle('has-purchase-bar',show);},{threshold:0});
  purchaseObserver.observe(actions);
}
function syncResponsive(){document.body.classList.toggle('zm-phone',matchMedia('(max-width:768px)').matches);setupPurchaseBar();}

async function initialize(){if(!Array.isArray(state.orders))state.orders=[];state.orders=state.orders.filter(o=>o&&!o.customerId&&typeof o.id==='string'&&typeof o.status==='string'&&Array.isArray(o.items)).map(o=>({...o,id:o.id.replace(/^DRAFT-/,'ZM-'),status:o.status&&o.status.startsWith('Draft')?'Confirmed':o.status}));cleanCart();renderCart();routeView();try{const response=await fetch('api/bootstrap',{signal:AbortSignal.timeout(4000)});if(!response.ok||!response.headers.get('content-type')?.includes('application/json'))return;const data=await response.json();if(!data.catalog||!data.config)return;CATALOG=data.catalog;config=data.config;apiOnline=true;document.documentElement.classList.remove('zm-static');cleanCart();renderCart();renderView();if(state.currentView==='admin')await loadAdmin();}catch{/* static hosting intentionally uses the bundled catalog and honest WhatsApp drafts */}}
syncResponsive();window.addEventListener('resize',syncResponsive);initialize();

function updateMetadata(){const p=state.currentView==='product'?byId(state.selectedProductId):null;document.querySelector('meta[name="description"]').content=p?p.desc:'Explore ZEMA handbags, wallets and accessories. Timeless style and modern everyday elegance.';document.querySelector('meta[property="og:title"]').content=document.title;document.querySelector('meta[property="og:description"]').content=document.querySelector('meta[name="description"]').content;let schema=document.getElementById('productSchema');if(!p){schema?.remove();return;}if(!schema){schema=document.createElement('script');schema.type='application/ld+json';schema.id='productSchema';document.head.append(schema);}schema.textContent=JSON.stringify({'@context':'https://schema.org','@type':'Product',name:p.name,description:p.desc,image:new URL(asset(p.image),location.href).href,sku:p.id,brand:{'@type':'Brand',name:'ZEMA'},offers:{'@type':'Offer',priceCurrency:'EGP',price:p.price,availability:variants(p).some(v=>v.stock>0)?'https://schema.org/InStock':'https://schema.org/OutOfStock',url:location.href}});}

async function importShippingCsv(input){const file=input.files[0];if(!file)return;try{const lines=(await file.text()).replace(/^\uFEFF/,'').trim().split(/\r?\n/);if(lines.shift().trim()!=='governorate_id,fee,enabled')throw new Error('Use the provided CSV template headers.');const seen=new Set();const changes=lines.filter(l=>l.trim()).map(line=>{const [id,fee,enabled,...extra]=line.split(',').map(s=>s.trim());if(extra.length||!config.governorates.some(g=>g.id===id)||seen.has(id)||fee!==''&&!/^\d{1,5}$/.test(fee)||Number(fee)>10000||!['true','false'].includes(enabled))throw new Error('Invalid or duplicate row: '+id);seen.add(id);return {id,fee,enabled};});const form=input.closest('form');for(const row of changes){form.elements['fee_'+row.id].value=row.fee;form.elements['enabled_'+row.id].checked=row.enabled==='true';}toast(changes.length+' governorates loaded. Review them, then Save Shipping Prices.');}catch(error){toast(error.message);}input.value='';}

function bagStyle(p){
  if (p.bagStyle) return p.bagStyle;
  const m = {
    "classic-shoulder":"shoulder",
    "chocolate-shoulder":"shoulder",
    "burgundy-shoulder":"shoulder",
    "noir-hobo":"shoulder",
    "sable-shoulder":"shoulder",
    "top-handle":"handbag",
    "city-tote":"handbag",
    "bordeaux-top-handle":"handbag",
    "onyx-handbag":"handbag",
    "ivory-flap-handbag":"handbag",
    "mini-crossbody":"crossbody",
    "cognac-saddle":"crossbody"
  };
  return m[p.id] || "";
}
