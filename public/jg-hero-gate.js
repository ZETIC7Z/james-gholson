(function () {
  var HERO_TEXTS = [
    'Stories shaped',
    'Discover books shaped',
    'Explore the Books',
    'Explore more books',
  ];
  var REVEAL_TIMEOUT_MS = 2500;

  function deepestElementContaining(text) {
    var match = null;
    Array.prototype.forEach.call(document.body.querySelectorAll('*'), function (node) {
      if (node.textContent.indexOf(text) === -1) return;
      if (!match || match.contains(node)) match = node;
    });
    return match;
  }

  var targets = HERO_TEXTS.map(deepestElementContaining).filter(Boolean);
  if (targets.length === 0) return;

  targets.forEach(function (node) {
    node.style.visibility = 'hidden';
  });

  var revealed = false;
  function reveal() {
    if (revealed) return;
    revealed = true;
    targets.forEach(function (node) {
      node.style.visibility = '';
    });
    document.documentElement.classList.add('jg-hero-ready');
  }

  var fallbackTimer = setTimeout(reveal, REVEAL_TIMEOUT_MS);

  function revealWhenReady() {
    clearTimeout(fallbackTimer);
    var fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    fonts.then(reveal, reveal);
  }

  if (document.readyState === 'complete') {
    revealWhenReady();
  } else {
    window.addEventListener('load', revealWhenReady);
  }
})();
