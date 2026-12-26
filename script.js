// Phone menu, leadership diagram, request form, footer year
(function () {
  document.documentElement.classList.add('js');
  var menu = document.querySelector('.menu'), nav = document.getElementById('nav');
  menu.addEventListener('click', function () {
    menu.setAttribute('aria-expanded', String(nav.classList.toggle('open')));
  });
  var model = document.querySelector('.model');
  if (model) {
    var buttons = model.querySelectorAll('.switch button');
    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        model.dataset.view = btn.dataset.view;
        buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
      });
    });
  }
  document.getElementById('year').textContent = new Date().getFullYear();

  // Bright / dark button. Dark unless the visitor has chosen bright before.
  (function () {
    var root = document.documentElement, fr = root.lang === 'fr';
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'theme';
    function set(light) {
      root.classList.toggle('light', light);
      button.textContent = light ? (fr ? '☾ Sombre' : '☾ Dark') : (fr ? '☀ Clair' : '☀ Bright');
      button.setAttribute('aria-label', light ? (fr ? 'Passer au thème sombre' : 'Switch to the dark theme') : (fr ? 'Passer au thème clair' : 'Switch to the bright theme'));
    }
    var saved = null;
    try { saved = localStorage.getItem('theme'); } catch (e) {}
    set(saved === 'light');
    button.addEventListener('click', function () {
      var light = !root.classList.contains('light');
      set(light);
      try { localStorage.setItem('theme', light ? 'light' : 'dark'); } catch (e) {}
      document.dispatchEvent(new Event('themechange'));
    });
    nav.appendChild(button);
  })();

  // Background: a drifting social network with military and psychology line drawings
  (function () {
    var canvas = document.createElement('canvas');
    var ctx = canvas.getContext && canvas.getContext('2d');
    if (!ctx || !window.Path2D) return;
    canvas.className = 'backdrop';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.prepend(canvas);

    // each drawing fits a 100 x 100 box
    var shapes = [
      'M15 38 50 18 85 38 M15 58 50 38 85 58 M15 78 50 58 85 78',                     // rank chevrons
      'M50 8 61 38 93 39 68 59 77 90 50 72 23 90 32 59 7 39 39 38Z',                  // star
      'M50 8 86 20V48C86 70 70 84 50 93 30 84 14 70 14 48V20Z M32 50 50 40 68 50 M32 64 50 54 68 64', // unit shield
      'M14 62C14 34 30 18 52 18S88 34 88 60L96 66V72H8V66Z M14 62H88 M28 72C30 86 42 90 52 90',       // helmet
      'M30 10H58Q66 10 66 18V66Q66 74 58 74H30Q22 74 22 66V18Q22 10 30 10Z M44 19a4 4 0 1 0 .1 0 M32 42H56 M32 54H56 M70 30 80 34V84Q80 92 72 92H46', // identity discs
      'M50 8a42 42 0 1 0 .1 0 M50 20 59 50 50 80 41 50Z M41 50H59',                   // compass
      'M50 24C44 12 26 14 25 28 12 30 9 46 18 54 10 66 20 80 33 77 35 90 48 90 50 80 M50 24C56 12 74 14 75 28 88 30 91 46 82 54 90 66 80 80 67 77 65 90 52 90 50 80 M50 24V80 M25 28Q36 32 36 42 M18 54Q30 50 36 60 M75 28Q64 32 64 42 M82 54Q70 50 64 60', // brain
      'M50 12V92 M20 24V44C20 62 32 70 50 70S80 62 80 44V24 M12 30 20 20 28 30 M72 30 80 20 88 30 M38 92H62 M42 18 50 10 58 18', // psi
      'M34 92V74C18 66 12 52 15 38 20 16 38 8 54 10 74 12 84 28 82 44L90 60H82V72Q82 80 72 80H66V92 M48 32a14 14 0 1 0 .1 0 M48 26v-6 M48 66v-6 M28 46h6 M62 46h6', // mind
      'M8 80C30 80 34 20 50 20S70 80 92 80 M8 80H92 M50 20V80'                        // bell curve
    ].map(function (d) { return new Path2D(d); });

    var still = window.matchMedia('(prefers-reduced-motion: reduce)');
    // The weather moves for everyone, with a button to pause it. The rest of the
    // background still stays put for visitors who ask for reduced motion.
    var paused = false;
    try { paused = localStorage.getItem('weather') === 'off'; } catch (e) {}
    var W = 0, H = 0, nodes = [], icons = [], flakes = [], frame = 0, last = 0;

    // Season by the visitor's date (northern hemisphere, as in Edmonton).
    // Add ?season=winter, spring, summer or fall to the address to preview one.
    var months = ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'fall', 'fall', 'fall', 'winter'];
    var asked = (/[?&]season=(winter|spring|summer|fall)\b/.exec(location.search) || [])[1];
    var season = asked || months[new Date().getMonth()];
    var leaf = new Path2D('M0 -10C7 -7 9 1 0 10C-9 1 -7 -7 0 -10Z');
    var petal = new Path2D('M0 8C-9 2 -8 -8 -2 -7L0 -4L2 -7C8 -8 9 2 0 8Z');
    var arms = new Path2D('M0 -10V10 M-8.7 -5L8.7 5 M-8.7 5L8.7 -5 M-3 -8L0 -5L3 -8 M-3 8L0 5L3 8');
    function rnd(a, b) { return a + Math.random() * (b - a); }
    function mover(speed) { return { x: rnd(0, W), y: rnd(0, H), vx: rnd(-speed, speed), vy: rnd(-speed, speed) }; }

    function setup() {
      var ratio = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = W * ratio; canvas.height = H * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      nodes = [];
      var n = Math.min(90, Math.round(W * H / 13000));
      for (var i = 0; i < n; i++) { var p = mover(9); p.r = rnd(1, 2.6); nodes.push(p); }
      // one drawing per grid cell, so they spread over the screen instead of piling up
      icons = [];
      var cols = W < 700 ? 2 : 5, rowCount = W < 700 ? 4 : 2, start = Math.floor(rnd(0, shapes.length));
      for (var k = 0; k < cols * rowCount; k++) {
        var q = mover(4);
        q.x = (k % cols + rnd(.2, .8)) * W / cols;
        q.y = (Math.floor(k / cols) + rnd(.2, .8)) * H / rowCount;
        q.size = rnd(54, W < 700 ? 76 : 112); q.shape = (start + k * 3) % shapes.length; q.tilt = rnd(-.18, .18);
        icons.push(q);
      }
    }

    // snow in winter, blossom in spring, floating light in summer, leaves in fall
    function weather() {
      var area = W * H / (season === 'winter' ? 9000 : 24000);
      var n = Math.round(Math.max(22, Math.min(season === 'winter' ? 130 : 48, area)));
      flakes = [];
      for (var i = 0; i < n; i++) {
        var f = { x: rnd(0, W), y: rnd(0, H), phase: rnd(0, 6.28), sway: rnd(8, 26), spin: rnd(-.8, .8), turn: rnd(0, 6.28), tone: i % 4 };
        if (season === 'winter') { f.crystal = i % 7 === 0; f.r = f.crystal ? rnd(5, 9) : rnd(1.2, 3.4); f.vy = rnd(14, 38); }
        else if (season === 'summer') { f.r = rnd(1.4, 3.6); f.vy = -rnd(5, 16); }
        else { f.r = rnd(6, season === 'fall' ? 12 : 9); f.vy = rnd(16, 34); }
        flakes.push(f);
      }
    }

    function drawWeather(dt, light) {
      if (season === 'summer') {
        var glow = ctx.createRadialGradient(W, 0, 0, W, 0, Math.max(W, H) * .55);
        glow.addColorStop(0, light ? 'rgba(175,150,110,.24)' : 'rgba(195,170,130,.16)');
        glow.addColorStop(1, 'rgba(195,170,130,0)');
        ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
      }
      var fallTones = ['201,106,36', '178,66,40', '138,128,72', '140,96,42'];
      flakes.forEach(function (f) {
        f.y += f.vy * dt; f.phase += dt; f.turn += f.spin * dt;
        if (f.y > H + 14) { f.y = -14; f.x = rnd(0, W); }
        if (f.y < -14) { f.y = H + 14; f.x = rnd(0, W); }
        var x = f.x + Math.sin(f.phase) * f.sway;
        if (season === 'winter') {
          var snow = light ? '105,135,175' : '236,243,255';
          if (!f.crystal) {
            ctx.fillStyle = 'rgba(' + snow + ',.62)';
            ctx.beginPath(); ctx.arc(x, f.y, f.r, 0, 6.2832); ctx.fill();
            return;
          }
        }
        if (season === 'summer') {
          var a = .3 + .25 * Math.sin(f.phase * 1.7), sun = light ? '140,120,85' : '232,222,198';
          ctx.fillStyle = 'rgba(' + sun + ',' + (a * .25).toFixed(3) + ')';
          ctx.beginPath(); ctx.arc(x, f.y, f.r * 3, 0, 6.2832); ctx.fill();
          ctx.fillStyle = 'rgba(' + sun + ',' + (a + .2).toFixed(3) + ')';
          ctx.beginPath(); ctx.arc(x, f.y, f.r, 0, 6.2832); ctx.fill();
          return;
        }
        ctx.save();
        ctx.translate(x, f.y); ctx.rotate(f.turn); ctx.scale(f.r / 10, f.r / 10);
        if (season === 'winter') {
          ctx.strokeStyle = light ? 'rgba(105,135,175,.6)' : 'rgba(236,243,255,.6)';
          ctx.lineWidth = 12 / f.r; ctx.stroke(arms);
        } else if (season === 'fall') {
          ctx.fillStyle = 'rgba(' + fallTones[f.tone] + ',.55)'; ctx.fill(leaf);
        } else {
          ctx.fillStyle = f.tone ? 'rgba(232,140,170,.55)' : 'rgba(' + (light ? '175,150,110' : '190,215,130') + ',.5)';
          ctx.fill(f.tone ? petal : leaf);
        }
        ctx.restore();
      });
    }

    function move(p, dt, pad) {
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.x < -pad) p.x = W + pad; if (p.x > W + pad) p.x = -pad;
      if (p.y < -pad) p.y = H + pad; if (p.y > H + pad) p.y = -pad;
    }

    function draw(dt) {
      ctx.clearRect(0, 0, W, H);
      var light = document.documentElement.classList.contains('light');
      var drift = still.matches ? 0 : dt;
      var gold = light ? '101,88,61' : '186,174,148', army = light ? '92,82,56' : '176,166,132';
      ctx.lineWidth = 1;
      nodes.forEach(function (a, i) {
        move(a, drift, 10);
        for (var j = i + 1; j < nodes.length; j++) {
          var b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 140) {
            ctx.strokeStyle = 'rgba(' + gold + ',' + (0.22 * (1 - d / 140)).toFixed(3) + ')';
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
        ctx.fillStyle = 'rgba(' + gold + ',.55)';
        ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, 6.2832); ctx.fill();
      });
      ctx.lineCap = ctx.lineJoin = 'round';
      icons.forEach(function (q) {
        move(q, drift, q.size);
        ctx.save();
        ctx.translate(q.x, q.y); ctx.rotate(q.tilt); ctx.scale(q.size / 100, q.size / 100); ctx.translate(-50, -50);
        ctx.strokeStyle = 'rgba(' + (q.shape < 6 ? army : gold) + ',.27)';
        ctx.lineWidth = 160 / q.size;
        ctx.stroke(shapes[q.shape]);
        ctx.restore();
      });
      drawWeather(paused ? 0 : dt, light);
    }

    function tick(now) {
      draw(Math.min((now - last) / 1000, .1));
      last = now;
      frame = requestAnimationFrame(tick);
    }
    function start() {
      cancelAnimationFrame(frame);
      if (still.matches && paused) { draw(0); return; }
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
    setup(); weather(); draw(0); start();
    document.addEventListener('themechange', function () { draw(0); });
    var width = W, timer;
    window.addEventListener('resize', function () {
      clearTimeout(timer);
      timer = setTimeout(function () {
        // phones resize when the address bar hides; only rebuild for a real change
        if (window.innerWidth === width && Math.abs(window.innerHeight - H) < 140) return;
        width = window.innerWidth; setup(); weather(); draw(0);
      }, 200);
    });
    if (still.addEventListener) still.addEventListener('change', start);

    var fr = document.documentElement.lang === 'fr';
    var thing = { winter: ['snow', 'la neige'], spring: ['petals', 'les pétales'], summer: ['lights', 'les lumières'], fall: ['leaves', 'les feuilles'] }[season];
    var toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'theme weather';
    function label() {
      toggle.textContent = fr ? (paused ? 'Relancer ' : 'Arrêter ') + thing[1] : (paused ? 'Play ' : 'Pause ') + thing[0];
    }
    toggle.addEventListener('click', function () {
      paused = !paused;
      try { localStorage.setItem('weather', paused ? 'off' : 'on'); } catch (e) {}
      label(); start();
    });
    label();
    document.getElementById('nav').appendChild(toggle);
  })();

  // Course and enrol buttons open in their own window, so this site stays where it is.
  // Phones, and browsers set to use tabs, will open a new tab instead.
  document.querySelectorAll('.course a[target="_blank"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      window.open(a.href, '_blank', 'noopener,popup,width=1100,height=800');
    });
  });

  // Request links (mailto with a subject) open a form, so visitors need no email app.
  // Without JavaScript or <dialog> support they still work as ordinary email links.
  if (!window.HTMLDialogElement || !window.fetch) return;
  var fr = document.documentElement.lang === 'fr';
  function t(en, f) { return fr ? f : en; }
  var box = document.createElement('dialog');
  box.className = 'request';
  box.setAttribute('aria-labelledby', 'request-title');
  box.innerHTML =
    '<form>' +
    '<h2 id="request-title">' + t('Send a request', 'Envoyer une demande') + '</h2>' +
    '<p class="about-request"></p>' +
    '<label>' + t('Your name', 'Votre nom') + '<input name="name" required autocomplete="name"></label>' +
    '<label>' + t('Your email', 'Votre courriel') + '<input name="email" type="email" required autocomplete="email"></label>' +
    '<label>Message<textarea name="message" rows="4" required></textarea></label>' +
    '<input type="text" name="_honey" class="honey" tabindex="-1" autocomplete="off" aria-hidden="true">' +
    '<p class="small">' + t('Your message is delivered by FormSubmit, an outside service.', 'Votre message est acheminé par FormSubmit, un service externe.') + '</p>' +
    '<p class="result" role="status"></p>' +
    '<div class="buttons"><button type="submit" class="btn">' + t('Send', 'Envoyer') + '</button>' +
    '<button type="button" class="btn line">' + t('Close', 'Fermer') + '</button></div>' +
    '</form>';
  document.body.appendChild(box);
  var form = box.querySelector('form'), result = box.querySelector('.result'),
      send = box.querySelector('[type=submit]'), address = '', subject = '';

  box.querySelector('.btn.line').addEventListener('click', function () { box.close(); });
  document.addEventListener('click', function (e) {
    var link = e.target.closest('a[href^="mailto:"]');
    if (!link) return;
    var parts = link.getAttribute('href').slice(7).split('?subject=');
    if (!parts[1]) return;           // a plain address stays a normal email link
    e.preventDefault();
    address = parts[0];
    subject = decodeURIComponent(parts[1]);
    box.querySelector('.about-request').textContent = subject;
    result.textContent = '';
    send.disabled = false;
    box.showModal();
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var data = new FormData(form);
    data.append('_subject', subject);
    data.append('_captcha', 'false');
    send.disabled = true;
    result.textContent = t('Sending…', 'Envoi en cours…');
    fetch('https://formsubmit.co/ajax/' + address, { method: 'POST', headers: { Accept: 'application/json' }, body: data })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (String(j.success) !== 'true') throw new Error();
        form.reset();
        result.textContent = t('Sent. Thank you, I will reply by email.', 'Envoyé. Merci, je répondrai par courriel.');
      })
      .catch(function () {
        send.disabled = false;
        result.textContent = t('This could not be sent. Please write to ', 'L’envoi a échoué. Veuillez écrire à ') + address + '.';
      });
  });
})();
