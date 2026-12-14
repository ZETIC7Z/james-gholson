(function () {
  var root = document.documentElement;
  var fontsReady = false;
  var splashDone = !root.classList.contains('intro-splash-active');
  var revealed = false;

  function reveal() {
    if (revealed || !fontsReady || !splashDone) return;
    revealed = true;
    if (classObserver) classObserver.disconnect();
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        root.classList.add('jg-hero-ready');
      });
    });
  }

  var classObserver = new MutationObserver(function () {
    if (!root.classList.contains('intro-splash-active')) {
      splashDone = true;
      reveal();
    }
  });
  classObserver.observe(root, { attributes: true, attributeFilter: ['class'] });

  var fallbackTimer = setTimeout(function () {
    fontsReady = true;
    reveal();
  }, 2500);

  function markFontsReady() {
    clearTimeout(fallbackTimer);
    var fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    fonts.then(
      function () {
        fontsReady = true;
        reveal();
      },
      function () {
        fontsReady = true;
        reveal();
      }
    );
  }

  if (document.readyState === 'complete') {
    markFontsReady();
  } else {
    window.addEventListener('load', markFontsReady, { once: true });
  }
})();
