/* Cookie / tracking consent. Does nothing until a Meta Pixel ID is set in store-config.js ("metaPixelId"). */
(function () {
  function pixelId() {
    return window.META_PIXEL_ID || (window.ZEMA_CONFIG && window.ZEMA_CONFIG.metaPixelId) || '';
  }
  window.zemaPixelActive = function () { return !!pixelId(); };
  if (!pixelId()) return;
  // the privacy page may already be on screen (scripts load deferred): redraw so it mentions the pixel
  try { if (typeof state !== 'undefined' && state.currentView === 'privacy' && typeof renderView === 'function') renderView(); } catch (e) {}

  var KEY = 'zema_tracking_consent';
  function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function save(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  var saved = read();
  if (saved === 'yes') { window.zemaStartPixel && window.zemaStartPixel(); return; }
  if (saved === 'no') return;

  function show() {
    var ar = (typeof state !== 'undefined' && state.lang === 'ar') || document.documentElement.lang === 'ar';
    var box = document.createElement('div');
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', ar ? 'ملفات التتبع' : 'Tracking preferences');
    box.dir = ar ? 'rtl' : 'ltr';
    box.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:99999;max-width:520px;margin:0 auto;background:#F6F1E9;color:#2b2420;border:1px solid #d9cfc0;box-shadow:0 8px 30px rgba(0,0,0,.18);padding:16px 18px;font:14px/1.5 Georgia,serif';
    box.innerHTML = '<p style="margin:0 0 12px">' +
      (ar ? 'نستخدم أداة قياس إعلانات (بكسل ميتا) لتحسين تجربتكِ. هل توافقين على التتبع؟ <a href="#privacy" style="color:inherit">سياسة الخصوصية</a>'
          : 'We use an advertising measurement tool (Meta Pixel) to improve our marketing. Do you accept tracking? <a href="#privacy" style="color:inherit">Privacy policy</a>') +
      '</p><div style="display:flex;gap:8px;justify-content:flex-end">' +
      '<button type="button" data-a="no" style="padding:8px 16px;border:1px solid #2b2420;background:transparent;color:#2b2420;cursor:pointer">' + (ar ? 'رفض' : 'Decline') + '</button>' +
      '<button type="button" data-a="yes" style="padding:8px 16px;border:1px solid #2b2420;background:#2b2420;color:#F6F1E9;cursor:pointer">' + (ar ? 'موافقة' : 'Accept') + '</button></div>';
    box.addEventListener('click', function (ev) {
      var a = ev.target && ev.target.getAttribute && ev.target.getAttribute('data-a');
      if (!a) return;
      save(a);
      box.remove();
      if (a === 'yes' && window.zemaStartPixel) window.zemaStartPixel();
    });
    document.body.appendChild(box);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', show); else show();
})();
