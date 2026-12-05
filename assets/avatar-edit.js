/* Avatar editor: open the site with ?edit to show a small panel for changing the avatar.
   The chosen image is stored in this browser only (localStorage). To make it permanent for
   every visitor, use "Tải về" and replace assets/img/avatar.jpg with the downloaded file. */
(function () {
  var KEY = 'portfolio-avatar';
  var OUT = 480;
  var marks = function () { return document.querySelectorAll('img.mark'); };
  var original = marks().length ? marks()[0].getAttribute('src') : 'assets/img/avatar.jpg';
  var apply = function (src) { marks().forEach(function (i) { i.src = src; }); };

  try { var saved = localStorage.getItem(KEY); if (saved) apply(saved); } catch (e) {}

  if (!/[?&]edit(=|&|$)/.test(location.search)) return;

  var css = '#avt-edit{position:fixed;right:18px;bottom:18px;z-index:9999;font:500 13px/1.4 system-ui,sans-serif;color:#ecebe6}' +
    '#avt-edit button{font:inherit;cursor:pointer;color:#ecebe6;background:#1d2024;border:1px solid #3a3e45;border-radius:10px;padding:8px 12px}' +
    '#avt-edit button:hover{border-color:#c9a15b}' +
    '#avt-edit .avt-main{background:#c9a15b;color:#19140a;border-color:#c9a15b;font-weight:600}' +
    '#avt-edit .avt-panel{position:absolute;right:0;bottom:48px;width:260px;padding:14px;display:grid;gap:10px;background:#16181b;border:1px solid #3a3e45;border-radius:14px;box-shadow:0 12px 40px rgba(0,0,0,.5)}' +
    '#avt-edit .avt-panel[hidden]{display:none}' +
    '#avt-edit canvas{width:230px;height:230px;border-radius:50%;justify-self:center;background:#0d0e10;border:1px solid #3a3e45}' +
    '#avt-edit label{display:grid;grid-template-columns:64px 1fr;align-items:center;gap:8px;color:#a8a9a4}' +
    '#avt-edit input[type=range]{width:100%;accent-color:#c9a15b}' +
    '#avt-edit .avt-row{display:flex;flex-wrap:wrap;gap:6px}' +
    '#avt-edit .avt-msg{min-height:18px;color:#c9a15b;font-size:12px}';
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  var box = document.createElement('div');
  box.id = 'avt-edit';
  box.innerHTML =
    '<div class="avt-panel" hidden>' +
      '<canvas width="' + OUT + '" height="' + OUT + '"></canvas>' +
      '<label>Phóng to<input type="range" data-k="z" min="1" max="3.5" step="0.01" value="1"></label>' +
      '<label>Ngang<input type="range" data-k="x" min="0" max="100" step="1" value="50"></label>' +
      '<label>Dọc<input type="range" data-k="y" min="0" max="100" step="1" value="30"></label>' +
      '<div class="avt-row">' +
        '<button type="button" data-a="pick">Chọn ảnh khác</button>' +
        '<button type="button" class="avt-main" data-a="apply">Áp dụng</button>' +
        '<button type="button" data-a="download">Tải về</button>' +
        '<button type="button" data-a="reset">Đặt lại</button>' +
      '</div>' +
      '<div class="avt-msg" role="status"></div>' +
    '</div>' +
    '<button type="button" class="avt-main" data-a="toggle">Đổi ảnh đại diện</button>' +
    '<input type="file" accept="image/*" hidden>';
  document.body.appendChild(box);

  var panel = box.querySelector('.avt-panel');
  var canvas = box.querySelector('canvas');
  var ctx = canvas.getContext('2d');
  var file = box.querySelector('input[type=file]');
  var msg = box.querySelector('.avt-msg');
  var sliders = {};
  box.querySelectorAll('input[type=range]').forEach(function (r) { sliders[r.dataset.k] = r; });
  var img = null;

  function say(t) { msg.textContent = t || ''; }

  function draw() {
    ctx.fillStyle = '#0d0e10';
    ctx.fillRect(0, 0, OUT, OUT);
    if (!img) return;
    var base = Math.max(OUT / img.naturalWidth, OUT / img.naturalHeight);
    var s = base * parseFloat(sliders.z.value);
    var w = img.naturalWidth * s, h = img.naturalHeight * s;
    var ox = -(w - OUT) * (parseFloat(sliders.x.value) / 100);
    var oy = -(h - OUT) * (parseFloat(sliders.y.value) / 100);
    ctx.drawImage(img, ox, oy, w, h);
  }

  function load(src) {
    var im = new Image();
    im.onload = function () { img = im; draw(); };
    im.onerror = function () { say('Không đọc được ảnh này.'); };
    im.src = src;
  }

  function openPanel() {
    panel.hidden = false;
    if (!img) {
      var cur = marks().length ? marks()[0].src : original;
      load(cur);
    }
  }

  Object.keys(sliders).forEach(function (k) { sliders[k].addEventListener('input', draw); });

  file.addEventListener('change', function () {
    var f = file.files && file.files[0];
    if (!f) return;
    var reader = new FileReader();
    reader.onload = function () {
      load(reader.result);
      sliders.z.value = 1; sliders.x.value = 50; sliders.y.value = 30;
      say('Kéo các thanh để chọn vùng cắt, rồi bấm Áp dụng.');
    };
    reader.readAsDataURL(f);
    file.value = '';
  });

  box.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    var a = b.dataset.a;
    if (a === 'toggle') { if (panel.hidden) openPanel(); else panel.hidden = true; }
    else if (a === 'pick') file.click();
    else if (a === 'apply') {
      if (!img) { say('Hãy chọn ảnh trước.'); return; }
      var url = canvas.toDataURL('image/jpeg', 0.9);
      apply(url);
      try { localStorage.setItem(KEY, url); say('Đã áp dụng (chỉ trên trình duyệt này).'); }
      catch (err) { say('Đã áp dụng, nhưng không lưu được vào trình duyệt.'); }
    }
    else if (a === 'download') {
      if (!img) { say('Hãy chọn ảnh trước.'); return; }
      canvas.toBlob(function (blob) {
        var l = document.createElement('a');
        l.href = URL.createObjectURL(blob);
        l.download = 'avatar.jpg';
        document.body.appendChild(l); l.click(); l.remove();
        setTimeout(function () { URL.revokeObjectURL(l.href); }, 2000);
        say('Đã tải avatar.jpg. Chép đè vào assets/img/ để đổi cho mọi người.');
      }, 'image/jpeg', 0.9);
    }
    else if (a === 'reset') {
      try { localStorage.removeItem(KEY); } catch (err) {}
      apply(original); img = null; load(original);
      sliders.z.value = 1; sliders.x.value = 50; sliders.y.value = 30;
      say('Đã quay về ảnh gốc.');
    }
  });
})();
