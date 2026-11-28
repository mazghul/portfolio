// Show or hide archive cards by skill. Nothing moves on its own.
(function () {
  var group = document.querySelector('.filters');
  if (!group) return;
  var buttons = group.querySelectorAll('button');
  var cards = document.querySelectorAll('.cards .card');
  var shown = document.getElementById('shown');
  group.addEventListener('click', function (e) {
    var btn = e.target.closest('button');
    if (!btn) return;
    var f = btn.getAttribute('data-f');
    buttons.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
    var n = 0;
    cards.forEach(function (c) {
      var match = f === 'all' || c.getAttribute('data-skills').split(' ').indexOf(f) !== -1;
      c.hidden = !match;
      c.classList.remove('in');
      if (match) { n++; void c.offsetWidth; c.classList.add('in'); }
    });
    if (shown) shown.textContent = n;
  });
})();
