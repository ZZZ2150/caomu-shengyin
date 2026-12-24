const studio = document.getElementById("workshop");
const plantTray = document.getElementById("studio-plants");
const surface = document.getElementById("studio-canvas");
const note = document.getElementById("studio-note");
const board = document.getElementById("arrangement");
const studioState = { plantId: null, fabric: "cotton", pieces: [], selected: -1 };
const studioHistory = [];
const initialHint = "拖动植物到布面，或点击素材直接添加。";

const groups = document.getElementById("studio-groups");
let activeGroup = "叶片";
const materials = new Map();
for (const plant of plants) {
  const group = plant.category === "花卉类" ? "花朵" : plant.category.replace("类","");
  materials.set(plant.id,{id:plant.id,name:plant.name,group,image:plant.printPartImage || plant.specimen,part:plant.printPartImage ? plant.part : ""});
}
const flowerVariants={
  "cosmos-petal": [
    "单瓣",
    "assets/images/intro-leaves/cosmos-petal-01.png"
  ],
  "rose-petal": [
    "单瓣",
    "assets/images/intro-leaves/rose-petal-01.png"
  ],
  "pansy-petal": [
    "单瓣",
    "assets/images/studio/parts/pansy-petal.png"
  ],
  "daisy-petal": [
    "单枚舌状花",
    "assets/images/studio/parts/daisy-petal.png"
  ],
  "lavender-petal": [
    "单朵花冠",
    "assets/images/studio/parts/lavender-petal.png"
  ],
  "forget-petal": [
    "单瓣",
    "assets/images/studio/parts/forget-petal.png"
  ],
  "loosestrife-petal": [
    "单瓣",
    "assets/images/studio/parts/loosestrife-petal.png"
  ],
  "loosestrife-bloom": [
    "整花",
    "assets/images/studio/parts/loosestrife-bloom.png"
  ],
  "iris-bloom": [
    "整花",
    "assets/images/studio/parts/iris-bloom.png"
  ],
  "marigold-bloom": [
    "整花",
    "assets/images/studio/parts/marigold-bloom.png"
  ]
};
for(const [id,[part,image]] of Object.entries(flowerVariants)){
  const parent=materials.get(id.split("-")[0]);
  if(!parent.part) parent.part="整花";
  materials.set(id,{...parent,id,plantId:parent.id,image,part});
}
function showMaterials(group) {
  if(activeGroup!==group) plantTray.scrollTop=0;
  activeGroup = group;
  for (const button of groups.children) {
    button.setAttribute("aria-pressed", button.dataset.group === group);
  }
  const visible = [...materials.values()]
    .filter(item => item.group === group)
    .sort((a,b) => Number(isCollected(b.plantId || b.id)) - Number(isCollected(a.plantId || a.id)));
  plantTray.innerHTML = visible.map(p => `
    <button data-id="${p.id}" aria-pressed="${studioState.plantId === p.id}">
      <img src="${thumbnail(p.image)}" draggable="false" alt="">
      ${p.name}${p.part ? " · "+p.part : ""}</button>`).join("");
}
groups.onclick = event => {
  const button = event.target.closest("button");
  if (button) showMaterials(button.dataset.group);
};

function startWorkshop(plant = null) {
  if (plant && studio.dataset.mode) endPrint();
  const origin = document.querySelector(".page.active");
  if (origin === studio) return;
  const back = document.getElementById("studio-back");
  back.textContent = origin === journal ? "← 返回植物档案" : "← 返回" + origin.querySelector("h1,h2").textContent.trim().replace("草木生印","首页");
  back.onclick = () => showPage(origin.id);
  for (const hammer of studio.querySelectorAll("img[data-src]")) {
    if (!hammer.src) hammer.src=hammer.dataset.src;
  }
  showMaterials(plant ? materials.get(plant.id).group : activeGroup);
  if (!studio.dataset.mode) renderStudio();
  showPage("workshop");
  if (plant) addPiece(plant.id);
  window.scrollTo({top:0, behavior:"instant"});
}

