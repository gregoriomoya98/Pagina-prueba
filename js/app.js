document.addEventListener("DOMContentLoaded", () => {
  const data = window.FREITES_DATA || { parroquias: [], tramites: [], direcciones: [] };
  const page = document.body.dataset.page || "inicio";
  const mainEl = document.getElementById("contenido-principal");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Año dinámico en footer
  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Menú móvil accesible
  const navToggle = document.getElementById("navToggle");
  const mainNav = document.getElementById("mainNav");
  if (navToggle && mainNav) {
    navToggle.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });
  }

  // Animación fluida al navegar entre módulos internos
  if (mainEl && !prefersReducedMotion) {
    document.querySelectorAll('a[href$=".html"]').forEach((link) => {
      link.addEventListener("click", (e) => {
        const href = link.getAttribute("href");
        if (
          !href ||
          e.metaKey ||
          e.ctrlKey ||
          e.shiftKey ||
          e.altKey ||
          link.target === "_blank"
        ) {
          return;
        }

        const targetUrl = new URL(href, window.location.href);
        if (targetUrl.origin !== window.location.origin) {
          return;
        }

        e.preventDefault();
        mainNav?.classList.remove("is-open");
        navToggle?.setAttribute("aria-expanded", "false");
        mainEl.classList.add("is-leaving");

        window.setTimeout(() => {
          window.location.href = targetUrl.href;
        }, 160);
      });
    });
  }

  // Helper para tarjetas de parroquia
  const renderParroquiaCard = (p) => `
    <article class="parroquia-card">
      <span class="parroquia-card__tag">${p.rol}</span>
      <h3>${p.nombre}</h3>
      <p>${p.descripcion}</p>
      <div class="parroquia-card__meta">Vocación: ${p.vocacion}</div>
    </article>
  `;

  // Vista previa de parroquias en Inicio
  const parroquiasPreviewGrid = document.getElementById("parroquiasPreviewGrid");
  if (parroquiasPreviewGrid && page === "inicio") {
    parroquiasPreviewGrid.innerHTML = data.parroquias.map(renderParroquiaCard).join("");
  }

  // Módulo El Municipio
  const parroquiasGrid = document.getElementById("parroquiasGrid");
  if (parroquiasGrid && page === "municipio") {
    parroquiasGrid.innerHTML = data.parroquias.map(renderParroquiaCard).join("");
  }

  // Módulo Gobierno Municipal
  const direccionesGrid = document.getElementById("direccionesGrid");
  if (direccionesGrid && page === "gobierno") {
    direccionesGrid.innerHTML = data.direcciones
      .map(
        (d) => `
        <article class="direccion-card">
          <h3>${d.nombre}</h3>
          <p>${d.descripcion}</p>
          <span class="direccion-card__tag">${d.etiqueta}</span>
        </article>
      `
      )
      .join("");
  }

  // Módulo Trámites
  if (page === "tramites") {
    const tramitesGrid = document.getElementById("tramitesGrid");
    const tramitesEmpty = document.getElementById("tramitesEmpty");
    const buscadorInput = document.getElementById("buscadorTramites");
    const filterButtons = document.querySelectorAll("#filtrosTramites .filter-chip");
    const resetTramitesBtn = document.getElementById("resetTramitesBtn");

    let activeCategory = "todos";
    let searchQuery = "";

    function renderTramites() {
      if (!tramitesGrid) return;

      const filtrados = data.tramites.filter((item) => {
        const matchCat = activeCategory === "todos" || item.categoria === activeCategory;
        const texto = `${item.titulo} ${item.resumen} ${item.oficina} ${item.categoria}`.toLowerCase();
        const matchText = texto.includes(searchQuery.trim().toLowerCase());
        return matchCat && matchText;
      });

      if (filtrados.length === 0) {
        tramitesGrid.innerHTML = "";
        tramitesEmpty?.classList.remove("hidden");
        return;
      }

      tramitesEmpty?.classList.add("hidden");
      tramitesGrid.innerHTML = filtrados
        .map(
          (t) => `
          <article class="tramite-card">
            <div>
              <span class="badge">${t.categoria}</span>
              <h3>${t.titulo}</h3>
              <p>${t.resumen}</p>
            </div>
            <div class="tramite-card__footer">
              <span class="tramite-card__time">⏱ ${t.tiempo}</span>
              <button type="button" class="btn btn--primary btn--sm" data-tramite-id="${t.id}">
                Ver requisitos
              </button>
            </div>
          </article>
        `
        )
        .join("");
    }

    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        filterButtons.forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        activeCategory = btn.dataset.category || "todos";
        renderTramites();
      });
    });

    buscadorInput?.addEventListener("input", (e) => {
      searchQuery = e.target.value;
      renderTramites();
    });

    resetTramitesBtn?.addEventListener("click", () => {
      activeCategory = "todos";
      searchQuery = "";
      if (buscadorInput) buscadorInput.value = "";
      filterButtons.forEach((b) => b.classList.toggle("is-active", b.dataset.category === "todos"));
      renderTramites();
    });

    renderTramites();

    // Modal de detalle de trámite
    const modal = document.getElementById("tramiteModal");
    const closeModalBtn = document.getElementById("closeModalBtn");
    const closeModalSecondaryBtn = document.getElementById("closeModalSecondaryBtn");

    function openTramiteModal(tramiteId) {
      const tramite = data.tramites.find((t) => t.id === tramiteId);
      if (!tramite || !modal) return;

      document.getElementById("modalCategoria").textContent = tramite.categoria;
      document.getElementById("modalTitulo").textContent = tramite.titulo;
      document.getElementById("modalDescripcion").textContent = tramite.resumen;
      document.getElementById("modalOficina").textContent = tramite.oficina;
      document.getElementById("modalTiempo").textContent = tramite.tiempo;

      const reqList = document.getElementById("modalRequisitos");
      reqList.innerHTML = tramite.requisitos.map((r) => `<li>${r}</li>`).join("");

      modal.classList.remove("hidden");
      closeModalBtn?.focus();
    }

    function closeTramiteModal() {
      modal?.classList.add("hidden");
    }

    tramitesGrid?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-tramite-id]");
      if (btn) {
        openTramiteModal(btn.dataset.tramiteId);
      }
    });

    closeModalBtn?.addEventListener("click", closeTramiteModal);
    closeModalSecondaryBtn?.addEventListener("click", closeTramiteModal);

    modal?.addEventListener("click", (e) => {
      if (e.target === modal) closeTramiteModal();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal && !modal.classList.contains("hidden")) {
        closeTramiteModal();
      }
    });
  }

  // Módulo Atención Ciudadana
  if (page === "atencion") {
    const atencionForm = document.getElementById("atencionForm");
    const formFeedback = document.getElementById("formFeedback");

    if (atencionForm && formFeedback) {
      atencionForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        formFeedback.className = "form-feedback hidden";

        const requiredFields = atencionForm.querySelectorAll("[required]");
        let isValid = true;

        requiredFields.forEach((field) => {
          const empty = !field.value.trim();
          field.classList.toggle("is-invalid", empty);
          if (empty) isValid = false;
        });

        if (!isValid) {
          formFeedback.textContent = "Por favor completa todos los campos obligatorios marcados con (*).";
          formFeedback.className = "form-feedback is-error";
          return;
        }

        const isLocal = ["localhost", "127.0.0.1", ""].includes(window.location.hostname);

        if (isLocal) {
          formFeedback.textContent =
            "Vista previa local: los datos son válidos. Al desplegar en Netlify se registrarán automáticamente en Netlify Forms.";
          formFeedback.className = "form-feedback is-success";
          atencionForm.reset();
          return;
        }

        try {
          const formData = new FormData(atencionForm);
          const response = await fetch("/", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: new URLSearchParams(formData).toString()
          });

          if (response.ok) {
            formFeedback.textContent =
              "Solicitud enviada correctamente. La Oficina de Atención Ciudadana procesará tu requerimiento.";
            formFeedback.className = "form-feedback is-success";
            atencionForm.reset();
          } else {
            throw new Error("Error de envío");
          }
        } catch (err) {
          formFeedback.textContent =
            "No se pudo enviar en este momento. Intenta nuevamente más tarde.";
          formFeedback.className = "form-feedback is-error";
        }
      });
    }
  }
});