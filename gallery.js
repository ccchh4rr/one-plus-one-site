(() => {
  const viewer = document.querySelector(".photo-viewer");
  if (!viewer?.showModal) return;
  const scroll = viewer.querySelector(".photo-scroll");
  const image = viewer.querySelector("#photo-full");
  const zoom = viewer.querySelector("#photo-zoom");
  let photos = [];
  let index = 0;
  let touch;

  function setZoom(enabled) {
    zoom.setAttribute("aria-pressed", String(enabled));
    zoom.textContent = enabled ? "查看全图" : "放大细节";
    scroll.classList.toggle("zoomed", enabled);
    if (enabled) {
      const fit = Math.min(scroll.clientWidth / image.naturalWidth, scroll.clientHeight / image.naturalHeight);
      image.style.width = Math.round(image.naturalWidth * Math.max(1, fit * 2)) + "px";
    } else {
      image.style.width = "";
    }
    scroll.scrollLeft = (scroll.scrollWidth - scroll.clientWidth) / 2;
    scroll.scrollTop = (scroll.scrollHeight - scroll.clientHeight) / 2;
  }

  function show(position) {
    index = (position + photos.length) % photos.length;
    const link = photos[index];
    const title = link.querySelector("img").alt;
    setZoom(false);
    zoom.disabled = true;
    image.alt = title;
    image.src = link.href;
    viewer.querySelector("#photo-heading").textContent = title;
    viewer.querySelector("#photo-caption").textContent = link.dataset.caption;
    viewer.querySelector("#photo-number").textContent = (index + 1) + " / " + photos.length;
    const source = document.getElementById(link.dataset.credit);
    const credit = viewer.querySelector("#photo-credit");
    if (source) {
      credit.replaceChildren("图片来源 · ", ...Array.from(source.childNodes, node => node.cloneNode(true)));
    } else {
      const details = document.createElement("a");
      details.href = "index.html#" + link.dataset.credit;
      details.target = "_blank";
      details.rel = "noopener";
      details.textContent = "查看图片作者、来源与许可 ↗";
      credit.replaceChildren(details);
    }
  }

  function open(links, city, position) {
    photos = links;
    viewer.querySelector("#photo-city").textContent = city;
    show(position);
    viewer.showModal();
  }

  document.addEventListener("click", event => {
    const link = event.target.closest(".city-gallery a[data-credit]");
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const city = link.closest("[data-city]").dataset.city;
    const links = [...document.querySelectorAll(".city-gallery a[data-credit]")]
      .filter(item => item.closest("[data-city]").dataset.city === city);
    open(links, city, links.indexOf(link));
  });
  document.querySelectorAll(".city-gallery a").forEach(link => link.setAttribute("aria-haspopup", "dialog"));
  image.addEventListener("load", () => {
    image.classList.toggle("vertical-photo", image.naturalHeight > image.naturalWidth);
    zoom.disabled = false;
  });
  image.addEventListener("error", () => {
    image.alt = "暂时无法加载大图，可点击下方图片来源。";
  });
  zoom.addEventListener("click", () => setZoom(!scroll.classList.contains("zoomed")));
  const close = viewer.querySelector("#photo-close");
  close.addEventListener("click", () => viewer.close());
  // A quick tap following a swipe can lack a synthesized click on touch screens.
  close.addEventListener("touchend", event => {
    const point = event.changedTouches[0];
    if (event.touches.length || document.elementFromPoint(point.clientX, point.clientY) !== close) return;
    event.preventDefault();
    viewer.close();
  }, { passive: false });
  viewer.querySelector("#photo-prev").addEventListener("click", () => show(index - 1));
  viewer.querySelector("#photo-next").addEventListener("click", () => show(index + 1));
  viewer.addEventListener("click", event => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener("keydown", event => {
    if (event.target === scroll && scroll.classList.contains("zoomed")) return;
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      show(index + (event.key === "ArrowRight" ? 1 : -1));
    }
  });
  scroll.addEventListener("touchstart", event => {
    touch = !scroll.classList.contains("zoomed") && event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  scroll.addEventListener("touchend", event => {
    if (!touch) return;
    const dx = event.changedTouches[0].clientX - touch.clientX;
    const dy = event.changedTouches[0].clientY - touch.clientY;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) show(index + (dx < 0 ? 1 : -1));
    touch = null;
  });
})();
