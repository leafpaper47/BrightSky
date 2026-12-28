/* Bright Sky 官网 · 交互脚本（无依赖） */
(function () {
  'use strict';

  // 移动端菜单
  var toggle = document.querySelector('.nav-toggle');
  var links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // 进入视口时渐显，提升长页面浏览节奏
  var reveal = document.querySelectorAll('.section, .doc-body > h2, .doc-body > h3, .doc-body > table, .doc-body > ul, .doc-body > ol, .card, .step, .panel, .faq details');
  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: .08 });
    Array.prototype.forEach.call(reveal, function (el, i) {
      el.classList.add('js-reveal');
      el.style.transitionDelay = Math.min(i % 6, 5) * 45 + 'ms';
      observer.observe(el);
    });
  } else {
    Array.prototype.forEach.call(reveal, function (el) { el.classList.add('is-visible'); });
  }

  // 一键复制（服务器地址等，页面上可以有多个）
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-copy]'), function (btn) {
    var label = btn.textContent;
    function done(ok) {
      btn.textContent = ok ? '已复制 ✓' : '复制失败';
      setTimeout(function () { btn.textContent = label; }, 1800);
    }
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy');
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(text)); });
        return;
      }
      done(fallbackCopy(text));
    });
  });
})();
