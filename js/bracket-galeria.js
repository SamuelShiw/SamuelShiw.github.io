const viewer = document.querySelector("#bracket-viewer");

if (viewer && typeof viewer.showModal === "function") {
  const viewport = viewer.querySelector(".bracket-viewer-viewport");
  const image = viewer.querySelector(".bracket-viewer-image");
  const title = viewer.querySelector("#bracket-viewer-title");
  const zoom = viewer.querySelector("[data-capture-zoom]");
  let trigger;

  function setOriginal(original) {
    viewport.toggleAttribute("data-original", original);
    zoom.setAttribute("aria-pressed", String(original));
    viewport.scrollTo(0, 0);
  }

  for (const link of document.querySelectorAll("[data-bracket-capture]")) {
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      event.preventDefault();
      trigger = link;
      const thumbnail = link.querySelector("img");
      title.textContent = link.dataset.bracketCapture;
      image.alt = thumbnail.alt;
      image.width = thumbnail.width;
      image.height = thumbnail.height;
      image.src = link.href;
      setOriginal(false);
      viewer.showModal();
    });
  }

  zoom.addEventListener("click", () => {
    setOriginal(!viewport.hasAttribute("data-original"));
  });

  viewer.addEventListener("click", (event) => {
    if (event.target !== viewer) return;
    const { left, top, right, bottom } = viewer.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) viewer.close();
  });

  viewer.addEventListener("close", () => {
    image.removeAttribute("src");
    trigger?.focus({ preventScroll: true });
  });
}
