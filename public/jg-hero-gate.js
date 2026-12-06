(function () {
  var HERO_BUTTON_TEXTS = ['Explore the Books', 'Explore more books'];
  var HERO_HEADING_TEXT = 'Stories shaped';
  var REVEAL_TIMEOUT_MS = 2500;

  function containsAllHeroParts(node) {
    return HERO_BUTTON_TEXTS.every(function (text) {
      return node.textContent.indexOf(text) !== -1;
    });
  }

  function findHeroBlock() {
    var headings = document.querySelectorAll('h1');
    var heading = Array.prototype.find.call(headings, function (node) {
      return node.textContent.indexOf(HERO_HEADING_TEXT) !== -1;
    });
    if (!heading) return null;

    var block = heading;
    while (block.parentElement && !containsAllHeroParts(block)) {
      block = block.parentElement;
    }
    return block;
  }

  var hero = findHeroBlock();
  if (!hero) return;

  hero.style.visibility = 'hidden';

  var revealed = false;
  function reveal() {
    if (revealed) return;
    revealed = true;
    hero.style.visibility = '';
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
