/* Contenido público del Portal Institucional Freites. La clave publishable es pública; nunca colocar service_role aquí. */
(function () {
  'use strict';

  var SUPABASE_URL = 'https://bkpdpycmiwvfoqahbjmo.supabase.co';
  var SUPABASE_KEY = 'sb_publishable_glSr4d_PvbQpGOgSDsS2BQ_K5Kvi6cV';

  var CATS_NOTICIAS = { 1: 'Gestión municipal', 2: 'Desarrollo social', 3: 'Servicios públicos', 4: 'Cultura y deporte', 5: 'Producción', 6: 'Institucional' };

  /* Inicio: 3 noticias. Noticias: 5 por fila, 3 filas (15) por página */
  var NOTICIAS_INICIO = 3;
  var COLUMNAS = 5;
  var FILAS = 3;
  var POR_PAGINA = COLUMNAS * FILAS;

  /* Tiempos del carrusel de Inicio (ms) */
  var TIEMPO_EXPANDIDA = 4500;
  var TIEMPO_RECOGIDA = 700;

  /* Categorías de trámites: las claves coinciden con los chips de tramites.html */
  var CATS_TRAMITES = { 1: 'Tributos municipales', 2: 'Catastro', 3: 'Registro', 4: 'Social', 5: 'Otros' };

  var SELECT_NOTICIA = 'select=id,titulo,resumen,contenido,categoria_id,imagen_path,fecha_publicacion';

  function headers(extra) {
    var h = { apikey: SUPABASE_KEY, Authorization: 'Bearer ' + SUPABASE_KEY };
    if (extra) Object.keys(extra).forEach(function (k) { h[k] = extra[k]; });
    return h;
  }

  function get(tabla, params) {
    return fetch(SUPABASE_URL + '/rest/v1/' + tabla + '?' + params, { headers: headers() }).then(function (r) {
      if (!r.ok) throw new Error('No se pudo consultar el contenido.');
      return r.json();
    });
  }

  /* Igual que get, pero también devuelve el total de registros (cabecera Content-Range) */
  function getConTotal(tabla, params) {
    return fetch(SUPABASE_URL + '/rest/v1/' + tabla + '?' + params, { headers: headers({ Prefer: 'count=exact' }) }).then(function (r) {
      if (!r.ok) throw new Error('No se pudo consultar el contenido.');
      var m = (r.headers.get('content-range') || '').match(/\/(\d+)$/);
      var total = m ? parseInt(m[1], 10) : null;
      return r.json().then(function (rows) { return { rows: rows, total: total }; });
    });
  }

  function escapar(valor) {
    return String(valor == null ? '' : valor).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function portadaNoticia(path) {
    return path ? SUPABASE_URL + '/storage/v1/object/public/portal-noticias/' + encodeURIComponent(path).replace(/%2F/g, '/') : '';
  }

  function fecha(v) {
    return v ? new Date(v).toLocaleDateString('es-VE', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  }

  /* Foto completa, sin cortes: la imagen principal se ajusta al marco y el espacio sobrante
     se rellena con la misma foto difuminada */
  function fotoNoticia(path, clase) {
    var marco = document.createElement('div');
    marco.className = 'noticia-foto ' + (clase || '');

    var principal = document.createElement('img');
    principal.className = 'noticia-foto__img';
    principal.src = portadaNoticia(path);
    principal.alt = '';
    principal.loading = 'lazy';

    /* El marco toma la proporción de la foto (con límites) para que el corte sea mínimo */
    principal.addEventListener('load', function () {
      var r = principal.naturalWidth / principal.naturalHeight;
      if (r && isFinite(r)) {
        marco.style.aspectRatio = Math.min(Math.max(r, 0.9), 1.6) + ' / 1';
      }
    });

    marco.appendChild(principal);
    return marco;
  }

  function estilosCms() {
    if (document.getElementById('portalCmsStyles')) return;
    var s = document.createElement('style');
    s.id = 'portalCmsStyles';
    s.textContent =
      '.cms-empty{padding:24px;text-align:center;color:#64748b}' +

      /* Tarjeta de noticia (listado de Noticias) */
      '.cms-grid--cinco{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:14px}' +
      '.noticia-card{display:flex;flex-direction:column;background:#fff;border:1px solid #e5eaf1;border-radius:14px;overflow:hidden;color:#17233b;text-decoration:none;box-shadow:0 6px 18px rgba(15,35,65,.06);transition:transform .25s ease,box-shadow .25s ease}' +
      '.noticia-card:hover{transform:translateY(-3px);box-shadow:0 12px 26px rgba(15,35,65,.12)}' +
      '.noticia-card:focus-visible{outline:3px solid #f5c400;outline-offset:3px}' +
      '.noticia-foto{position:relative;overflow:hidden;width:100%;aspect-ratio:16/9;background:#dfe7f3}' +
      '.noticia-foto__img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}' +
      '.noticia-card__body{display:flex;flex-direction:column;gap:4px;padding:11px 12px;flex:1}' +
      '.noticia-card__meta{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:.7rem;color:#64748b}' +
      '.noticia-card__tag{display:inline-block;padding:.15rem .5rem;border-radius:999px;background:#e8f5e9;color:#166534;font-weight:700;font-size:.68rem}' +
      '.noticia-card__titulo{margin:0;font-size:.92rem;line-height:1.3;color:#123477}' +
      '.noticia-card__resumen{margin:0;font-size:.8rem;line-height:1.45;color:#475569;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}' +
      '.noticia-card__pie{margin-top:auto;padding-top:6px;font-size:.8rem;font-weight:700;color:#123477}' +

      /* Paginación */
      '.paginacion{display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:8px;margin-top:2rem}' +
      '.paginacion[hidden]{display:none}' +
      '.paginacion button{min-width:40px;height:40px;padding:0 12px;border-radius:10px;border:1px solid #d6dfec;background:#fff;color:#123477;font:inherit;font-weight:600;cursor:pointer;transition:background-color .2s ease}' +
      '.paginacion button:hover:not(:disabled){background:#edf2f8}' +
      '.paginacion button:disabled{opacity:.45;cursor:default}' +
      '.paginacion button.is-activa{background:#123477;border-color:#123477;color:#fff}' +

      /* Inicio: tres noticias que se expanden por turnos */
      '.noticias-carrusel{position:relative;height:clamp(340px,40vw,420px);margin-bottom:.5rem}' +
      '.noticias-carrusel__item{position:absolute;margin:0;overflow:hidden;border-radius:16px;background:#123477;color:#fff;box-shadow:0 8px 22px rgba(15,35,65,.14);text-decoration:none;transition:left .75s cubic-bezier(.22,.61,.36,1),top .75s cubic-bezier(.22,.61,.36,1),width .75s cubic-bezier(.22,.61,.36,1),height .75s cubic-bezier(.22,.61,.36,1),box-shadow .4s ease}' +
      '.noticias-carrusel__item:hover{transform:none;box-shadow:0 12px 28px rgba(15,35,65,.22)}' +
      '.noticias-carrusel__item:focus-visible{outline:3px solid #f5c400;outline-offset:3px}' +
      '.noticias-carrusel__item .noticia-foto{position:absolute;inset:0;width:100%;height:100%;aspect-ratio:auto}' +
      '.noticias-carrusel__item::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,20,79,.05) 25%,rgba(0,20,79,.9) 100%);pointer-events:none}' +
      '.noticias-carrusel__texto{position:absolute;left:0;right:0;bottom:0;z-index:1;padding:14px 16px;display:flex;flex-direction:column;gap:6px}' +
      '.noticias-carrusel__tag{align-self:flex-start;font-size:.7rem;font-weight:700;padding:.2rem .55rem;border-radius:999px;background:#f5c400;color:#123477}' +
      '.noticias-carrusel__titulo{margin:0;font-size:.95rem;line-height:1.3;color:#fff;transition:font-size .75s ease}' +
      '.noticias-carrusel__resumen{margin:0;font-size:.92rem;line-height:1.5;color:#e2e8f0;display:none}' +
      '.noticias-carrusel__pie{display:none;font-size:.9rem;font-weight:700;color:#f5c400}' +
      '.noticias-carrusel__item.is-grande .noticias-carrusel__titulo{font-size:1.35rem}' +
      '.noticias-carrusel__item.is-grande .noticias-carrusel__resumen{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}' +
      '.noticias-carrusel__item.is-grande .noticias-carrusel__pie{display:block}' +
      '@media(max-width:700px){.noticias-carrusel{height:clamp(420px,120vw,480px)}.noticias-carrusel__item.is-grande .noticias-carrusel__titulo{font-size:1.15rem}}' +
      '@media(prefers-reduced-motion:reduce){.noticias-carrusel__item,.noticias-carrusel__titulo{transition:none}}' +

      /* Responsive del listado */
      '@media(max-width:1100px){.cms-grid--cinco{grid-template-columns:repeat(4,minmax(0,1fr))}}' +
      '@media(max-width:900px){.cms-grid--cinco{grid-template-columns:repeat(3,minmax(0,1fr))}}' +
      '@media(max-width:640px){.cms-grid--cinco{grid-template-columns:repeat(2,minmax(0,1fr))}}' +
      '@media(max-width:420px){.cms-grid--cinco{grid-template-columns:1fr}}' +

      /* Página de una noticia */
      '.noticia-detalle{max-width:820px;margin:0 auto}' +
      '.noticia-detalle__meta{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:.88rem;color:#64748b;margin-bottom:.8rem}' +
      '.noticia-detalle__titulo{font-size:clamp(1.6rem,3.2vw,2.2rem);line-height:1.2;color:#123477;margin:0 0 .8rem}' +
      '.noticia-detalle__resumen{font-size:1.08rem;line-height:1.65;color:#334155;margin:0 0 1.4rem;font-weight:500}' +
      '.noticia-detalle__img{display:block;margin:0 auto 1.6rem;max-width:min(100%,560px);max-height:min(340px,42vh);width:auto;height:auto;border-radius:16px}' +
      '.noticia-detalle__texto p{line-height:1.75;color:#334155;margin:0 0 1rem}' +
      '.noticia-detalle__volver{display:inline-flex;align-items:center;gap:.4rem;margin-top:2rem;color:#123477;font-weight:700;text-decoration:none}' +
      '.noticia-detalle__volver:hover{text-decoration:underline}';
    document.head.appendChild(s);
  }

  /* Tarjeta del listado de Noticias */
  function tarjetaNoticia(n) {
    var a = document.createElement('a');
    a.className = 'noticia-card';
    a.href = './noticia.html?id=' + encodeURIComponent(n.id);

    if (n.imagen_path) {
      a.appendChild(fotoNoticia(n.imagen_path, ''));
    }

    var body = document.createElement('div');
    body.className = 'noticia-card__body';

    var meta = document.createElement('div');
    meta.className = 'noticia-card__meta';
    var tag = document.createElement('span');
    tag.className = 'noticia-card__tag';
    tag.textContent = CATS_NOTICIAS[n.categoria_id] || 'Institucional';
    var f = document.createElement('span');
    f.textContent = fecha(n.fecha_publicacion);
    meta.append(tag, f);

    var h = document.createElement('h3');
    h.className = 'noticia-card__titulo';
    h.textContent = n.titulo;

    var p = document.createElement('p');
    p.className = 'noticia-card__resumen';
    p.textContent = n.resumen || '';

    var pie = document.createElement('span');
    pie.className = 'noticia-card__pie';
    pie.textContent = 'Leer noticia →';

    body.append(meta, h, p, pie);
    a.appendChild(body);
    return a;
  }

  /* Tarjeta del carrusel de Inicio: imagen de fondo, título sobre la imagen y resumen al expandirse */
  function tarjetaCarrusel(n) {
    var a = document.createElement('a');
    a.className = 'noticias-carrusel__item';
    a.href = './noticia.html?id=' + encodeURIComponent(n.id);

    if (n.imagen_path) {
      var im = document.createElement('img');
      im.className = 'noticias-carrusel__img';
      im.src = portadaNoticia(n.imagen_path);
      im.alt = '';
      im.loading = 'lazy';
      a.appendChild(im);
    }

    var texto = document.createElement('div');
    texto.className = 'noticias-carrusel__texto';

    var tag = document.createElement('span');
    tag.className = 'noticias-carrusel__tag';
    tag.textContent = CATS_NOTICIAS[n.categoria_id] || 'Institucional';

    var h = document.createElement('h3');
    h.className = 'noticias-carrusel__titulo';
    h.textContent = n.titulo;

    var p = document.createElement('p');
    p.className = 'noticias-carrusel__resumen';
    p.textContent = n.resumen || '';

    var pie = document.createElement('span');
    pie.className = 'noticias-carrusel__pie';
    pie.textContent = 'Leer noticia →';

    texto.append(tag, h, p, pie);
    a.appendChild(texto);
    return a;
  }

  /*
    Inicio: las tres noticias ocupan posiciones calculadas con porcentajes.
    - Posición de reposo: una fila de tres tarjetas iguales.
    - Posición expandida de la activa: columna izquierda grande y las otras dos apiladas a la derecha.
    Cada tarjeta regresa a su lugar de reposo antes de que la siguiente se expanda.
  */
  function montarCarrusel(host, noticias) {
    host.className = 'noticias-carrusel';
    host.textContent = '';

    var items = noticias.map(function (n) {
      var el = tarjetaCarrusel(n);
      host.appendChild(el);
      return el;
    });

    var total = items.length;
    var paso = 0;
    var timer = null;
    var pausado = false;

    function posicionarReposo() {
      items.forEach(function (el, i) {
        el.classList.remove('is-grande');
        el.style.left = 'calc((100% - 28px) / 3 * ' + i + ' + 14px * ' + i + ')';
        el.style.top = '0px';
        el.style.width = 'calc((100% - 28px) / 3)';
        el.style.height = '100%';
      });
    }

    function posicionarExpandida(activa) {
      items.forEach(function (el, i) {
        if (i === activa) {
          el.classList.add('is-grande');
          el.style.left = '0px';
          el.style.top = '0px';
          el.style.width = 'calc(60% - 7px)';
          el.style.height = '100%';
          return;
        }
        /* Orden de apilado: primero la siguiente a la activa, luego la otra */
        var orden = (i - activa - 1 + total) % total;
        el.classList.remove('is-grande');
        el.style.left = 'calc(60% + 7px)';
        el.style.top = orden === 0 ? '0px' : 'calc(50% + 7px)';
        el.style.width = 'calc(40% - 7px)';
        el.style.height = 'calc(50% - 7px)';
      });
    }

    function ciclo() {
      if (pausado) return;
      var activa = paso % total;
      posicionarExpandida(activa);
      timer = setTimeout(function () {
        if (pausado) return;
        posicionarReposo();
        timer = setTimeout(function () {
          paso++;
          ciclo();
        }, TIEMPO_RECOGIDA);
      }, TIEMPO_EXPANDIDA);
    }

    function detener() {
      pausado = true;
      clearTimeout(timer);
    }

    function reanudar() {
      if (!pausado) return;
      pausado = false;
      ciclo();
    }

    /* Primera posición sin animación */
    items.forEach(function (el) { el.style.transition = 'none'; });
    posicionarReposo();
    host.offsetWidth; // fuerza el cálculo antes de activar las transiciones
    items.forEach(function (el) { el.style.transition = ''; });

    if (total > 1) {
      host.addEventListener('mouseenter', detener);
      host.addEventListener('mouseleave', reanudar);
      host.addEventListener('focusin', detener);
      host.addEventListener('focusout', reanudar);
      ciclo();
    } else {
      posicionarExpandida(0);
    }
  }

  /* Listado paginado de Noticias: 5 por fila, 3 filas por página */
  function montarPaginado(host, pagina) {
    var nav = document.getElementById('noticiasPaginacion');
    host.className = 'cms-grid--cinco';
    host.innerHTML = '<p class="cms-empty">Cargando noticias…</p>';

    var params = SELECT_NOTICIA +
      '&estado=eq.publicada&order=fecha_publicacion.desc' +
      '&limit=' + POR_PAGINA + '&offset=' + ((pagina - 1) * POR_PAGINA);

    getConTotal('portal_noticias', params).then(function (res) {
      host.textContent = '';
      var rows = res.rows;

      if (!rows.length && pagina === 1) {
        host.innerHTML = '<p class="cms-empty">Próximamente publicaremos noticias de la gestión municipal.</p>';
        if (nav) nav.hidden = true;
        return;
      }

      rows.forEach(function (n) { host.appendChild(tarjetaNoticia(n)); });

      if (!nav) return;
      /* Si el servidor no devuelve el total, se estima con la página actual */
      var total = res.total != null ? res.total : (pagina - 1) * POR_PAGINA + rows.length + (rows.length === POR_PAGINA ? 1 : 0);
      var paginas = Math.max(1, Math.ceil(total / POR_PAGINA));
      nav.hidden = paginas <= 1;
      nav.textContent = '';
      if (paginas <= 1) return;

      function boton(texto, destino, activo, deshabilitado) {
        var b = document.createElement('button');
        b.type = 'button';
        b.textContent = texto;
        if (activo) b.classList.add('is-activa');
        b.disabled = !!deshabilitado;
        if (!deshabilitado && !activo) {
          b.addEventListener('click', function () {
            montarPaginado(host, destino);
            host.scrollIntoView({ behavior: 'smooth', block: 'start' });
          });
        }
        return b;
      }

      nav.appendChild(boton('← Anterior', pagina - 1, false, pagina === 1));
      for (var p = 1; p <= paginas; p++) {
        nav.appendChild(boton(String(p), p, p === pagina, false));
      }
      nav.appendChild(boton('Siguiente →', pagina + 1, false, pagina === paginas));
    }).catch(function () {
      host.innerHTML = '<p class="cms-empty">No fue posible cargar las noticias en este momento.</p>';
      if (nav) nav.hidden = true;
    });
  }

  function renderInicio() {
    var host = document.getElementById('noticiasPortalGrid');
    if (!host) return;
    host.innerHTML = '<p class="cms-empty">Cargando noticias…</p>';
    get('portal_noticias', SELECT_NOTICIA + '&estado=eq.publicada&order=fecha_publicacion.desc&limit=' + NOTICIAS_INICIO)
      .then(function (rows) {
        if (!rows.length) {
          host.className = '';
          host.innerHTML = '<p class="cms-empty">Próximamente publicaremos noticias de la gestión municipal.</p>';
          return;
        }
        montarCarrusel(host, rows);
      })
      .catch(function () {
        host.className = '';
        host.innerHTML = '<p class="cms-empty">No fue posible cargar las noticias en este momento.</p>';
      });
  }

  function renderNoticiasPagina() {
    var host = document.getElementById('noticiasPortalGrid');
    if (!host) return;
    montarPaginado(host, 1);
  }

  function renderDetalle() {
    var host = document.getElementById('noticiaDetalle');
    if (!host) return;

    var id = new URLSearchParams(window.location.search).get('id');
    if (!id || !/^\d+$/.test(id)) {
      host.innerHTML = '<p class="cms-empty">Noticia no encontrada.</p>';
      return;
    }

    get('portal_noticias', SELECT_NOTICIA + '&estado=eq.publicada&id=eq.' + id).then(function (rows) {
      if (!rows.length) {
        host.innerHTML = '<p class="cms-empty">Noticia no encontrada o ya no está publicada.</p>';
        return;
      }
      var n = rows[0];
      document.title = n.titulo + ' · Alcaldía Bolivariana de Freites';

      var parrafos = String(n.contenido || '')
        .split(/\r?\n\s*\r?\n/)
        .map(function (t) { return t.trim(); })
        .filter(Boolean)
        .map(function (t) { return '<p>' + escapar(t).replace(/\r?\n/g, '<br />') + '</p>'; })
        .join('');

      host.innerHTML =
        '<a class="noticia-detalle__volver" href="./noticias.html">← Volver a todas las noticias</a>' +
        '<div class="noticia-detalle__meta" style="margin-top:1.2rem">' +
          '<span class="noticia-card__tag">' + escapar(CATS_NOTICIAS[n.categoria_id] || 'Institucional') + '</span>' +
          '<span>' + escapar(fecha(n.fecha_publicacion)) + '</span>' +
        '</div>' +
        '<h1 class="noticia-detalle__titulo">' + escapar(n.titulo) + '</h1>' +
        (n.resumen ? '<p class="noticia-detalle__resumen">' + escapar(n.resumen) + '</p>' : '') +
        (n.imagen_path ? '<img class="noticia-detalle__img" src="' + portadaNoticia(n.imagen_path) + '" alt="" style="display:block;margin:0 auto 1.6rem;width:auto;height:auto;max-width:100%;max-height:min(340px,40vh);border-radius:16px;object-fit:contain" />' : '') +
        '<div class="noticia-detalle__texto">' + parrafos + '</div>';
    }).catch(function () {
      host.innerHTML = '<p class="cms-empty">No fue posible cargar la noticia en este momento.</p>';
    });
  }

  /* Convierte un registro de portal_tramites al formato que usa app.js */
  function convertirTramite(row) {
    return {
      id: String(row.id),
      categoria: CATS_TRAMITES[row.categoria_id] || 'Otros',
      titulo: row.nombre || '',
      resumen: row.descripcion || '',
      oficina: row.oficina || '',
      tiempo: row.tiempo_estimado || '',
      horario: row.horario || '',
      costo: row.costo || '',
      procedimiento: row.procedimiento || '',
      observaciones: row.observaciones || '',
      requisitos: String(row.requisitos || '')
        .split(/\r?\n/)
        .map(function (l) { return l.replace(/^\s*[-•*]\s*/, '').trim(); })
        .filter(Boolean)
    };
  }

  function cargarTramites() {
    var data = window.FREITES_DATA;
    if (!data) return;
    get('portal_tramites', 'select=id,nombre,descripcion,requisitos,procedimiento,categoria_id,oficina,horario,tiempo_estimado,costo,observaciones&estado=eq.activo&order=categoria_id.asc,nombre.asc')
      .then(function (rows) {
        data.tramites = rows.map(convertirTramite);
        document.dispatchEvent(new CustomEvent('tramites:datos', { detail: { error: false } }));
      })
      .catch(function () {
        data.tramites = [];
        document.dispatchEvent(new CustomEvent('tramites:datos', { detail: { error: true } }));
      });
  }

  document.addEventListener('DOMContentLoaded', function () {
    estilosCms();
    var pagina = document.body.dataset.page;
    if (pagina === 'noticia') {
      renderDetalle();
    } else if (pagina === 'noticias') {
      renderNoticiasPagina();
    } else if (pagina === 'inicio') {
      renderInicio();
    }
    if (pagina === 'tramites') cargarTramites();
  });
})();
