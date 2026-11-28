(() => {
  "use strict";

  const toggle = document.querySelector(".menu-toggle");
  const navigation = document.querySelector(".site-nav");
  const compact = window.matchMedia("(max-width: 760px)");

  function setMenu(open, restoreFocus = false) {
    toggle.hidden = !compact.matches;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "Cerrar" : "Menú";
    navigation.hidden = compact.matches && !open;
    if (restoreFocus) toggle.focus();
  }

  setMenu(false);
  compact.addEventListener("change", () => setMenu(false));
  toggle.addEventListener("click", () => setMenu(navigation.hidden));
  navigation.addEventListener("click", (event) => {
    const link = event.target.closest("a");
    if (!link || !compact.matches) return;
    setMenu(false);
    const section = document.getElementById(link.hash.slice(1));
    if (section) {
      section.setAttribute("tabindex", "-1");
      section.focus({ preventScroll: true });
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && compact.matches && !navigation.hidden) {
      setMenu(false, true);
    }
  });

  const pointer = window.matchMedia("(hover: hover) and (pointer: fine)");

  const motionAllowed = window.matchMedia("(prefers-reduced-motion: no-preference)");
  const quickMenu = document.querySelector(".quick-menu");
  const drawer = document.querySelector(".quick-drawer");
  const header = document.querySelector(".site-header");

  if (typeof drawer.showModal === "function" && "IntersectionObserver" in window) {
    const headerObserver = new IntersectionObserver(([entry]) => {
      quickMenu.hidden = entry.isIntersecting && !drawer.open;
    });
    headerObserver.observe(header);

    const defaultLocation = drawer.querySelector("[aria-current]")?.dataset.menuSection || "#inicio";

    function markDrawerLocation() {
      let current = defaultLocation;
      if (current === "#inicio") {
        for (const section of document.querySelectorAll("main > section[id], footer[id]")) {
          if (section.getBoundingClientRect().top <= window.innerHeight * 0.4) current = `#${section.id}`;
        }
      }
      for (const link of drawer.querySelectorAll(".drawer-list a")) {
        if ((link.dataset.menuSection || link.hash) === current) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      }
    }

    quickMenu.addEventListener("click", () => {
      markDrawerLocation();
      drawer.showModal();
      drawer.querySelector("button").focus();
    });
    drawer.addEventListener("click", (event) => {
      const link = event.target.closest("a");
      if (link) {
        drawer.close();
        const section = document.getElementById(link.hash.slice(1));
        if (section) {
          section.setAttribute("tabindex", "-1");
          section.focus({ preventScroll: true });
        }
        return;
      }
      if (event.target !== drawer) return;
      const bounds = drawer.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom) drawer.close();
    });
    drawer.addEventListener("close", () => {
      quickMenu.hidden = header.getBoundingClientRect().bottom > 0;
    });
  }

  if ("IntersectionObserver" in window && motionAllowed.matches) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        if (motionAllowed.matches) entry.target.classList.add("arrive");
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.25 });
    const sections = [
      ".intro h2", ".intro-aside", ".work-heading h2", ".work-item",
      ".contact h2", ".contact p",
      ".contact-actions", ".footer-line", ".profile-copy", ".profile-portrait",
      ".profile-method article", ".profile-case > div",
    ].join(", ");
    for (const target of document.querySelectorAll(sections)) {
      revealObserver.observe(target);
    }
  }

  for (const button of document.querySelectorAll(".hero-next, .round-control, .site-nav a")) {
    const surface = button.querySelector(".round-surface");
    const label = button.querySelector(".round-label, .nav-label") || button.querySelector("span");
    const reset = () => {
      if (surface) surface.style.translate = "";
      label.style.translate = "";
    };

    button.addEventListener("pointermove", (event) => {
      if (event.pointerType === "touch" || !pointer.matches || !motionAllowed.matches) return;
      const rect = button.getBoundingClientRect();
      const x = (event.clientX - rect.left - rect.width / 2) / rect.width;
      const y = (event.clientY - rect.top - rect.height / 2) / rect.height;
      if (surface) surface.style.translate = `${x * 26}px ${y * 26}px`;
      label.style.translate = `${x * (surface ? 38 : 10)}px ${y * (surface ? 38 : 8)}px`;
    });
    button.addEventListener("pointerleave", reset);
    button.addEventListener("pointercancel", reset);
    button.addEventListener("blur", reset);
    pointer.addEventListener("change", reset);
    motionAllowed.addEventListener("change", reset);
  }

  const cursorDevice = window.matchMedia("(min-width: 761px) and (hover: hover) and (pointer: fine)");
  let wheelScroll;

  function updateWheelScroll() {
    const enabled = motionAllowed.matches && cursorDevice.matches;
    if (enabled && !wheelScroll && typeof window.Lenis === "function") {
      wheelScroll = new window.Lenis({ autoRaf: true, smoothWheel: true, lerp: 0.14 });
    } else if (!enabled && wheelScroll) {
      wheelScroll.destroy();
      wheelScroll = undefined;
    }
  }

  cursorDevice.addEventListener("change", updateWheelScroll);
  motionAllowed.addEventListener("change", updateWheelScroll);
  updateWheelScroll();

  const catalog = document.querySelector(".catalog");
  if (catalog) {
    const controls = catalog.querySelector(".catalog-controls");
    const status = catalog.querySelector(".catalog-status");
    const projects = Array.from(catalog.querySelectorAll("a[data-project]"));
    const filters = Array.from(controls.querySelectorAll("[data-filter]"));
    const views = Array.from(controls.querySelectorAll("[data-view]"));

    function filterProjects(filter) {
      let visible = 0;
      for (const project of projects) {
        const matches = filter === "todos" || project.dataset.category.split(" ").includes(filter);
        project.hidden = !matches;
        if (matches) visible++;
      }
      for (const control of filters) {
        control.setAttribute("aria-pressed", String(control.dataset.filter === filter));
      }
      status.textContent = visible === 1 ? "1 proyecto" : `${visible} proyectos`;
    }

    for (const button of filters) {
      button.addEventListener("click", () => filterProjects(button.dataset.filter));
    }
    for (const button of views) {
      button.addEventListener("click", () => {
        catalog.dataset.layout = button.dataset.view;
        for (const control of views) {
          control.setAttribute("aria-pressed", String(control === button));
        }
      });
    }
    filterProjects("todos");
    controls.hidden = false;
    status.hidden = false;
  }

  const work = document.querySelector(".work-list");
  const preview = work?.parentElement.querySelector(".work-preview[hidden]");
  if (work && preview) {
    const cursorProject = document.createElement("div");
    cursorProject.className = "pointer-project";
    cursorProject.setAttribute("aria-hidden", "true");
    const cursorArt = preview.cloneNode(true);
    cursorArt.hidden = false;
    const cursorLabel = document.createElement("span");
    cursorLabel.className = "pointer-project-label";
    cursorLabel.textContent = "Ver";
    const cursorFrame = document.createElement("div");
    cursorFrame.className = "pointer-project-frame";
    cursorFrame.append(cursorArt, cursorLabel);
    cursorProject.append(cursorFrame);
    document.body.append(cursorProject);

    let cursorRow;

    function hideCursorProject() {
      cursorRow = undefined;
      cursorProject.classList.remove("is-visible");
    }

    work.addEventListener("pointermove", (event) => {
      const row = event.target.closest("a[data-project]");
      if (!row || catalog?.dataset.layout === "grid" || event.pointerType === "touch" || !cursorDevice.matches || !motionAllowed.matches) {
        hideCursorProject();
        return;
      }
      cursorRow = row;
      cursorArt.dataset.current = row.dataset.project;
      cursorProject.classList.add("is-visible");

      cursorFrame.style.transform = `translate3d(${event.clientX}px,${event.clientY}px,0)`;
    });
    for (const type of ["pointerleave", "pointercancel", "click", "keydown"]) {
      work.addEventListener(type, hideCursorProject);
    }
    catalog?.querySelector(".catalog-controls").addEventListener("click", hideCursorProject);
    window.addEventListener("scroll", () => {
      if (cursorRow && !cursorRow.matches(":hover")) hideCursorProject();
    }, { passive: true });
    cursorDevice.addEventListener("change", hideCursorProject);
    motionAllowed.addEventListener("change", hideCursorProject);
  }


  const inquiry = document.querySelector(".inquiry-form");
  if (inquiry) {
    const fields = ["nombre", "correo", "organizacion", "tipo", "mensaje"];
    const required = fields.map((name) => inquiry.elements.namedItem(name)).filter((field) => field.required);
    const whatsapp = document.querySelector(".inquiry-aside a[href^='https://wa.me/']");

    for (const field of required) {
      field.addEventListener("input", () => field.setCustomValidity(""));
    }
    inquiry.addEventListener("submit", (event) => {
      event.preventDefault();
      for (const field of required) {
        field.setCustomValidity(field.value.trim() ? "" : "Completa este campo.");
      }
      if (!inquiry.reportValidity()) return;

      const values = new FormData(inquiry);
      const details = Object.fromEntries(fields.map((name) => [name, values.get(name).trim()]));
      const message = [
        `Hola, Samuel. Soy ${details.nombre}.`,
        `Correo: ${details.correo}`,
        details.organizacion && `Organización: ${details.organizacion}`,
        details.tipo && `Tipo de proyecto: ${details.tipo}`,
        details.mensaje,
      ].filter(Boolean).join("\n\n");
      const url = new URL(whatsapp.href);
      url.searchParams.set("text", message);
      window.location.assign(url.href);
    });
    inquiry.hidden = false;
  }

  const wipe = document.querySelector(".section-wipe");
  const wipeShape = "polygon(0 0,100% 0,100% 100%,0 100%)";
  let activeWipe;

  function stopWipe() {
    activeWipe?.cancel();
    activeWipe = undefined;
    wipe.hidden = true;
  }

  window.addEventListener("popstate", stopWipe);
  document.addEventListener("click", async (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    stopWipe();
    if (link.classList.contains("skip-link") || event.detail === 0 || !motionAllowed.matches ||
        typeof wipe.animate !== "function") return;
    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;

    event.preventDefault();
    wipe.hidden = false;
    const enter = wipe.animate([
      { clipPath: "polygon(0 100%,100% 100%,100% 100%,0 100%)" },
      { clipPath: wipeShape },
    ], { duration: 200, easing: "cubic-bezier(.23,1,.32,1)", fill: "both" });
    activeWipe = enter;
    try {
      await enter.finished;
    } catch {
      return;
    }

    if (location.hash !== link.hash) history.pushState(null, "", link.hash);
    target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
    if (wheelScroll) wheelScroll.scrollTo(target, { immediate: true, force: true });
    else target.scrollIntoView({ block: "start", behavior: "instant" });
    const leave = wipe.animate([
      { clipPath: wipeShape },
      { clipPath: "polygon(0 0,100% 0,100% 0,0 0)" },
    ], { duration: 340, easing: "cubic-bezier(.23,1,.32,1)", fill: "both" });
    activeWipe = leave;
    enter.cancel();
    try {
      await leave.finished;
    } catch {
      return;
    }
    stopWipe();
  });
})();
