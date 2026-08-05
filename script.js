(() => {
  "use strict";

  const PHONE = "523316996218";
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

  const analyticsKey = "xinaan-analytics-events";

  function track(event, payload = {}) {
    const item = {
      event,
      ...payload,
      timestamp: new Date().toISOString()
    };

    console.info("[xinaan:analytics]", item);

    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(item);

    try {
      const stored = JSON.parse(localStorage.getItem(analyticsKey) || "[]");
      stored.push(item);
      localStorage.setItem(analyticsKey, JSON.stringify(stored.slice(-500)));
    } catch (_) {}
  }

  function whatsappUrl(message) {
    return `https://wa.me/${PHONE}?text=${encodeURIComponent(message)}`;
  }

  function animateLivingMark() {
    const loader = $("#pageLoader");
    if (!loader) return;
    loader.classList.remove("is-hidden");
    window.setTimeout(() => loader.classList.add("is-hidden"), 720);
  }

  function setTheme(theme) {
    document.documentElement.dataset.theme = theme;
    const toggle = $("#themeToggle");
    if (toggle) {
      const dark = theme === "dark";
      toggle.setAttribute("aria-pressed", String(dark));
      toggle.setAttribute("aria-label", dark ? "Cambiar a modo claro" : "Cambiar a modo oscuro");
      $(".theme-icon", toggle).textContent = dark ? "☀" : "◐";
    }
    try {
      localStorage.setItem("xinaan-theme", theme);
    } catch (_) {}
  }

  function initTheme() {
    const current = document.documentElement.dataset.theme || "light";
    setTheme(current);

    $("#themeToggle")?.addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      setTheme(next);
      track("theme_changed", { theme: next });
    });
  }

  function closeMenu() {
    const menu = $("#mobileMenu");
    const button = $("#menuToggle");
    if (!menu || !button) return;
    menu.hidden = true;
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-label", "Abrir menú");
    document.body.classList.remove("menu-open");
  }

  function initMenu() {
    const menu = $("#mobileMenu");
    const button = $("#menuToggle");
    if (!menu || !button) return;

    button.addEventListener("click", () => {
      const willOpen = menu.hidden;
      menu.hidden = !willOpen;
      button.setAttribute("aria-expanded", String(willOpen));
      button.setAttribute("aria-label", willOpen ? "Cerrar menú" : "Abrir menú");
      document.body.classList.toggle("menu-open", willOpen);
    });

    $$("a", menu).forEach((link) => link.addEventListener("click", closeMenu));

    window.addEventListener("resize", () => {
      if (window.innerWidth > 1120) closeMenu();
    });
  }

  function initNavigationAnimation() {
    $$('a[href^="#"]').forEach((link) => {
      link.addEventListener("click", (event) => {
        const id = link.getAttribute("href");
        if (!id || id === "#") return;
        const target = $(id);
        if (!target) return;
        event.preventDefault();
        animateLivingMark();
        window.setTimeout(() => {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 160);
      });
    });
  }

  function initReveal() {
    const elements = $$(".reveal");
    if (!("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    elements.forEach((element) => observer.observe(element));
  }

  function initServiceLinks() {
    $$(".service-cta").forEach((link) => {
      const service = link.dataset.service || "un servicio";
      const message = `Hola, conocí Xinaan por su página web. Me interesa el servicio: ${service}. Quiero explicarles mi necesidad y conocer el alcance recomendado.`;
      link.href = whatsappUrl(message);
      link.target = "_blank";
      link.rel = "noopener";
      link.addEventListener("click", () => track("service_selected", { service }));
    });
  }

  function initTrackedLinks() {
    $$("[data-track]").forEach((element) => {
      element.addEventListener("click", () => {
        track("cta_click", { source: element.dataset.track });
      });
    });
  }

  function initPrivacyDialog() {
    const dialog = $("#privacyDialog");
    const openButtons = [$("#privacyOpen"), $("#privacyFooter")].filter(Boolean);
    const closeButtons = [$("#privacyClose"), $("#privacyAccept")].filter(Boolean);

    openButtons.forEach((button) => {
      button.addEventListener("click", () => {
        if (typeof dialog.showModal === "function") dialog.showModal();
        else dialog.setAttribute("open", "");
      });
    });

    closeButtons.forEach((button) => {
      button.addEventListener("click", () => {
        if (typeof dialog.close === "function") dialog.close();
        else dialog.removeAttribute("open");
      });
    });

    dialog?.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });
  }

  function initLeadForm() {
    const form = $("#leadForm");
    const status = $("#formStatus");
    if (!form || !status) return;

    let started = false;
    form.addEventListener("input", () => {
      if (!started) {
        started = true;
        track("form_started");
      }
    }, { once: true });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      status.textContent = "";
      status.classList.remove("error");

      if (!form.checkValidity()) {
        form.reportValidity();
        status.textContent = "Revisa los campos obligatorios antes de continuar.";
        status.classList.add("error");
        return;
      }

      const data = new FormData(form);
      const lines = [
        "Hola, conocí Xinaan por su página web y quiero solicitar orientación.",
        "",
        `Nombre: ${data.get("nombre")}`,
        `Empresa: ${data.get("empresa")}`,
        `Giro: ${data.get("giro")}`,
        `Ciudad: ${data.get("ciudad")}`,
        `WhatsApp: ${data.get("whatsapp")}`,
        `Correo: ${data.get("correo") || "No proporcionado"}`,
        `Servicio de interés: ${data.get("servicio")}`,
        `Necesidad: ${data.get("necesidad")}`,
        `Proceso actual: ${data.get("procesoActual") || "No especificado"}`,
        `Fecha estimada de inicio: ${data.get("inicio") || "No definida"}`
      ];

      track("form_submitted", {
        service: data.get("servicio"),
        city: data.get("ciudad")
      });

      status.textContent = "Abriremos WhatsApp con tu información. Revisa el mensaje y envíalo.";
      window.open(whatsappUrl(lines.join("\n")), "_blank", "noopener");
    });
  }

  function initYear() {
    const year = $("#currentYear");
    if (year) year.textContent = String(new Date().getFullYear());
  }

  window.addEventListener("load", () => {
    window.setTimeout(() => $("#pageLoader")?.classList.add("is-hidden"), 520);
  });

  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initMenu();
    initNavigationAnimation();
    initReveal();
    initServiceLinks();
    initTrackedLinks();
    initPrivacyDialog();
    initLeadForm();
    initYear();
  });
})();
