/* ============================================================
   ZEMA Concierge — Luxury AI Styling & Shopping Assistant
   ============================================================ */

(function () {
  const WHATSAPP_PHONE = '201000000000'; // Replace with real brand phone when available

  function getLang() {
    return document.documentElement.lang === 'ar' || document.documentElement.dir === 'rtl' ? 'ar' : 'en';
  }

  // Pre-structured knowledge base based on the real catalog
  function findResponse(query) {
    const q = query.toLowerCase().trim();
    const isAr = getLang() === 'ar';

    // 1. Everyday / Shoulder Bags
    if (q.includes('يومي') || q.includes('خروج') || q.includes('كتف') || q.includes('كروس') || q.includes('شولدر') || q.includes('everyday') || q.includes('shoulder') || q.includes('crossbody')) {
      return {
        text: isAr
          ? 'أنسب اختيار للحقائب اليومية والخروجات هي حقيبة <strong>The Classic Shoulder Bag</strong> أو <strong>The Mira Mini Crossbody</strong>، تجمع بين الأناقة العصرية والوزن الخفيف والمساحة المناسبة لأساسياتكِ.'
          : 'For everyday outings and effortless comfort, I highly recommend <strong>The Classic Shoulder Bag</strong> or <strong>The Mira Mini Crossbody</strong>, combining modern elegance with lightweight versatility.',
        product: 'classic-shoulder'
      };
    }

    // 2. Evening / Formal / Clutches / Events
    if (q.includes('سهرة') || q.includes('فستان') || q.includes('مناسبة') || q.includes('مساء') || q.includes('حفلة') || q.includes('evening') || q.includes('event') || q.includes('dinner') || q.includes('party')) {
      return {
        text: isAr
          ? 'للمناسبات والمساء، أنصحكِ بـ <strong>The Aria Structured Bag</strong> أو <strong>The Noir Hobo Bag</strong>. تفاصيل الهاردوير الذهبي والتصميم الأنيق يضفيان لمسة فخامة فورية على أي إطلالة.'
          : 'For evenings and special occasions, <strong>The Aria Structured Bag</strong> or <strong>The Noir Hobo Bag</strong> make an exquisite statement with polished hardware and timeless drape.',
        product: 'top-handle'
      };
    }

    // 3. Best sellers / Recommendations
    if (q.includes('أكثر') || q.includes('مبيع') || q.includes('ترشيح') || q.includes('popular') || q.includes('best') || q.includes('bestseller') || q.includes('recommend')) {
      return {
        text: isAr
          ? 'القطعة الأكثر طلباً ومبيعاً في دار زيما هذا الموسم هي <strong>The Onyx Structured Handbag</strong> وحقيبة <strong>The Noir Hobo</strong>، تتميزان بخامات فاخرة وتصميم معماري راقٍ.'
          : 'Our most coveted piece this season is <strong>The Onyx Structured Handbag</strong>, followed closely by <strong>The Noir Hobo</strong>. Both embody quiet luxury with effortless grace.',
        product: 'onyx-handbag'
      };
    }

    // 4. Wallets / Small leather goods
    if (q.includes('محفظ') || q.includes('فلوس') || q.includes('كروت') || q.includes('wallet') || q.includes('card') || q.includes('wallets')) {
      return {
        text: isAr
          ? 'مجموعتنا من المحافظ الفاخرة تشمل <strong>The Noir Bar Wallet</strong> الأنيقة بحلية ذهبية مستقيمة، و<strong>The Naya Zip Wallet</strong> المدمجة والعملية لحفظ الكروت والنقود.'
          : 'Our leather accessories range features <strong>The Noir Bar Wallet</strong> with a clean gold-tone bar, alongside the versatile <strong>The Naya Zip Wallet</strong>.',
        product: 'noir-bar-wallet'
      };
    }

    // 5. Materials & Quality
    if (q.includes('خام') || q.includes('جود') || q.includes('ماتيريال') || q.includes('جلد') || q.includes('material') || q.includes('quality') || q.includes('leather')) {
      return {
        text: isAr
          ? 'تُصنع حقائب وإكسسوارات دار زيما (ZEMA Maison) من خامات ممتازة عالية الجودة والمتانة، مع إكسسوارات وهاردوير مطلي مقاوم للخدش، وتشطيبات وخياطة دقيقة لتمنحكِ مظهراً أنيقاً يدوم طويلاً.'
          : 'Every ZEMA piece is crafted from premium, high-durability materials finished with bespoke scratch-resistant hardware and refined stitching for enduring beauty.',
        product: null
      };
    }

    // 6. Shipping & Delivery
    if (q.includes('شحن') || q.includes('توصيل') || q.includes('وقت') || q.includes('ايام') || q.includes('shipping') || q.includes('delivery')) {
      return {
        text: isAr
          ? 'نوفر التوصيل لكافة محافظات مصر خلال 2 إلى 4 أيام عمل. الشحن <strong>مجاني بالكامل للطلبات فوق 2,500 جنيه</strong>. ويتم تأكيد موعد التوصيل معكِ هاتفياً قبل خروج الطلب.'
          : 'We deliver across all Egypt governorates within 2-4 business days. <strong>Shipping is complimentary on orders over 2,500 EGP</strong>, with dispatch confirmed prior to delivery.',
        product: null
      };
    }

    // 7. Payment & COD
    if (q.includes('دفع') || q.includes('استلام') || q.includes('كاش') || q.includes('فيزا') || q.includes('pay') || q.includes('cash') || q.includes('cod')) {
      return {
        text: isAr
          ? 'نعم، نوفر خدمة <strong>الدفع عند الاستلام (Cash on Delivery)</strong> لتتمكني من معاينة القطعة واستلامها براحة تامة، كما نقبل الدفع الإلكتروني.'
          : 'Yes, we offer convenient <strong>Cash on Delivery (COD)</strong> across Egypt, allowing you to receive and inspect your piece with absolute peace of mind.',
        product: null
      };
    }

    // 8. Returns & Exchange
    if (q.includes('استرجاع') || q.includes('تبديل') || q.includes('استبدال') || q.includes('return') || q.includes('exchange')) {
      return {
        text: isAr
          ? 'يمكنكِ طلب استبدال أو إرجاع أي قطعة خلال 14 يوماً من الاستلام بشرط أن تكون بحالتها الأصلية وغير مستخدمة ومعها بطاقات البراند والملحقات كاملة.'
          : 'We honor returns and exchanges within 14 days of delivery, provided the piece is unused with all original tags and packaging intact.',
        product: null
      };
    }

    // 9. Greetings
    if (q.includes('مرحبا') || q.includes('اهلا') || q.includes('سلام') || q.includes('صباح') || q.includes('مساء') || q.includes('hello') || q.includes('hi') || q.includes('hey')) {
      return {
        text: isAr
          ? 'أهلاً بكِ في دار زيما! يسعدني جداً مساعدتكِ اليوم. هل تبحثين عن قطعة معينة، أو تريدين ترشيحاً لإطلالة محددة؟'
          : 'Welcome to Maison ZEMA. It is a pleasure to assist you. Are you searching for a specific silhouette or styling inspiration?',
        product: null
      };
    }

    // Default Fallback
    return {
      text: isAr
        ? 'يسعدني مساعدتكِ! يمكنكِ سؤالي عن: أفضل حقائب الكتف واليد، حقائب المناسبات، المحافظ والإكسسوارات، أو تفاصيل الشحن. كما يمكنكِ دائماً التحدث مباشرة مع فريقنا عبر واتساب.'
        : 'I would be delighted to assist you with styling recommendations, piece details, accessories, or shipping inquiries. You may also speak directly with our team on WhatsApp.',
      product: null
    };
  }

  function getProductData(id) {
    if (!window.ZEMA_CATALOG) return null;
    return window.ZEMA_CATALOG.find(p => p.id === id);
  }

  function renderWidget() {
    if (document.getElementById('zemaConciergeWidget')) return;

    const wrap = document.createElement('div');
    wrap.id = 'zemaConciergeWidget';
    wrap.innerHTML = `
      <!-- Proactive Chat Bubble -->
      <div class="zc-proactive-bubble" id="zcProactiveBubble">
        <div class="zc-proactive-text">
          <strong id="zcProactiveTag">✦ دار زيما · مساعدة فورية</strong>
          <span id="zcProactiveMsg">تحتاجين مساعدة في تنسيق إطلالتكِ أو اختيار الشنطة المناسبة؟ نحن هنا لمساعدتكِ ✦</span>
        </div>
        <button type="button" class="zc-proactive-close" id="zcProactiveClose" aria-label="Dismiss">✕</button>
        <div class="zc-proactive-tail"></div>
      </div>

      <!-- Floating Launch Button -->
      <button type="button" class="zc-toggle-btn" id="zcToggleBtn" aria-label="تواصل معنا">
        <span class="zc-pulse-dot"></span>
        <span class="zc-toggle-icon-wrap">
          <span class="zc-badge-unread" id="zcBadgeUnread">1</span>
          <svg class="zc-toggle-icon" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
          </svg>
        </span>
        <span class="zc-btn-label">تواصل معنا</span>
      </button>

      <!-- Chat Window -->
      <div class="zc-window" id="zcWindow" role="dialog" aria-modal="true" aria-label="ZEMA Chat">
        <div class="zc-header">
          <div class="zc-header-info">
            <div class="zc-avatar">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <path stroke-linecap="round" stroke-linejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
              </svg>
            </div>
            <div class="zc-header-text">
              <h3 id="zcHeaderTitle">خدمة عملاء زيما</h3>
              <span class="zc-status"><i></i> <span id="zcStatusText">متصل الآن · الرد فوري</span></span>
            </div>
          </div>
          <div class="zc-header-actions">
            <button type="button" class="zc-min-btn" id="zcMinBtn" aria-label="Minimize Chat" title="تصغير الشات">─</button>
            <button type="button" class="zc-close-btn" id="zcCloseBtn" aria-label="Close Chat" title="إغلاق الشات">✕</button>
          </div>
        </div>

        <div class="zc-messages" id="zcMessages">
          <!-- Initial Welcome -->
          <div class="zc-msg zc-msg-bot">
            <div class="zc-bubble" id="zcWelcomeText">
              Welcome to <strong>Maison ZEMA</strong>. I am your personal styling concierge. How may I assist your style journey today?
            </div>
            <div class="zc-chips" id="zcChips">
              <button type="button" class="zc-chip" data-query="bestsellers">✦ Bestsellers</button>
              <button type="button" class="zc-chip" data-query="shoulder">👜 Shoulder & Handbags</button>
              <button type="button" class="zc-chip" data-query="evening">✨ Outings & Events</button>
              <button type="button" class="zc-chip" data-query="wallets">👛 Wallets & Accessories</button>
              <button type="button" class="zc-chip" data-query="shipping">🚚 Shipping & Delivery</button>
            </div>
          </div>
        </div>

        <div class="zc-input-wrap">
          <input type="text" class="zc-input" id="zcInput" placeholder="Ask about styling, bags, sizes..." aria-label="Message to Concierge">
          <button type="button" class="zc-send-btn" id="zcSendBtn" aria-label="Send message">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 12h14M12 5l7 7-7 7"/>
            </svg>
          </button>
        </div>

        <div class="zc-wa-bar">
          <a href="https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent('Hello ZEMA Maison, I would like to inquire about...')}" target="_blank" rel="noopener">
            💬 <span id="zcWaText">Prefer WhatsApp? Chat with our team</span>
          </a>
        </div>
      </div>
    `;

    document.body.appendChild(wrap);
    setupEvents();
    updateLanguage();
  }

  function setupEvents() {
    const btn = document.getElementById('zcToggleBtn');
    const win = document.getElementById('zcWindow');
    const closeBtn = document.getElementById('zcCloseBtn');
    const input = document.getElementById('zcInput');
    const sendBtn = document.getElementById('zcSendBtn');
    const msgs = document.getElementById('zcMessages');
    const bubble = document.getElementById('zcProactiveBubble');
    const bubbleClose = document.getElementById('zcProactiveClose');

    function hideProactive() {
      if (bubble) bubble.classList.remove('is-visible');
    }

    function toggleChat(open) {
      const willOpen = open !== undefined ? open : !win.classList.contains('is-open');
      win.classList.toggle('is-open', willOpen);
      if (willOpen) {
        hideProactive();
        const badge = document.getElementById('zcBadgeUnread');
        if (badge) badge.style.display = 'none';
        input.focus();
        msgs.scrollTop = msgs.scrollHeight;
      }
    }

    const minBtn = document.getElementById('zcMinBtn');

    btn.addEventListener('click', () => toggleChat());
    closeBtn.addEventListener('click', () => toggleChat(false));
    if (minBtn) minBtn.addEventListener('click', () => toggleChat(false));

    if (bubbleClose) {
      bubbleClose.addEventListener('click', (e) => {
        e.stopPropagation();
        hideProactive();
        try { sessionStorage.setItem('zema_chat_dismissed', '1'); } catch {}
      });
    }

    if (bubble) {
      bubble.addEventListener('click', () => {
        toggleChat(true);
      });
    }

    function isExcludedPage() {
      const hash = (location.hash || '').toLowerCase();
      return hash.startsWith('#checkout') || 
             hash.startsWith('#order') || 
             document.body.getAttribute('data-view') === 'checkout' ||
             document.body.getAttribute('data-view') === 'order' ||
             document.body.classList.contains('view-checkout') || 
             document.body.classList.contains('view-order') ||
             !!document.getElementById('checkoutForm') ||
             !!document.querySelector('.zm-receipt-section');
    }

    function syncVisibility() {
      const wrap = document.getElementById('zemaConciergeWidget');
      if (!wrap) return;
      if (isExcludedPage()) {
        wrap.style.display = 'none';
        hideProactive();
        win.classList.remove('is-open');
      } else {
        wrap.style.display = '';
      }
    }

    window.addEventListener('hashchange', syncVisibility);
    window.addEventListener('popstate', syncVisibility);
    syncVisibility();

    // Trigger proactive welcome bubble quickly after 2 seconds if chat hasn't been opened and not on checkout/receipt
    setTimeout(() => {
      if (isExcludedPage()) return;
      if (!win.classList.contains('is-open')) {
        if (bubble) bubble.classList.add('is-visible');
      }
    }, 2000);

    function appendUserMessage(text) {
      const msg = document.createElement('div');
      msg.className = 'zc-msg zc-msg-user';
      msg.innerHTML = `<div class="zc-bubble">${escapeHtml(text)}</div>`;
      msgs.appendChild(msg);
      msgs.scrollTop = msgs.scrollHeight;
    }

    function appendBotResponse(res) {
      const msg = document.createElement('div');
      msg.className = 'zc-msg zc-msg-bot';

      let cardHtml = '';
      if (res.product) {
        const p = getProductData(res.product);
        if (p) {
          const img = p.variants?.[0]?.image || p.image;
          const isAr = getLang() === 'ar';
          const name = isAr && p.name_ar ? p.name_ar : p.name;
          cardHtml = `
            <div class="zc-product-rec">
              <img src="media/${img}" alt="${escapeHtml(name)}" loading="lazy" decoding="async">
              <div class="zc-rec-info">
                <p class="zc-rec-name">${escapeHtml(name)}</p>
                <p class="zc-rec-price">${p.price} EGP</p>
                <a href="#product/${p.id}" class="zc-rec-btn" onclick="document.getElementById('zcWindow').classList.remove('is-open')">
                  ${isAr ? 'عرض التفاصيل ←' : 'View Piece →'}
                </a>
              </div>
            </div>
          `;
        }
      }

      msg.innerHTML = `<div class="zc-bubble">${res.text}</div>${cardHtml}`;
      msgs.appendChild(msg);
      msgs.scrollTop = msgs.scrollHeight;
    }

    function handleSend() {
      const val = input.value.trim();
      if (!val) return;
      appendUserMessage(val);
      input.value = '';

      // Simulate thoughtful concierge typing delay
      setTimeout(() => {
        const resp = findResponse(val);
        appendBotResponse(resp);
      }, 450);
    }

    sendBtn.addEventListener('click', handleSend);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') handleSend();
    });

    // Chip triggers
    msgs.addEventListener('click', (e) => {
      const chip = e.target.closest('.zc-chip');
      if (!chip) return;
      const q = chip.getAttribute('data-query');
      let text = chip.textContent;
      appendUserMessage(text);
      setTimeout(() => {
        const resp = findResponse(q);
        appendBotResponse(resp);
      }, 400);
    });
  }

  function escapeHtml(str) {
    return str.replace(/[&<>'"]/g, tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag));
  }

  function updateLanguage() {
    const isAr = getLang() === 'ar';
    const label = document.querySelector('.zc-btn-label');
    const headerTitle = document.getElementById('zcHeaderTitle');
    const welcome = document.getElementById('zcWelcomeText');
    const input = document.getElementById('zcInput');
    const status = document.getElementById('zcStatusText');
    const wa = document.getElementById('zcWaText');
    const chips = document.getElementById('zcChips');

    const pTag = document.getElementById('zcProactiveTag');
    const pMsg = document.getElementById('zcProactiveMsg');
    if (pTag) pTag.textContent = isAr ? '✦ دار زيما · مساعدة فورية' : '✦ Maison ZEMA · Live Stylist';
    if (pMsg) pMsg.textContent = isAr
      ? 'تحتاجين مساعدة في تنسيق إطلالتكِ أو اختيار الشنطة المناسبة؟ نحن هنا لمساعدتكِ ✦'
      : 'Need styling advice or bag recommendations? We are here to help ✦';

    if (label) label.textContent = isAr ? 'تواصل معنا' : 'Chat with Us';
    if (headerTitle) headerTitle.textContent = isAr ? 'خدمة عملاء زيما' : 'ZEMA Customer Care';
    if (status) status.textContent = isAr ? 'متصل الآن · الرد فوري' : 'Online · Instant Reply';
    if (input) input.placeholder = isAr ? 'اسألي عن الخامات، المقاسات، والتنسيق...' : 'Ask about styling, bags, sizes...';
    if (wa) wa.textContent = isAr ? 'تفضّلين واتساب؟ تحدثي مع فريق زيما' : 'Prefer WhatsApp? Chat with our team';

    if (welcome && !welcome.dataset.customized) {
      welcome.innerHTML = isAr
        ? 'أهلاً بكِ في <strong>دار زيما</strong>. أنا المساعد الفوري لخدمة العملاء وتنسيق الإطلالات. كيف يمكنني مساعدتكِ اليوم؟'
        : 'Welcome to <strong>Maison ZEMA</strong>. I am your instant assistant for customer care & styling. How may we assist you today?';
    }

    if (chips) {
      chips.innerHTML = isAr ? `
        <button type="button" class="zc-chip" data-query="bestsellers">✦ الأكثر طلباً</button>
        <button type="button" class="zc-chip" data-query="shoulder">👜 حقائب الكتف واليد</button>
        <button type="button" class="zc-chip" data-query="evening">✨ للمناسبات والخروج</button>
        <button type="button" class="zc-chip" data-query="wallets">👛 المحافظ والإكسسوارات</button>
        <button type="button" class="zc-chip" data-query="shipping">🚚 الشحن والدفع</button>
      ` : `
        <button type="button" class="zc-chip" data-query="bestsellers">✦ Bestsellers</button>
        <button type="button" class="zc-chip" data-query="shoulder">👜 Shoulder & Handbags</button>
        <button type="button" class="zc-chip" data-query="evening">✨ Outings & Events</button>
        <button type="button" class="zc-chip" data-query="wallets">👛 Wallets & Accessories</button>
        <button type="button" class="zc-chip" data-query="shipping">🚚 Shipping & Delivery</button>
      `;
    }
  }

  // Hook into language change events if any
  const origSetLang = window.setLanguage;
  if (typeof origSetLang === 'function') {
    window.setLanguage = function (...args) {
      origSetLang.apply(this, args);
      setTimeout(updateLanguage, 100);
    };
  }

  document.querySelectorAll('[data-language]').forEach(btn => {
    btn.addEventListener('click', () => {
      setTimeout(updateLanguage, 120);
    });
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderWidget);
  } else {
    renderWidget();
  }
})();
