// Phone menu, leadership diagram, footer year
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
  // Email links do nothing on computers with no mail app, so also show and copy the address
  var note;
  document.addEventListener('click', function (e) {
    var link = e.target.closest('a[href^="mailto:"]');
    if (!link) return;
    var fr = document.documentElement.lang === 'fr';
    var parts = link.getAttribute('href').slice(7).split('?subject=');
    var subject = parts[1] ? decodeURIComponent(parts[1]) : '';
    if (!note) {
      note = document.createElement('div');
      note.className = 'notice';
      note.setAttribute('role', 'status');
      document.body.appendChild(note);
    }
    function show(copied) {
      note.textContent = '';
      var text = document.createElement('p');
      text.textContent = (fr ? 'Si votre messagerie ne s’ouvre pas, écrivez à ' : 'If your email app did not open, write to ') + parts[0]
        + (subject ? (fr ? ' avec l’objet « ' + subject + ' »' : ' with the subject “' + subject + '”') : '') + '.'
        + (copied ? (fr ? ' Adresse copiée.' : ' Address copied.') : '');
      var close = document.createElement('button');
      close.type = 'button';
      close.textContent = fr ? 'Fermer' : 'Close';
      close.addEventListener('click', function () { note.remove(); note = null; });
      note.append(text, close);
    }
    show(false);
    if (navigator.clipboard) navigator.clipboard.writeText(parts[0]).then(function () { if (note) show(true); }, function () {});
  });
  document.getElementById('year').textContent = new Date().getFullYear();
})();
