/* Extraído de municipio.html */
    /* Mapa: inclinación leve al entrar en la vista; vuelve al estado plano al salir */
    (function () {
      var mapa = document.getElementById('mapa3d');
      if (!mapa) return;

      if (!('IntersectionObserver' in window)) {
        mapa.classList.add('is-visible');
        return;
      }

      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          mapa.classList.toggle('is-visible', entry.isIntersecting);
        });
      }, { threshold: 0.45 });

      observer.observe(mapa);
    })();
