const STORAGE_KEY = "shiyewuyu-collected-v1";
let collected = [];
try {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  if (Array.isArray(saved)) collected = saved;
} catch { /* Storage can be disabled in embedded browsers. */ }

function showPage(id) {
  const target = document.getElementById(id);
  if (!target || !target.classList.contains("page")) return;
  document.querySelectorAll(".page").forEach(page => {
    page.classList.toggle("active", page === target);
  });
  gardenSound.page(id);
  if (id === "explore" && !gardenSlots[0].dataset.plant) gardenZone(0);
  renderAll();
  window.scrollTo({top:0,behavior:"smooth"});
}
function saveCollected() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(collected)); } catch { /* keep session state */ }
  renderAll();
}
function isCollected(id) { return collected.includes(id); }

const search = document.getElementById("guide-search");
const filters = document.getElementById("guide-filters");
const guideGrid = document.getElementById("guide-grid");
let category = "全部";
for (const label of ["全部", ...new Set(plants.map(p => p.category))]) {
  const button = document.createElement("button");
  button.textContent = label;
  button.addEventListener("click", () => {
    category = label;
    renderGuide();
  });
  filters.append(button);
}
search.addEventListener("input", renderGuide);
guideGrid.addEventListener("click", event => {
  if (event.target.closest("button")) return;
  const card = event.target.closest("[data-plant]");
  if (card) showSpecimen(card.dataset.plant);
});

function renderGuide() {
  const query = search.value.trim().toLowerCase();
  const matches = plants.filter(p =>
    (category === "全部" || p.category === category) &&
    [p.name, p.english, p.gardenName, p.scientific].some(name => name?.toLowerCase().includes(query))
  );
  for (const button of filters.children) {
    button.setAttribute("aria-pressed", button.textContent === category);
  }
  document.getElementById("guide-count").textContent = matches.length + " 种植物";
  guideGrid.innerHTML = matches.length
    ? matches.map(p => cardHTML(p, "guide")).join("")
    : '<div class="empty">没有找到匹配的植物。<br><button class="primary" onclick="resetGuide()">显示全部植物</button></div>';
}

function resetGuide() {
  search.value = "";
  category = "全部";
  renderGuide();
  search.focus();
}

const smallArt = matchMedia("(pointer:coarse), (max-width:1100px)");
function assetRoot(){ return smallArt.matches ? "assets/mobile/" : "assets/light/"; }
function thumbnail(path) {
  return path.replace("assets/images/", assetRoot()).replace(/\.png$/, ".webp");
}

