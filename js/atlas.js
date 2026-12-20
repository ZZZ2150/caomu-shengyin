const journal = document.getElementById("specimen");
let currentPlant;

function showSpecimen(id) {
  const index = plants.findIndex(p => p.id === id);
  const p = plants[index];
  currentPlant = p;
  const previous = plants[(index + plants.length - 1) % plants.length];
  const next = plants[(index + 1) % plants.length];
  const rank = p.id === "fern" ? "类群" : p.id === "maple" ? "属" : "学名参考";
  journal.innerHTML = `
    <div class="journal-nav">
      <button onclick="showPage('guide')">← 返回植物图鉴</button>
      <button onclick="visitGarden('${id}')">在花园中找它</button>
      <button onclick="showSpecimen('${previous.id}')">上一种 · ${previous.name}</button>
      <button onclick="showSpecimen('${next.id}')">下一种 · ${next.name} →</button>
    </div>
    <header class="profile"><img class="profile-specimen" src="${p.printPartImage || p.specimen}" alt="${p.name}拓染素材：${p.part}">
      <div>
        <p class="eyebrow">植物档案　/　${p.category}</p>
        <h2>${p.name} <em>${p.english}</em></h2>
        <p>${rank}　<i>${p.scientific}</i></p>
      </div>
      <button class="secondary" id="save-specimen"></button>
    </header>
    <p>${p.form}${p.description}${p.habitat}</p>
    <div class="study-pair">
      <figure><img src="${p.realImage}" alt="${p.name}形态参考">
        <figcaption>${p.illustrated ? "植物标本插画" : "真实植物形态"} · ${p.name}</figcaption></figure>
      <figure><img src="${p.print}" alt="${p.name}模拟棉布印迹">
        <figcaption>拓染效果预览 · AI 模拟棉布印迹</figcaption></figure>
    </div>
    <h3>纹理对照</h3>
    <p>${p.observe}</p>
    <div class="study-pair close-study">
      <figure><img src="${p.photoDetail}" alt="${p.name}纹理局部"><figcaption>原始纹理 · ${p.illustrated ? "插画局部" : "照片局部"}</figcaption></figure>
      <figure><img src="${p.printDetail}" alt="${p.name}模拟拓印局部"><figcaption>拓染效果预览 · 布纹局部</figcaption></figure>
    </div>
    <h3>拓染手记</h3>
    <p><b>选材</b>　${p.part}。 ${p.tip}</p>
    <p><b>印迹</b>　${p.printFeature}</p>
    <p>植物的新鲜程度、含水量、布料纤维、媒染处理和敲击力度都会影响显色。可以先用一小块同材质的布试拓，晾干后再比较色泽。</p>
    <button class="primary" onclick="startWorkshop(currentPlant)">带上这片植物，开始拓染</button>`;
  const save = document.getElementById("save-specimen");
  function syncSave() {
    save.textContent = isCollected(id) ? "取消收藏" : "＋ 收藏";
    save.setAttribute("aria-pressed", isCollected(id));
  }
  save.onclick = () => {
    toggleCollect(id);
    syncSave();
  };
  syncSave();
  showPage("specimen");
  window.scrollTo({top:0, behavior:"instant"});
}



