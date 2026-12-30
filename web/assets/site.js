/* Bright Sky 官网 · Apple HIG 约束版交互；无依赖 */
(function () {
  'use strict';

  // 移动端导航
  var toggle = document.querySelector('.nav-toggle');
  var links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    links.addEventListener('click', function (event) {
      if (event.target.closest('a')) {
        links.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // 复制服务器地址
  function fallbackCopy(text) {
    var area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (error) { ok = false; }
    document.body.removeChild(area);
    return ok;
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-copy]'), function (button) {
    var label = button.querySelector('.copy-label') || button;
    var original = label.textContent;
    var timer = null;

    function finish(ok) {
      label.textContent = ok ? '已复制 ✓' : '复制失败，请手动复制';
      button.classList.remove('is-copied');
      void button.offsetWidth;
      button.classList.add('is-copied');
      clearTimeout(timer);
      timer = setTimeout(function () {
        label.textContent = original;
        button.classList.remove('is-copied');
      }, 1800);
    }

    button.addEventListener('click', function () {
      var text = button.getAttribute('data-copy');
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () { finish(true); }, function () { finish(fallbackCopy(text)); });
        return;
      }
      finish(fallbackCopy(text));
    });
  });
})();