function cardHTML(plant, mode) {
  const collectedAlready = isCollected(plant.id);
  const collectButton = mode === "collection" ? `<button class="collect" onclick="takePlant('${plant.id}')">带入工坊</button>` :
    `<button class="collect" aria-pressed="${collectedAlready}" onclick="toggleCollect('${plant.id}')">${collectedAlready ? "取消收藏" : "＋ 收藏"}</button>`;
  return `<article class="plant-card" data-plant="${plant.id}">
  <div class="plant-visual">
  <img loading="lazy" decoding="async" src="${thumbnail(plant.specimen)}" alt="${plant.name}">
</div>
    <h3>${plant.name}</h3><div class="latin">${plant.english} · ${plant.category}</div>
    <p>${plant.description}</p>
    <div class="card-actions">
      <button onclick="${mode === "guide" ? "showSpecimen" : "openPlant"}('${plant.id}')">查看详情</button>${collectButton}
    </div>
  </article>`;
}
function renderAll() {
  const activePage = document.querySelector(".page.active")?.id;
  if (activePage === "explore") document.getElementById("explore-grid").innerHTML = plants.map(p=>cardHTML(p,"explore")).join("");
  if (activePage === "guide") renderGuide();
  const owned = plants.filter(p=>isCollected(p.id));
  document.getElementById("nav-count").textContent = owned.length;
  if (activePage === "collection") collectionSpace(owned);

  // 同步花园右下角的收藏进度
  const gardenLink = document.querySelector(".garden-collection-link");
  if (gardenLink) {
    gardenLink.innerHTML = `我的收藏 <strong>${owned.length} / ${plants.length}</strong>`;
  }

  // 给已经收集的植物添加状态类，供 CSS 显示收藏标记
  document.querySelectorAll(".garden-plant").forEach(button => {
    const plantClass = [...button.classList].find(name =>
      name.startsWith("garden-") && name !== "garden-plant"
    );
    if (!plantClass) return;

    const plantId = button.dataset.plant || plantClass.replace("garden-", "");
    button.classList.toggle("is-collected", isCollected(plantId));
  });
}
function toggleCollect(id) {
  collected = isCollected(id) ? collected.filter(x=>x!==id) : [...collected,id];
  saveCollected();
}
function openPlant(id) {
  const p = plants.find(item=>item.id===id);
  document.getElementById("dialog-content").innerHTML = `
  <div class="dialog-symbol">
  <img src="${p.image}" alt="${p.name}">
</div>

<div class="real-plant">
  <p class="eyebrow">${p.illustrated ? "BOTANICAL ILLUSTRATION" : "REAL BOTANICAL SPECIMEN"}</p>
  <img src="${p.realImage}" alt="${p.name}形态参考">
</div>
    <p class="eyebrow">${p.english.toUpperCase()} · ${p.category}</p>
    <h2>${p.name}</h2>
    <h3>形态特征</h3><p class="dialog-copy">${p.form} ${p.description}</p>
    <h3>生长环境</h3><p class="dialog-copy">${p.habitat}</p>
    <h3>拓染观察</h3><p class="dialog-copy">${p.printFeature}</p>
    <h3>拓染小记</h3><p class="dialog-copy">${p.tip}</p>
    <button class="primary" onclick="toggleCollect('${p.id}'); openPlant('${p.id}')">${isCollected(p.id) ? "取消收藏" : "收集到采集篮"}</button>
    <button class="secondary" onclick="closePlantDialog(); showSpecimen('${id}')">翻阅图鉴</button>
    <button class="primary" onclick="collectAndGo('${id}')">${isCollected(id) ? "选材去拓染 →" : "收集并去拓染 →"}</button>`;
  const dialog = document.getElementById("plant-dialog");
  if (!dialog.open) {
    gardenSound.discover();
    dialog.showModal();
    dialog.scrollTop = 0;
  }
}
function closePlantDialog() { document.getElementById("plant-dialog").close(); }
document.getElementById("plant-dialog").addEventListener("click", event => {
  if (event.target.id === "plant-dialog") closePlantDialog();
});
renderAll();

