(() => {
  const viewer = document.querySelector(".photo-viewer");
  if (!viewer?.showModal) return;
  const scroll = viewer.querySelector(".photo-scroll");
  let image = viewer.querySelector("#photo-full");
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

  const status = viewer.querySelector("#photo-status");
  const map = viewer.querySelector("#photo-map");
  // Some photo titles describe the view or an exhibit, not a searchable place.
  const locations = {
    "夫子庙夜景": "夫子庙", "大运河全景": "京杭大运河苏州段", "太湖远眺": "宝界山",
    "何园船厅": "何园", "滨海湿地": "中华麋鹿园", "花街夜景": "欧风花街",
    "云龙湖·小南湖": "云龙湖小南湖", "汉兵马俑": "汉兵马俑博物馆",
    "狮子山汉墓金缕玉衣": "徐州博物馆", "钟楼与谯楼": "南通钟楼",
    "黄海日出": "连云港海滨", "连岛海滨": "连岛景区", "金山慈寿塔": "金山寺",
    "凤城河·桃园": "凤城河桃园", "骆马湖落日": "骆马湖", "泗阳·泗水阁": "泗阳泗水阁",
  };
  let city;
  let request = 0;
  const cache = new Map();

  function load(photo, priority) {
    let frame = cache.get(photo.full);
    if (!frame) {
      frame = new Image();
      frame.alt = city + " · " + photo.title;
      frame.draggable = false;
      frame.fetchPriority = priority;
      frame.src = photo.full;
      cache.set(photo.full, frame);
    } else if (priority === "high") {
      frame.fetchPriority = priority;
    }
    return frame;
  }

  async function show(position) {
    const ticket = ++request;
    index = (position + photos.length) % photos.length;
    const photo = photos[index];
    setZoom(false);
    zoom.disabled = true;
    scroll.setAttribute("aria-busy", "true");
    status.textContent = "正在加载大图…";
    viewer.querySelector("#photo-heading").textContent = photo.title;
    viewer.querySelector("#photo-caption").textContent = photo.caption;
    viewer.querySelector("#photo-number").textContent = (index + 1) + " / " + photos.length;
    const spot = locations[photo.title] || photo.title;
    const query = spot.includes(city) ? spot : city + spot;
    map.href = "https://map.baidu.com/search/" + encodeURIComponent(query) + "/";
    map.textContent = "看" + spot + "地图 ↗";
    const source = document.getElementById(photo.credit);
    const credit = viewer.querySelector("#photo-credit");
    if (source) {
      credit.replaceChildren("图片来源 · ", ...Array.from(source.childNodes, node => node.cloneNode(true)));
    } else {
      const details = document.createElement("a");
      details.href = "index.html#" + photo.credit;
      details.target = "_blank";
      details.rel = "noopener";
      details.textContent = "查看图片作者、来源与许可 ↗";
      credit.replaceChildren(details);
    }

    const frame = load(photo, "high");
    for (const delta of [-1, 1]) {
      load(photos[(index + delta + photos.length) % photos.length], "low");
    }
    try {
      await frame.decode();
      if (ticket !== request) return;
      frame.className = frame.naturalHeight > frame.naturalWidth ? "vertical-photo" : "";
      frame.id = "photo-full";
      image.replaceWith(frame);
      image = frame;
      zoom.disabled = false;
      status.textContent = "";
    } catch {
      if (ticket !== request) return;
      cache.delete(photo.full);
      preview(photo.thumb, photo.title);
      status.textContent = "大图加载失败，请稍后重试";
    }
    scroll.setAttribute("aria-busy", "false");
  }

  function preview(src, title) {
    const thumb = new Image();
    thumb.id = "photo-full";
    thumb.alt = title;
    thumb.draggable = false;
    thumb.src = src;
    image.replaceWith(thumb);
    image = thumb;
  }

  document.addEventListener("click", event => {
    const link = event.target.closest(".destination-gallery, .city-gallery a[data-credit]");
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    city = link.closest("[data-city]").dataset.city;
    photos = tripPhotos[city];
    let position;
    if (link.classList.contains("destination-gallery")) {
      position = Number(event.target.closest("[data-index]")?.dataset.index || 0);
    } else {
      // The itinerary can spread a city's photographs over several days.
      const links = [...document.querySelectorAll(".city-gallery a[data-credit]")]
        .filter(item => item.closest("[data-city]").dataset.city === city);
      photos = links.map(item => tripPhotos[city].find(photo => photo.credit === item.dataset.credit));
      position = links.indexOf(link);
    }
    const thumb = link.querySelectorAll("img")[position] || link.querySelector("img");
    preview(thumb.currentSrc || photos[position].thumb, photos[position].title);
    viewer.querySelector("#photo-city").textContent = city;
    viewer.showModal();
    show(position);
  });
  viewer.addEventListener("close", () => {
    if (viewer.open) return;
    ++request;
    cache.clear();
    setZoom(false);
    touch = null;
  });

  let drag;
  scroll.addEventListener("pointerdown", event => {
    if (event.pointerType !== "mouse" || event.button !== 0 || !scroll.classList.contains("zoomed")) return;
    event.preventDefault();
    scroll.setPointerCapture(event.pointerId);
    scroll.classList.add("dragging");
    drag = { x: event.clientX, y: event.clientY, left: scroll.scrollLeft, top: scroll.scrollTop };
  });
  scroll.addEventListener("pointermove", event => {
    if (!drag || !scroll.hasPointerCapture(event.pointerId)) return;
    scroll.scrollTo(drag.left + drag.x - event.clientX, drag.top + drag.y - event.clientY);
  });
  scroll.addEventListener("lostpointercapture", () => {
    drag = null;
    scroll.classList.remove("dragging");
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
