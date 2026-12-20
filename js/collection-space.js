/* 《草木生印》我的收藏 2.5D 空间模块 */
const collectionSpace = (() => {
  const root = document.getElementById("collection-grid");
  const shell = document.querySelector("#collection .collection-space-shell");
  if (!root || !shell) return;

  const state = {
    plants: [],
    panX: 0, panY: 0, zoom: 0,
    rotateX: 0, rotateY: 0,
    dragging: false, moved: false,
    startX: 0, startY: 0, lastX: 0, lastY: 0,
    velocityX: 0, velocityY: 0,
    activeId: null
  };

  const layout = [
    { x: 13, y: 44, z: 150, size: 196, rotate: -12, layer: "front" },
    { x: 30, y: 30, z: -100, size: 132, rotate: 9, layer: "back" },
    { x: 47, y: 49, z: 75, size: 184, rotate: 5, layer: "middle" },
    { x: 66, y: 39, z: -135, size: 148, rotate: -8, layer: "back" },
    { x: 82, y: 55, z: 125, size: 190, rotate: 13, layer: "front" },
    { x: 36, y: 72, z: 15, size: 164, rotate: -5, layer: "middle" },
    { x: 57, y: 24, z: -65, size: 128, rotate: 11, layer: "back" },
    { x: 73, y: 75, z: 55, size: 170, rotate: -10, layer: "middle" },
    { x: 18, y: 76, z: -85, size: 142, rotate: 8, layer: "back" },
    { x: 91, y: 28, z: 25, size: 158, rotate: -14, layer: "middle" },
    { x: 48, y: 79, z: 145, size: 186, rotate: 7, layer: "front" },
    { x: 7, y: 22, z: -145, size: 126, rotate: 10, layer: "back" }
  ];

  const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, char => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  }[char]));

  function ensureDetailPanel() {
    let panel = shell.querySelector(".collection-detail");
    if (panel) return panel;
    panel = document.createElement("div");
    panel.className = "collection-detail";
    panel.setAttribute("aria-hidden", "true");
    panel.innerHTML = `
      <button class="collection-detail-close" type="button" aria-label="关闭植物详情">×</button>
      <div class="collection-detail-visual"><img alt=""></div>
      <div class="collection-detail-copy"></div>`;
    shell.append(panel);
    panel.querySelector(".collection-detail-close").addEventListener("click", closeDetail);
    return panel;
  }

  function updateCamera() {
    const camera = root.querySelector(".collection-space-camera");
    if (!camera) return;
    camera.style.transform =
      `translate3d(${state.panX}px, ${state.panY}px, ${state.zoom}px) ` +
      `rotateX(${state.rotateX}deg) rotateY(${state.rotateY}deg)`;
  }

  function plantMarkup(plant, index) {
    const extra=[[24,54],[63,63],[40,17],[90,77],[51,35],[9,64],[80,40],[33,88],[61,16]];
    const slot=layout[index % layout.length];
    const pos=index<layout.length?slot:{...slot,x:extra[index-12][0],y:extra[index-12][1],size:110,z:-30};
    const img = plant.specimen || plant.image || plant.realImage;
    const position=positions.get(plant.id) || pos;
    const size = pos.size;
    const delay = ((index % 5) * -0.7).toFixed(1);
    const duration = (6.5 + (index % 4) * .8).toFixed(1);
    const depthClass = pos.layer;
    return `
      <button class="collection-plant ${depthClass}" type="button"
        data-plant="${escapeHTML(plant.id)}"
        aria-label="查看${escapeHTML(plant.name)}"
        style="--plant-x:${position.x}%;--plant-y:${position.y}%;--plant-scale:${1200/(1200-pos.z)};--plant-size:${size}px;--plant-rotate:${pos.rotate}deg;--float-delay:${delay}s;--float-duration:${duration}s;z-index:${Math.round(pos.z + 200)}">
        <img src="${escapeHTML(img)}" alt="${escapeHTML(plant.name)}" draggable="false"
          onerror="this.style.opacity='.0';">
      </button>`;
  }

  function renderCollectionSpace(ownedPlants) {
    state.plants = Array.isArray(ownedPlants) ? ownedPlants : [];
    const count = document.getElementById("collection-count");
    const total = document.getElementById("collection-total");
    if (count) count.textContent = state.plants.length;
    if (total) total.textContent = (typeof plants !== "undefined" && Array.isArray(plants)) ? plants.length : 6;

    if (!state.plants.length) {
      root.innerHTML = `
        <div class="collection-empty">
          <p>这里还没有收藏的植物。</p>
          <p>去自然探索中，收集第一株植物，让它们在这里自由生长。</p>
          <button type="button" onclick="showPage('explore')">去探索植物</button>
        </div>`;
      closeDetail();
      return;
    }

    root.innerHTML = `<div class="collection-space-camera">
      ${state.plants.map(plantMarkup).join("")}
    </div>`;
    updateCamera();
    if (state.activeId && !state.plants.some(plant => plant.id === state.activeId)) closeDetail();
  }

  function openDetail(id) {
    const plant = state.plants.find(item => item.id === id);
    if (!plant) return;
    state.activeId = id;
    root.querySelectorAll(".collection-plant").forEach(button => {
      const selected = button.dataset.plant === id;
      button.classList.toggle("is-selected", selected);
      button.classList.toggle("is-muted", !selected);
    });

    const panel = ensureDetailPanel();
    const image = panel.querySelector(".collection-detail-visual img");
    image.src = plant.specimen || plant.image || plant.realImage || "";
    image.alt = `${plant.name}植物主体`;
    const copy = panel.querySelector(".collection-detail-copy");
    copy.innerHTML = `
      <p class="eyebrow">${escapeHTML((plant.english || "").toUpperCase())} · ${escapeHTML(plant.category || "植物标本")}</p>
      <h2>${escapeHTML(plant.name)}</h2>
      <h3>形态特征</h3>
      <p>${escapeHTML([plant.form, plant.description].filter(Boolean).join(" "))}</p>
      <h3>生长环境</h3>
      <p>${escapeHTML(plant.habitat || "暂无生长环境资料。")}</p>
      <h3>拓染观察</h3>
      <p>${escapeHTML(plant.printFeature || plant.observe || "暂无拓染观察资料。")}</p>
      <h3>拓染小记</h3>
      <p>${escapeHTML(plant.tip || "暂无拓染小记。")}</p>
      <div class="collection-detail-actions">
        <button class="primary" type="button" data-action="toggle">${isCollected(id) ? "取消收藏" : "加入收藏"}</button>
        <button type="button" data-action="workshop">带入拓染工坊 ↗</button>
      </div>`;
    panel.classList.add("is-open");
    panel.setAttribute("aria-hidden", "false");
    panel.querySelector('[data-action="toggle"]').addEventListener("click", () => {
      if (typeof window.toggleCollect === "function") window.toggleCollect(id);
      closeDetail();
    }, { once: true });
    panel.querySelector('[data-action="workshop"]').addEventListener("click", () => {
      closeDetail(); if (typeof window.takePlant === "function") window.takePlant(id);

    }, { once: true });
  }

  function closeDetail() {
    state.activeId = null;
    const panel = shell.querySelector(".collection-detail");
    if (panel) {
      panel.classList.remove("is-open");
      panel.setAttribute("aria-hidden", "true");
    }
    root.querySelectorAll(".collection-plant").forEach(button => {
      button.classList.remove("is-selected", "is-muted");
    });
  }

  const positions = new Map();
  let plantDrag = null;
  root.addEventListener("pointerdown", event => {
    const button = event.target.closest(".collection-plant");
    if (!button || !event.isPrimary || event.button !== 0) return;
    state.moved = false;
    plantDrag = { button, pointer: event.pointerId, x: event.clientX, y: event.clientY,
      left: parseFloat(button.style.getPropertyValue("--plant-x")),
      top: parseFloat(button.style.getPropertyValue("--plant-y")) };
    button.setPointerCapture(event.pointerId);
  });
  root.addEventListener("pointermove", event => {
    if (!plantDrag || plantDrag.pointer !== event.pointerId) return;
    const {button,x,y,left,top}=plantDrag;
    const dx=event.clientX-x, dy=event.clientY-y;
    if (!state.moved && Math.hypot(dx,dy)<6) return;
    state.moved=true;
    const rect=button.parentElement.getBoundingClientRect();
    const clamp=value=>Math.min(97,Math.max(3,value));
    const pos={x:clamp(left+100*dx/rect.width), y:clamp(top+100*dy/rect.height)};
    positions.set(button.dataset.plant,pos);
    button.style.setProperty("--plant-x",pos.x+"%");
    button.style.setProperty("--plant-y",pos.y+"%");
  });
  root.addEventListener("lostpointercapture",event=>{
    if (plantDrag?.pointer===event.pointerId) plantDrag=null;
  });
  root.addEventListener("click", event => {
    const plantButton = event.target.closest(".collection-plant");
    if (!plantButton || (event.detail && state.moved)) return;
    openDetail(plantButton.dataset.plant);
  });

  root.addEventListener("pointerdown", event => {
    if (event.button !== 0 || event.target.closest("button")) return;
    state.dragging = true;
    state.moved = false;
    state.startX = state.lastX = event.clientX;
    state.startY = state.lastY = event.clientY;
    root.classList.add("is-dragging");
    root.setPointerCapture?.(event.pointerId);
  });

  root.addEventListener("pointermove", event => {
    if (!state.dragging) return;
    const dx = event.clientX - state.lastX;
    const dy = event.clientY - state.lastY;
    if (Math.abs(event.clientX - state.startX) + Math.abs(event.clientY - state.startY) > 5) state.moved = true;
    state.panX += dx;
    state.panY += dy;
    state.velocityX = dx;
    state.velocityY = dy;
    state.rotateY = Math.max(-8, Math.min(8, state.rotateY + dx * .012));
    state.rotateX = Math.max(-6, Math.min(6, state.rotateX - dy * .009));
    state.lastX = event.clientX;
    state.lastY = event.clientY;
    updateCamera();
  });

  function stopDrag() {
    if (!state.dragging) return;
    state.dragging = false;
    root.classList.remove("is-dragging");
    if (state.moved) {
      const glide = () => {
        state.velocityX *= .9;
        state.velocityY *= .9;
        if (Math.abs(state.velocityX) + Math.abs(state.velocityY) < .35) {
          state.velocityX = state.velocityY = 0;
          return;
        }
        state.panX += state.velocityX;
        state.panY += state.velocityY;
        updateCamera();
        requestAnimationFrame(glide);
      };
      requestAnimationFrame(glide);
      window.setTimeout(() => { state.moved = false; }, 100);
    }
  }
  root.addEventListener("pointerup", stopDrag);
  root.addEventListener("pointercancel", stopDrag);
  root.addEventListener("lostpointercapture", stopDrag);

  root.addEventListener("wheel", event => {
    if (state.activeId) return;
    event.preventDefault();
    state.zoom = Math.max(-260, Math.min(360, state.zoom + (event.deltaY < 0 ? 34 : -34)));
    updateCamera();
  }, { passive: false });

  // 鼠标轻微移动带来很克制的视角回应，不与拖动手势冲突。
  root.addEventListener("pointermove", event => {
    if (plantDrag || state.dragging || event.pointerType === "touch" || state.activeId) return;
    const bounds = root.getBoundingClientRect();
    const nx = (event.clientX - bounds.left) / bounds.width - .5;
    const ny = (event.clientY - bounds.top) / bounds.height - .5;
    state.rotateY = nx * 3.2;
    state.rotateX = -ny * 2.4;
    updateCamera();
  });

  window.addEventListener("keydown", event => {
    if (event.key === "Escape" && state.activeId) closeDetail();
  });

  return renderCollectionSpace;
})();