(function initDeskLeafSweep() {
  const scene = document.querySelector(".desk-scene");
  const layer = document.getElementById("desk-leaf-layer");
  if (!scene || !layer) return;

  const pieces = Array.from(layer.querySelectorAll(".leaf-piece"), element => ({
    element, x: 0, y: 0, angle: 0
  }));

  const entries = [...scene.querySelectorAll(".desk-entry")];
  scene.classList.add("exploring");
  const clamp = (value, limit) => Math.max(-limit, Math.min(limit, value));

  // Anchor a portion of the original scattering to the actual button boxes.
  // This keeps the pile centred when the three entries wrap or turn sideways.
  function coverEntries() {
    const rect = layer.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const slots = entries.map(e=>e.getBoundingClientRect());
    const anchors = pieces.filter(({element}) => parseFloat(element.style.getPropertyValue("--y")) < 48).slice(0,33);
    anchors.forEach(({element},i)=>{
      if (!smallArt.matches) {
        element.style.removeProperty("left");
        element.style.removeProperty("top");
        return;
      }
      const box = slots[i%slots.length];
      const t = Math.floor(i/slots.length);
      element.style.left = (box.left-rect.left+box.width*(.5+((t*7)%11-5)*.075))+"px";
      element.style.top = (box.top-rect.top+box.height*(.5+.38*Math.sin(4.1*i)))+"px";
    });
  }
  coverEntries();
  if (window.ResizeObserver) new ResizeObserver(coverEntries).observe(layer);
  else window.addEventListener("resize",coverEntries);
  let contact, lastTap, suppressUntil = 0;
  const note = scene.querySelector(".desk-note");
  if (navigator.maxTouchPoints) note.textContent = "滑过花叶发现入口 · 双击空白处复位";
  scene.addEventListener("pointerdown", e => {
    if (e.pointerType === "mouse" || !e.isPrimary) return;
    contact = { id:e.pointerId, x:e.clientX, y:e.clientY, moved:false };
    suppressUntil = 0;
  });
  scene.addEventListener("pointercancel", () => { contact = null; });
  scene.addEventListener("pointerup", e => {
    if (!contact || contact.id !== e.pointerId) return;
    if (contact.moved) {
      suppressUntil = performance.now()+450;
      lastTap = null;
    } else if (!e.target.closest("button,a")) {
      if (lastTap && e.timeStamp-lastTap.timeStamp < 350 &&
          Math.hypot(e.clientX-lastTap.clientX,e.clientY-lastTap.clientY)<32) {
        resetDesk(); lastTap = null;
      } else lastTap = e;
    }
    contact = null;
  });
  scene.addEventListener("click", e => {
    if (e.detail && performance.now()<suppressUntil) {
      e.preventDefault(); e.stopImmediatePropagation();
    }
  },true);
  scene.addEventListener("pointermove", event => {
    if (event.pointerType !== "mouse") {
      if (!contact || contact.id !== event.pointerId) return;
      if (!contact.moved && Math.hypot(event.clientX-contact.x,event.clientY-contact.y)<6) return;
      contact.moved = true;
    }
    for (const entry of entries) {
      const box = entry.getBoundingClientRect();
      if ((Math.abs(event.clientX - box.left - box.width / 2) < box.width / 2 + (event.pointerType==="touch" ? 0 : 45) &&
           Math.abs(event.clientY - box.top - box.height / 2) < (event.pointerType === "touch" ? box.height/2+5 : 105))) {
        entry.classList.add("discovered");
      }
    }


    const bounds = layer.getBoundingClientRect();
    const scale = Math.min(1.45, Math.max(1, bounds.width / 1190));
    const radius = Math.min(242 * scale, bounds.width * .36);
    let swept = 0;
    const changed = [];
    for (const piece of pieces) {
      const { element } = piece;
      // Use the destination center so rapid events don't accumulate against a lagging transition.
      const dx = bounds.left + element.offsetLeft + piece.x - event.clientX;
      const dy = bounds.top + element.offsetTop + piece.y - event.clientY;

      const distance = Math.hypot(dx, dy);
      if (distance >= radius || distance < 1) continue;

      const strength = 1 - distance / radius;
      if (strength > .09) swept += strength;
      piece.x = clamp(piece.x + dx / distance * strength * 18 * scale, Math.min(290 * scale, bounds.width * .26));
      piece.y = clamp(piece.y + dy / distance * strength * 14, 186);
      const centerY = element.offsetTop + piece.y;
      const centerX = element.offsetLeft + piece.x;
      const clearance = Math.min(bounds.width * .29, 65 + element.offsetWidth * .42);
      if (centerY > bounds.height * .49 && Math.abs(centerX - bounds.width / 2) < clearance) {
        const side = centerX < bounds.width / 2 ? -1 : 1;
        const gap = clearance - Math.abs(centerX - bounds.width / 2);
        piece.x += side * Math.min(gap, 22 * strength);
      }
      piece.angle = clamp(piece.angle + Math.sign(dx) * strength * 1.4, 18);

      changed.push(piece);
    }
    for (const piece of changed) {
      const element = piece.element;
      element.style.setProperty("--sweep-x", piece.x + "px");
      element.style.setProperty("--sweep-y", piece.y + "px");
      element.style.setProperty("--sweep-rotate", piece.angle + "deg");
    }
    if (swept) gardenSound.sweep(swept,event.clientX,event.clientY,event.timeStamp);
  });

  scene.addEventListener("dblclick", event => {
    if (event.target.closest("button, a")) return;
    resetDesk();
  });
  function resetDesk() {
    entries.forEach(entry => entry.classList.remove("discovered"));

    for (const piece of pieces) {
      piece.x = piece.y = piece.angle = 0;
      piece.element.style.removeProperty("--sweep-x");
      piece.element.style.removeProperty("--sweep-y");
      piece.element.style.removeProperty("--sweep-rotate");
    }
  }
})();



const deskTools = document.querySelectorAll("#home .desk-tool");
document.querySelectorAll(".inner-desk").forEach(desk => {
  deskTools.forEach(tool => desk.prepend(tool.cloneNode(true)));
});





