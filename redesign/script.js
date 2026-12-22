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
