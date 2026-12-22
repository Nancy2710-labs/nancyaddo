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
  document.getElementById('year').textContent = new Date().getFullYear();
})();
