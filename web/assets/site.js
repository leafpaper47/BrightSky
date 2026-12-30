/* Bright Sky 官网交互
   Ported Lucian UX/UI Prompt components (MIT License, (c) 2026 Seokwoooo):
   #008 Copy button that turns into a check — https://lucianlabs.dev/uxui-prompt/#008
   #039 Sliding pill tabs — https://lucianlabs.dev/uxui-prompt/#039
   #044 FAQ accordion — https://lucianlabs.dev/uxui-prompt/#044
*/
(function () {
  'use strict';

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 移动端导航
  var toggle = document.querySelector('.nav-toggle');
  var navLinks = document.querySelector('.nav-links');
  if (toggle && navLinks) {
    toggle.addEventListener('click', function () {
      var open = navLinks.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    navLinks.addEventListener('click', function (event) {
      if (event.target.closest('a')) {
        navLinks.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  function writeClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }

  function legacyCopy(text) {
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

  // 滚动揭示：只对内容块做一次渐显，40ms 错峰；减少动态时直接可见
  var revealSelectors = '.section-head, .u039, .world-features .feature, .steps .step, .ledger, .rank-card, .docs-grid .doc-link, .faq-wrap, .cta';
  var revealNodes = document.querySelectorAll(revealSelectors);
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -32px 0px' });
    Array.prototype.forEach.call(revealNodes, function (node, index) {
      node.classList.add('reveal');
      node.style.transitionDelay = Math.min(index % 4, 3) * 40 + 'ms';
      revealObserver.observe(node);
    });
  } else {
    Array.prototype.forEach.call(revealNodes, function (node) { node.classList.add('is-visible'); });
  }

  // #008 Copy button that turns into a check
  Array.prototype.forEach.call(document.querySelectorAll('.u008'), function (root) {
    var button = root.querySelector('.u008-btn');
    var tip = root.querySelector('.u008-tip');
    if (!button) return;
    var timer = null;
    button.addEventListener('click', function () {
      var text = button.getAttribute('data-copy') || (root.querySelector('.u008-cmd') || {}).textContent || '';
      writeClipboard(text).then(function (ok) {
        root.classList.remove('is-copied');
        void root.offsetWidth;
        root.classList.add('is-copied');
        if (tip) tip.textContent = ok ? '已复制' : '复制失败';
        clearTimeout(timer);
        timer = setTimeout(function () {
          if (root.isConnected) {
            root.classList.remove('is-copied');
            if (tip) tip.textContent = '';
          }
        }, 1800);
      });
    });
  });

  // #039 Sliding pill tabs — 四个世界
  var ICONS = {
    castle: '<path d="M10 5V3" /><path d="M14 5V3" /><path d="M15 21v-3a3 3 0 0 0-6 0v3" /><path d="M18 3v8" /><path d="M18 5H6" /><path d="M22 11H2" /><path d="M22 9v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9" /><path d="M6 3v8" />',
    house: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" /><path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />',
    mountain: '<path d="M9.895 2.553a1 1 0 0 0-1.777-.021l-.061.135-6 17A1 1 0 0 0 3 21h18a1 1 0 0 0 .942-1.336l-5-14a1 1 0 0 0-1.717-.296l-1.208 1.993a1 1 0 0 1-1.752-.067z" />',
    tent: '<path d="M3.5 21 14 3" /><path d="M20.5 21 10 3" /><path d="M15.5 21 12 15l-3.5 6" /><path d="M2 21h20" />',
    'chevron-right': '<path d="m9 18 6-6-6-6" />'
  };
  function icon(name) {
    return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[name] + '</svg>';
  }

  var WORLDS = [
    { name: '主城', icon: 'castle', desc: '所有功能的枢纽，也是大家的公共客厅。', items: ['银行、签到与每日回收', '权限晋升、称号与家具商城', '程序化地牢入口'] },
    { name: '家园', icon: 'house', desc: '长期生存的世界，你的家在这里。', items: ['领地保护与方块日志', '生活技能、每日任务、钓鱼', '超市经营与农牧烹饪'] },
    { name: '资源世界', icon: 'mountain', desc: '主世界、地狱、末地三界，随便挖随便探索。', items: ['随机传送，落地即冒险', '五档遗迹怪物，逐人掉落', '劫掠者临时哨点'] },
    { name: '活动世界', icon: 'tent', desc: '不定期开放的小游戏与活动场地。', items: ['狼人杀', '近距离语音', '节日主题活动'] }
  ];

  Array.prototype.forEach.call(document.querySelectorAll('.u039'), function (root) {
    var tabs = Array.prototype.slice.call(root.querySelectorAll('.u039-tab'));
    var pill = root.querySelector('.u039-pill');
    var panel = root.querySelector('.u039-panel');
    if (!tabs.length || !pill || !panel) return;
    var cur = 0;
    var list = null;
    var uid = 'u039-' + Math.random().toString(36).slice(2, 7);
    panel.id = uid;
    tabs.forEach(function (tab) { tab.setAttribute('aria-controls', uid); });

    function movePill(animate) {
      var tab = tabs[cur];
      if (!animate) pill.style.transition = 'none';
      pill.style.setProperty('--x', tab.offsetLeft + 'px');
      pill.style.setProperty('--w', tab.offsetWidth + 'px');
      if (!animate) {
        void pill.offsetWidth;
        pill.style.transition = '';
      }
    }

    function make(i) {
      var world = WORLDS[i];
      var ul = document.createElement('ul');
      ul.className = 'u039-list';
      var rows = ['<li class="u039-row"><span class="u039-art" aria-hidden="true">' + icon(world.icon) + '</span><span><b>' + world.name + '</b><small>' + world.desc + '</small></span></li>'];
      world.items.forEach(function (item) {
        rows.push('<li class="u039-row"><span class="u039-art" aria-hidden="true">' + icon('chevron-right') + '</span><span><b>' + item + '</b><small>' + world.name + '</small></span></li>');
      });
      ul.innerHTML = rows.join('');
      return ul;
    }

    function select(i, focus) {
      if (i === cur && list) return;
      var dir = i > cur || cur === 0 ? 1 : -1;
      cur = i;
      tabs.forEach(function (tab, k) {
        tab.setAttribute('aria-selected', String(k === i));
        tab.tabIndex = k === i ? 0 : -1;
      });
      if (focus) tabs[i].focus();
      movePill(true);
      var next = make(i);
      var old = list;
      list = next;
      if (!old || reduceMotion) {
        if (old) old.remove();
        panel.appendChild(next);
        return;
      }
      Array.prototype.forEach.call(next.children, function (row) {
        row.style.transform = 'translateX(' + (dir * 70) + '%)';
        row.style.opacity = '0';
      });
      panel.appendChild(next);
      void next.offsetWidth;
      Array.prototype.forEach.call(next.children, function (row) {
        row.style.transform = '';
        row.style.opacity = '';
      });
      Array.prototype.forEach.call(old.children, function (row) {
        row.style.transform = 'translateX(' + (-dir * 60) + '%)';
        row.style.opacity = '0';
      });
      setTimeout(function () { if (old.isConnected) old.remove(); }, 520);
    }

    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { select(i); });
      tab.addEventListener('keydown', function (event) {
        var next = event.key === 'ArrowRight' ? (i + 1) % tabs.length : event.key === 'ArrowLeft' ? (i - 1 + tabs.length) % tabs.length : event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : -1;
        if (next >= 0) {
          event.preventDefault();
          select(next, true);
        }
      });
    });
    list = make(0);
    panel.appendChild(list);
    tabs.forEach(function (tab, i) { tab.tabIndex = i === 0 ? 0 : -1; });
    movePill(false);
    window.addEventListener('resize', function () { movePill(false); });
  });

  // #044 FAQ accordion
  Array.prototype.forEach.call(document.querySelectorAll('.u044'), function (root) {
    var items = Array.prototype.slice.call(root.querySelectorAll('.u044-it'));
    if (!items.length) return;
    var questions = items.map(function (item) { return item.querySelector('.u044-q'); });
    var uid = 'u044-' + Math.random().toString(36).slice(2, 7);
    items.forEach(function (item, i) {
      var question = questions[i];
      var body = item.querySelector('.u044-body');
      question.id = uid + '-q' + i;
      body.id = uid + '-a' + i;
      question.setAttribute('aria-controls', body.id);
      body.setAttribute('aria-labelledby', question.id);
    });

    function setOpen(item, open) {
      item.classList.toggle('open', open);
      item.querySelector('.u044-q').setAttribute('aria-expanded', String(open));
    }

    items.forEach(function (item, i) {
      setOpen(item, item.classList.contains('open'));
      questions[i].addEventListener('click', function () {
        var willOpen = !item.classList.contains('open');
        items.forEach(function (other) { if (other !== item) setOpen(other, false); });
        setOpen(item, willOpen);
      });
      questions[i].addEventListener('keydown', function (event) {
        var next = event.key === 'ArrowDown' ? i + 1 : event.key === 'ArrowUp' ? i - 1 : event.key === 'Home' ? 0 : event.key === 'End' ? questions.length - 1 : -1;
        if (next >= 0) {
          event.preventDefault();
          questions[(next + questions.length) % questions.length].focus();
        }
      });
    });
  });
})();
