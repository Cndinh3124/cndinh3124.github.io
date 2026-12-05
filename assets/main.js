(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) root.classList.add('no-motion');
  var lang = 'vi';
  try { lang = localStorage.getItem('lang') || 'vi'; } catch (e) {}

  /* ---------- i18n ---------- */
  var i18n = [].slice.call(document.querySelectorAll('[data-vi]'));
  var langBtns = [].slice.call(document.querySelectorAll('.langsw button'));

  function applyLang() {
    root.lang = lang;
    i18n.forEach(function (el) {
      var v = el.dataset[lang] || el.dataset.vi;
      if (el.hasAttribute('data-html')) el.innerHTML = v; else el.textContent = v;
    });
    langBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.l === lang)); });
    splitStatement();
    document.querySelectorAll('.count').forEach(function (el) { el.textContent = fmt(el, +el.dataset.to); });
    onScroll();
  }

  langBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      lang = b.dataset.l;
      try { localStorage.setItem('lang', lang); } catch (e) {}
      applyLang();
    });
  });

  /* ---------- chips from " · " lists ---------- */
  function makeChips(p) {
    var parts = p.textContent.split(' · ');
    p.textContent = '';
    parts.forEach(function (t) {
      var c = document.createElement('span'); c.className = 'chip'; c.textContent = t.trim(); p.appendChild(c);
    });
  }
  [].slice.call(document.querySelectorAll('[data-chips]')).forEach(makeChips);
  [].slice.call(document.querySelectorAll('[data-lines]')).forEach(function (p) {
    var parts = p.textContent.split(' · '); p.textContent = '';
    parts.forEach(function (t) { var d = document.createElement('span'); d.textContent = t.trim(); p.appendChild(d); });
  });

  /* ---------- marquee ---------- */
  var mq = document.getElementById('marquee');
  if (mq) {
    var items = mq.dataset.items.split(' · ');
    for (var k = 0; k < 2; k++) items.forEach(function (t) {
      var c = document.createElement('span'); c.className = 'chip'; c.textContent = t; mq.appendChild(c);
    });
  }

  /* ---------- stagger siblings ---------- */
  [].slice.call(document.querySelectorAll('.stats, .principles, .pipe-steps, .skills, .roles, .life')).forEach(function (g) {
    [].slice.call(g.children).forEach(function (c, i) { c.style.setProperty('--d', i % 3); });
  });

  /* ---------- copy email ---------- */
  var copyBtn = document.getElementById('copy'), toast = document.getElementById('toast'), tt;
  function say(m) { toast.textContent = m; toast.classList.add('show'); clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove('show'); }, 2200); }
  if (copyBtn) copyBtn.addEventListener('click', function () {
    var msg = lang === 'vi' ? 'Đã sao chép email' : 'Email copied';
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(copyBtn.dataset.email).then(function () { say(msg); }, function () { say(copyBtn.dataset.email); });
    else say(copyBtn.dataset.email);
  });

  /* ---------- numbers ---------- */
  function fmt(el, v) {
    var dec = +(el.dataset.dec || 0);
    return v.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  }
  function countUp(el) {
    if (reduce) return;
    var to = +el.dataset.to, start = null, dur = 1400;
    function step(t) {
      if (!start) start = t;
      var p = Math.min((t - start) / dur, 1);
      el.textContent = fmt(el, to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---------- reveal ---------- */
  // hero items animate in on load, no observer needed
  var ups = [].slice.call(document.querySelectorAll('.up'));
  requestAnimationFrame(function () { setTimeout(function () { ups.forEach(function (el) { el.classList.add('in'); }); }, 60); });
  var reveals = [].slice.call(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        e.target.querySelectorAll('.count').forEach(countUp);
        if (e.target.classList.contains('count')) countUp(e.target);
        io.unobserve(e.target);
      });
    }, { threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- statement words ---------- */
  var statement = document.getElementById('statement');
  var words = [];
  function splitStatement() {
    var text = statement.textContent.trim();
    statement.innerHTML = '';
    words = text.split(/\s+/).map(function (w, i, arr) {
      var s = document.createElement('span');
      s.className = 'wd';
      s.textContent = w;
      statement.appendChild(s);
      if (i < arr.length - 1) statement.appendChild(document.createTextNode(' '));
      return s;
    });
  }

  /* ---------- hero terminal ---------- */
  var term = document.querySelector('.term-body');
  if (term && !reduce) {
    var lns = [].slice.call(term.querySelectorAll('.ln'));
    var caret = term.querySelector('.caret');
    var full = lns.map(function (l) { return l.textContent; });
    var alive = true;
    var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
    var run = async function () {
      while (alive) {
        [].slice.call(term.childNodes).forEach(function (n) { if (n.nodeType === 3) term.removeChild(n); });
        lns.forEach(function (l) { l.textContent = ''; l.hidden = true; });
        caret.hidden = false;
        await wait(900);
        for (var i = 0; i < lns.length && alive; i++) {
          var l = lns[i];
          l.hidden = false;
          term.insertBefore(caret, l.nextSibling);
          if (l.classList.contains('cmd')) {
            for (var c = 1; c <= full[i].length; c++) { l.textContent = full[i].slice(0, c); await wait(45 + Math.random() * 40); }
            await wait(350);
          } else {
            l.textContent = full[i];
            await wait(110);
          }
          if (i < lns.length - 1) term.insertBefore(document.createTextNode('\n'), caret);
        }
        await wait(6000);
      }
    };
    // pause when the hero is off screen
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { alive = e[0].isIntersecting; if (alive && !running_t) { running_t = true; run().then(function () { running_t = false; }); } }).observe(term);
    } else { run(); }
  }
  var running_t = false;

  /* ---------- optional images ---------- */
  document.querySelectorAll('[data-img]').forEach(function (el) {
    var img = new Image();
    img.onload = function () { el.style.backgroundImage = 'url("' + el.dataset.img + '")'; el.classList.add('has-img'); };
    img.onerror = function () { if (el.classList.contains('shot')) el.remove(); };
    img.src = el.dataset.img;
  });

  /* ---------- network canvas (hero) ---------- */
  var hero = document.getElementById('top');
  var canvas = document.getElementById('net');
  var ctx = canvas.getContext('2d');
  var nodes = [], packets = [], W = 0, H = 0, dpr = 1, running = false, mouse = { x: -9999, y: -9999 };
  var LINK = 150, BRASS = '201,161,91', SILVER = '154,158,164';

  function sizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = hero.clientWidth; H = hero.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = Math.min(70, Math.round(W * H / 17000));
    nodes = [];
    for (var i = 0; i < n; i++) {
      nodes.push({
        x: Math.random() * W, y: Math.random() * H,
        vx: (Math.random() - .5) * .22, vy: (Math.random() - .5) * .22,
        r: Math.random() < .12 ? 2.6 : 1.4
      });
    }
    packets = [];
    if (!running) draw();
  }

  function dist(a, b) { var dx = a.x - b.x, dy = a.y - b.y; return Math.sqrt(dx * dx + dy * dy); }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    var i, j, a, b, d;
    for (i = 0; i < nodes.length; i++) {
      a = nodes[i];
      if (running) {
        a.x += a.vx; a.y += a.vy;
        if (a.x < 0 || a.x > W) a.vx *= -1;
        if (a.y < 0 || a.y > H) a.vy *= -1;
      }
      for (j = i + 1; j < nodes.length; j++) {
        b = nodes[j]; d = dist(a, b);
        if (d < LINK) {
          ctx.strokeStyle = 'rgba(' + SILVER + ',' + (0.16 * (1 - d / LINK)).toFixed(3) + ')';
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      d = dist(a, mouse);
      if (d < 180) {
        ctx.strokeStyle = 'rgba(' + BRASS + ',' + (0.45 * (1 - d / 180)).toFixed(3) + ')';
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
    }
    for (i = 0; i < nodes.length; i++) {
      a = nodes[i];
      var near = dist(a, mouse) < 180;
      ctx.fillStyle = near || a.r > 2 ? 'rgba(' + BRASS + ',.9)' : 'rgba(' + SILVER + ',.55)';
      ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2); ctx.fill();
    }

    // packets travelling along links
    if (running && packets.length < 5 && Math.random() < .04) {
      a = nodes[(Math.random() * nodes.length) | 0];
      var best = null, bd = LINK;
      for (j = 0; j < nodes.length; j++) {
        b = nodes[j]; d = dist(a, b);
        if (b !== a && d < bd && Math.random() < .5) { best = b; bd = d; }
      }
      if (best) packets.push({ a: a, b: best, t: 0 });
    }
    for (i = packets.length - 1; i >= 0; i--) {
      var p = packets[i];
      p.t += .012;
      if (p.t >= 1 || dist(p.a, p.b) > LINK * 1.2) { packets.splice(i, 1); continue; }
      var x = p.a.x + (p.b.x - p.a.x) * p.t, y = p.a.y + (p.b.y - p.a.y) * p.t;
      ctx.fillStyle = 'rgba(' + BRASS + ',1)';
      ctx.beginPath(); ctx.arc(x, y, 2, 0, Math.PI * 2); ctx.fill();
    }

    if (running) requestAnimationFrame(draw);
  }

  sizeCanvas();
  if (!reduce) {
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) {
        var vis = e[0].isIntersecting;
        if (vis && !running) { running = true; draw(); }
        else if (!vis) running = false;
      }).observe(hero);
    } else { running = true; draw(); }

    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    });
    hero.addEventListener('pointerleave', function () {
      mouse.x = mouse.y = -9999;
    });
  }

  /* ---------- scroll: nav, progress, active link, statement ---------- */
  var nav = document.getElementById('nav');
  var bar = document.getElementById('progress');
  var navLinks = [].slice.call(document.querySelectorAll('.nav nav a'));
  var sections = navLinks.map(function (a) { return document.querySelector(a.getAttribute('href')); });
  var ticking = false;
  function clamp(v) { return Math.max(0, Math.min(1, v)); }

  function onScroll() {
    ticking = false;
    var vh = window.innerHeight, y = window.scrollY;
    nav.classList.toggle('scrolled', y > 10);
    var max = document.documentElement.scrollHeight - vh;
    bar.style.transform = 'scaleX(' + (max > 0 ? y / max : 0).toFixed(4) + ')';

    var current = -1;
    sections.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < vh * 0.4) current = i; });
    navLinks.forEach(function (a, i) { a.classList.toggle('active', i === current); });

    if (reduce) return;
    var s = statement.getBoundingClientRect();
    var sp = clamp((vh * 0.85 - s.top) / (s.height + vh * 0.35));
    var lit = Math.round(sp * words.length);
    for (var i = 0; i < words.length; i++) words[i].classList.toggle('lit', i < lit);
  }

  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  var rt;
  window.addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(function () { sizeCanvas(); onScroll(); }, 150);
  });


  /* ---------- page transitions ---------- */
  (function () {
    if (reduce) return;
    var BG = '#0e1012', busy = false;
    var fx = document.createElement('div');
    fx.setAttribute('aria-hidden', 'true');
    fx.style.cssText = 'position:fixed;inset:0;z-index:90;pointer-events:none;overflow:hidden;';
    var label = document.createElement('span');
    label.style.cssText = 'position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:5;font:500 13px "JetBrains Mono",monospace;color:#9da1a8;opacity:0;';
    document.body.appendChild(fx);

    function box(css) { var d = document.createElement('div'); d.style.cssText = 'position:absolute;background:' + BG + ';' + css; fx.appendChild(d); return d; }
    function A(el, kf, o) { return el.animate(kf, Object.assign({ fill: 'forwards', easing: 'cubic-bezier(.7,0,.2,1)' }, o)).finished; }
    function all(list) { return Promise.all(list); }

    var effects = {
      slideUp: function () {
        var d = box('inset:0;border-top:2px solid #c9a15b;');
        return { cover: function () { return A(d, [{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 440 }); },
                 leave: function () { return A(d, [{ transform: 'none' }, { transform: 'translateY(-100%)' }], { duration: 520 }); } };
      },
      slideRight: function () {
        var d = box('inset:0;border-right:2px solid #c9a15b;');
        return { cover: function () { return A(d, [{ transform: 'translateX(-100%)' }, { transform: 'none' }], { duration: 440 }); },
                 leave: function () { return A(d, [{ transform: 'none' }, { transform: 'translateX(100%)' }], { duration: 520 }); } };
      },
      diagonal: function () {
        var d = box('top:0;bottom:0;left:-20%;width:140%;transform-origin:50% 50%;border-left:2px solid #c9a15b;');
        return { cover: function () { return A(d, [{ transform: 'translateX(-110%) skewX(-18deg)' }, { transform: 'translateX(0) skewX(-18deg)' }], { duration: 520 }); },
                 leave: function () { return A(d, [{ transform: 'translateX(0) skewX(-18deg)' }, { transform: 'translateX(110%) skewX(-18deg)' }], { duration: 560 }); } };
      },
      iris: function (x, y) {
        var d = box('inset:0;');
        var big = 'circle(150vmax at ' + x + 'px ' + y + 'px)';
        var cx = innerWidth / 2 + 'px ' + innerHeight / 2 + 'px';
        return { cover: function () { return A(d, [{ clipPath: 'circle(0px at ' + x + 'px ' + y + 'px)' }, { clipPath: big }], { duration: 560 }); },
                 leave: function () { return A(d, [{ clipPath: 'circle(150vmax at ' + cx + ')' }, { clipPath: 'circle(0px at ' + cx + ')' }], { duration: 600 }); } };
      },
      blinds: function () {
        var n = 10, list = [];
        for (var i = 0; i < n; i++) list.push(box('top:0;bottom:0;left:' + i * 10 + '%;width:10.3%;transform-origin:50% 0;border-left:1px solid #2a2f36;'));
        return { cover: function () { return all(list.map(function (d, i) { d.style.transformOrigin = '50% 0'; return A(d, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], { duration: 380, delay: i * 35 }); })); },
                 leave: function () { return all(list.map(function (d, i) { d.style.transformOrigin = '50% 100%'; return A(d, [{ transform: 'scaleY(1)' }, { transform: 'scaleY(0)' }], { duration: 380, delay: i * 35 }); })); } };
      },
      tiles: function () {
        var cols = 12, rows = Math.max(6, Math.ceil(cols * innerHeight / innerWidth)), list = [];
        for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++)
          list.push(box('left:' + c * 100 / cols + '%;top:' + r * 100 / rows + '%;width:' + (100 / cols + .2) + '%;height:' + (100 / rows + .3) + '%;'));
        var delays = list.map(function () { return Math.random() * 380; });
        return { cover: function () { return all(list.map(function (d, i) { return A(d, [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'none' }], { duration: 220, delay: delays[i], easing: 'ease-out' }); })); },
                 leave: function () { return all(list.map(function (d, i) { return A(d, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.4)' }], { duration: 220, delay: Math.random() * 380, easing: 'ease-in' }); })); } };
      },
      bars: function () {
        var n = 9, list = [];
        for (var i = 0; i < n; i++) list.push(box('left:0;right:0;top:' + i * 100 / n + '%;height:' + (100 / n + .3) + '%;border-bottom:1px solid #2a2f36;'));
        return { cover: function () { return all(list.map(function (d, i) { return A(d, [{ transform: 'translateX(' + (i % 2 ? 100 : -100) + '%)' }, { transform: 'none' }], { duration: 420, delay: i * 40 }); })); },
                 leave: function () { return all(list.map(function (d, i) { return A(d, [{ transform: 'none' }, { transform: 'translateX(' + (i % 2 ? -100 : 100) + '%)' }], { duration: 420, delay: i * 40 }); })); } };
      }
    };
    // one effect per destination
    var plan = { top: 'slideUp', about: 'iris', pipeline: 'slideRight', projects: 'blinds', skills: 'tiles', journey: 'diagonal', life: 'bars', contact: 'iris' };

    function go(target, name, x, y) {
      if (busy || !fx.animate) { if (target) target.scrollIntoView(); return; }
      busy = true;
      fx.innerHTML = '';
      var e = effects[plan[name] || 'slideUp'](x, y);
      label.textContent = '~/' + name;
      fx.appendChild(label);
      fx.style.pointerEvents = 'all';
      e.cover().then(function () {
        var top = target.id === 'top' ? 0 : naturalTop(target) - 80;
        window.scrollTo({ top: top, behavior: 'instant' });
        history.replaceState(null, '', '#' + target.id);
        label.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, fill: 'forwards' });
        return new Promise(function (r) { setTimeout(r, 280); });
      }).then(function () {
        label.style.opacity = 0; label.getAnimations().forEach(function (a) { a.cancel(); });
        return e.leave();
      }).then(function () { fx.innerHTML = ''; fx.style.pointerEvents = 'none'; busy = false; });
    }
    document.addEventListener('click', function (ev) {
      var a = ev.target.closest && ev.target.closest('a[href^="#"]');
      if (!a || ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
      var id = a.getAttribute('href').slice(1), t = id && document.getElementById(id);
      if (!t) return;
      ev.preventDefault();
      go(t, id, ev.clientX || innerWidth / 2, ev.clientY || innerHeight / 2);
    });

    // intro: once per session
    var seen = false;
    try { seen = sessionStorage.getItem('intro') === '1'; } catch (e) {}
    if (!seen) {
      var intro = document.createElement('div');
      intro.className = 'intro'; intro.setAttribute('aria-hidden', 'true');
      intro.innerHTML = '<div class="intro-box"><div><b>cong-dinh</b>@portfolio</div><div>$ init --env production</div><div><span class="ok">ok</span> network · cloud · ci/cd</div><div class="intro-bar"><i></i></div></div>';
      document.body.appendChild(intro);
      document.body.style.overflow = 'hidden';
      setTimeout(function () {
        intro.classList.add('done');
        document.body.style.overflow = '';
        try { sessionStorage.setItem('intro', '1'); } catch (e) {}
        setTimeout(function () { intro.remove(); }, 900);
      }, 1300);
    }
  })();


  /* ---------- section enter ---------- */
  var secs = [].slice.call(document.querySelectorAll('main > section'));
  if ('IntersectionObserver' in window && !reduce) {
    var sio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('sec-in'); sio.unobserve(e.target); } });
    }, { threshold: 0.08, rootMargin: '0px 0px -12% 0px' });
    secs.forEach(function (x) { sio.observe(x); });
  } else { secs.forEach(function (x) { x.classList.add('sec-in'); }); }


  /* ---------- tech effects ---------- */
  (function () {
    if (reduce) return;
    // grid lights up under the cursor
    var h = document.getElementById('top');
    h.addEventListener('pointermove', function (e) {
      var r = h.getBoundingClientRect();
      h.style.setProperty('--gx', (e.clientX - r.left) + 'px');
      h.style.setProperty('--gy', (e.clientY - r.top) + 'px');
    });
    // decode effect on section labels
    var G = '01<>/{}[]#$%=+*';
    function decode(el) {
      var final = el.dataset[lang] || el.dataset.vi || el.textContent, n = final.length, f = 0;
      var t = setInterval(function () {
        f++;
        var out = '';
        for (var i = 0; i < n; i++) out += (i < f * 0.9 || final[i] === ' ') ? final[i] : G[(Math.random() * G.length) | 0];
        el.textContent = out;
        if (f * 0.9 >= n) { clearInterval(t); el.textContent = final; }
      }, 32);
    }
    var lio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { decode(e.target); lio.unobserve(e.target); } });
    }, { threshold: 1 });
    [].slice.call(document.querySelectorAll('.sec-head .label, .contact .label')).forEach(function (l) { lio.observe(l); });
  })();


  function naturalTop(el) { return el.getBoundingClientRect().top + window.scrollY; }

  document.getElementById('year').textContent = new Date().getFullYear();
  applyLang();
})();
