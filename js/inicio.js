/* Extraído de Index.html para permitir Content-Security-Policy sin unsafe-inline */
    /* Carrusel de la portada: selección con botones y cambio automático cada 6 s */
    (function () {
      var root = document.querySelector('[data-carousel]');
      if (!root) return;

      var slides = root.querySelectorAll('.hero-carousel__slide');
      var dots = root.querySelectorAll('.hero-carousel__dot');
      var current = 0;
      var timer = null;
      var INTERVAL = 6000;

      function show(index) {
        current = (index + slides.length) % slides.length;
        slides.forEach(function (slide, i) {
          slide.classList.toggle('is-active', i === current);
          slide.setAttribute('aria-hidden', i === current ? 'false' : 'true');
        });
        dots.forEach(function (dot, i) {
          dot.classList.toggle('is-active', i === current);
          dot.setAttribute('aria-pressed', i === current ? 'true' : 'false');
        });
      }

      function stop() {
        if (timer) { clearInterval(timer); timer = null; }
      }

      function start() {
        stop();
        timer = setInterval(function () { show(current + 1); }, INTERVAL);
      }

      dots.forEach(function (dot, i) {
        dot.addEventListener('click', function () {
          show(i);
          start();
        });
      });

      root.addEventListener('mouseenter', stop);
      root.addEventListener('mouseleave', start);

      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        start();
      }
    })();
  