function renderStudio(message = initialHint) {
  const { plantId, fabric } = studioState;
  for (const button of plantTray.children) {
    button.setAttribute("aria-pressed", button.dataset.id === plantId);
  }
  for (const button of studio.querySelectorAll("[data-fabric]")) {
    button.setAttribute("aria-pressed", button.dataset.fabric === fabric);
  }
  surface.dataset.cloth = fabric;
  applyCarrier(fabric);
  const { pieces, selected } = studioState;
  board.innerHTML = pieces.map((piece,index) => {
    const plant = materials.get(piece.id);
    return `<button data-index="${index}" aria-label="${plant.name}，第${index+1}株"
      aria-pressed="${index === selected}"><img draggable="false" alt="" src="${plant.image}"></button>`;
  }).join("");
  syncSizeTools(pieces[selected]);
  pieces.forEach((piece,index) => positionPiece(board.children[index], piece));
  studio.querySelectorAll(".adjust button, #remove-plant").forEach(button => {
    button.disabled = selected < 0;
  });
  studio.querySelector("#undo-studio").disabled = !studioHistory.length;
  studio.querySelector("#studio-next").disabled = !pieces.length;
  studio.querySelector(".studio-mallet").disabled = !pieces.length;
  const stage = pieces.length ? 2 : 0;
  studio.querySelectorAll("li").forEach((step,index) => {
    if (index === stage) step.setAttribute("aria-current","step");
    else step.removeAttribute("aria-current");
    step.classList.toggle("done", index < stage);
  });
  note.textContent = message;
}

function updateStudio(change, message) {
  if (Object.keys(change).some(key => studioState[key] !== change[key])) {
    studioHistory.push({...studioState});
    Object.assign(studioState, change);
  }
  renderStudio(message);
}


// 横纵坐标分别以布宽、布高的百分比保存。旋转后用外接矩形限制边界。
function bounded(piece, fabric = studioState.fabric) {
  if(fabric==="shirt" && onShirt(piece.x,piece.y)) return piece;
  const radians = piece.angle * Math.PI / 180;
  const half = piece.size * (Math.abs(Math.cos(radians)) + Math.abs(Math.sin(radians))) / 2;
  const limit = (value, margin) => Math.max(margin, Math.min(100 - margin, value));
  const mark = fabric === "bookmark";
  return {...piece, x:limit(piece.x,half*(mark?1.4:1)), y:limit(piece.y,half*(mark ? .525 : 4/3))};
}

function positionPiece(button, piece) {
  button.querySelector("img").style.transform = piece.mirror ? "scaleX(-1)" : "";
  button.style.left = piece.x + "%";
  button.style.top = piece.y + "%";
  button.style.width = piece.size * (studioState.fabric==="bookmark"?1.4:1) + "%";
  button.style.setProperty("--angle", piece.angle + "deg");
}

function addPiece(id, x, y) {
  const pieces = studioState.pieces;
  const n = pieces.length;
  const piece = bounded({
    id, angle:0, size:studioState.fabric==="bookmark"?41:26,
    x:x ?? (studioState.fabric==="bookmark"?50:[50,22,78][n % 3]),
    y:y ?? (studioState.fabric==="bookmark"?[50,20,80][n%3]:[50,24,76][Math.floor(n / 3) % 3])
  });
  updateStudio({pieces:[...pieces,piece],selected:n,plantId:id}, "拖动调整位置，选中后可旋转、缩放或删除。");
}

function changePiece(index, piece) {
  const pieces = studioState.pieces.slice();
  pieces[index] = bounded(piece);
  updateStudio({pieces,selected:index,plantId:piece.id});
}

function selectPiece(index) {
  studioState.selected = index;
  studioState.plantId = studioState.pieces[index]?.id ?? null;
  renderStudio(index < 0 ? "构图预览中，点击任一植物继续编辑。" : "已选中植物，可拖动或使用右侧工具。");
}

let drag = null;
function beginDrag(event) {
  const button = event.target.closest("button");
  if (!button || event.button !== 0 || drag) return;
  const index = Number(button.dataset.index);
  drag = {button,index,id:button.dataset.id, pointer:event.pointerId,
    x:event.clientX, y:event.clientY, original:studioState.pieces[index]};
  button.setPointerCapture(event.pointerId);
}
plantTray.onpointerdown = board.onpointerdown = beginDrag;

function trackDrag(event) {
  if (!drag || event.pointerId !== drag.pointer) return;
  const dx = event.clientX - drag.x;
  const dy = event.clientY - drag.y;
  if (!drag.moved && Math.hypot(dx,dy) < 5) return;
  drag.moved = true;
  const rect = board.getBoundingClientRect();
  if (drag.id) {
    if (!drag.ghost) {
      drag.ghost = drag.button.querySelector("img").cloneNode();
      drag.ghost.className = "studio-ghost";
      drag.ghost.width = drag.ghost.height = rect.width * .26;
      document.body.append(drag.ghost);
    }
    drag.ghost.style.left = event.clientX + "px";
    drag.ghost.style.top = event.clientY + "px";
  } else {
    const original = drag.original;
    drag.piece = bounded({...original,x:original.x+dx*100/rect.width,y:original.y+dy*100/rect.height});
    positionPiece(drag.button,drag.piece);
  }
}
studio.onpointermove = trackDrag;
studio.onpointerup = event => {
  if (!drag || drag.pointer !== event.pointerId) return;
  trackDrag(event);
  const action = drag;
  drag = null;
  action.ghost?.remove();
  if (!action.id) {
    if (action.moved) changePiece(action.index,action.piece);
    else selectPiece(action.index);
    return;
  }
  if (!action.moved) return addPiece(action.id);
  const box = board.getBoundingClientRect();
  const x = (event.clientX-box.left)*100/box.width;
  const y = (event.clientY-box.top)*100/box.height;
  if (studioState.fabric==="shirt" ? onShirt(x,y) : x >= 0 && x <= 100 && y >= 0 && y <= 100) addPiece(action.id,x,y);
  else note.textContent = "请将植物拖到布料范围内。";
};
studio.onlostpointercapture = event => {
  if (!drag || drag.pointer !== event.pointerId) return;
  drag.ghost?.remove();
  drag = null;
  renderStudio();
};
plantTray.onclick = event => {
  const button = event.target.closest("button");
  if (button && event.detail === 0) addPiece(button.dataset.id);
};
board.onclick = event => {
  const button = event.target.closest("button");
  if (event.target === board) selectPiece(-1);
  else if (button && event.detail === 0) selectPiece(Number(button.dataset.index));
};
document.getElementById("swatches").onclick = event => {
  const button = event.target.closest("button");
  if (button && button.dataset.fabric !== studioState.fabric) { const fabric=button.dataset.fabric; updateStudio({fabric,pieces:studioState.pieces.map(piece=>bounded(piece,fabric))}); }
};
studio.querySelectorAll(".adjust button").forEach(button => {
  button.onclick = () => {
    const {pieces,selected} = studioState;
    const piece = pieces[selected];
    const size = Math.min(50,Math.max(10,piece.size + Number(button.dataset.size || 0)));
    const angle = (piece.angle + Number(button.dataset.turn || 0)) % 360;
    if (size === piece.size && angle === piece.angle) {
      note.textContent = "已达到尺寸限制。";
      return;
    }
    changePiece(selected,{...piece,size,angle});
  };
});
document.getElementById("choose-plant").onclick = () => {
  const count = studioState.pieces.length;
  if (count) selectPiece((studioState.selected + 1) % count);
  else {
    plantTray.firstElementChild.focus();
    note.textContent = "请先点选或拖入一株植物。";
  }
};
document.getElementById("remove-plant").onclick = () => {
  const pieces = studioState.pieces.filter((_,i) => i !== studioState.selected);
  updateStudio({pieces,selected:-1,plantId:null},"已删除选中的植物。");
};
document.getElementById("undo-studio").onclick = () => {
  Object.assign(studioState,studioHistory.pop());
  renderStudio("已撤销上一步。");
};
for (const button of studio.querySelectorAll(".reset-studio")) {
  button.onclick = () => updateStudio({pieces:[],selected:-1,plantId:null,fabric:"cotton"},"工作台已重置。");
}
document.getElementById("studio-next").onclick = () => selectPiece(-1);



