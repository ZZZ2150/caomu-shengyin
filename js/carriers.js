const carriers = {
  bookmark:{name:"书签",x:40,y:24,scale:.20,height:640/900,zoom:1.4},
  cotton: {name:"棉布", x:6.65,y:6.9,scale:.867},
  linen: {name:"亚麻布", x:6.65,y:6.9,scale:.867},
  shirt: {name:"T恤", x:26,y:30,scale:.47},
  bag: {name:"帆布包", x:24,y:43,scale:.51},
  postcard: {name:"明信片", x:12,y:12,scale:.76}
};
function applyCarrier(key) {
  const area = carriers[key];
  if (key==="bookmark" && !printAssets.bookmark) printAssets.bookmark = bookmarkPaper();
  surface.style.backgroundImage = "url(" + printAssets[key] + ")";
  surface.style.backgroundSize = "100% 100%";
  surface.setAttribute("aria-label",area.name+"操作区");
  Object.assign(board.style,{inset:"auto",left:area.x+"%",top:area.y+"%",
    width:area.scale*100+"%",height:(area.height ?? area.scale)*100+"%"});
}
const sizeSlide = document.getElementById("size-slide");
const sizeValue = document.getElementById("size-value");
const mirror = document.getElementById("mirror-piece");
function syncSizeTools(piece) {
  sizeSlide.disabled = mirror.disabled = !piece;
  sizeSlide.value = piece?.size ?? 26;
  sizeValue.textContent = piece ? piece.size+"%" : "—";
  mirror.setAttribute("aria-pressed",Boolean(piece?.mirror));
}
sizeSlide.oninput = () => {
  const piece = studioState.pieces[studioState.selected];
  if (!piece) return;
  sizeValue.textContent = sizeSlide.value+"%";
  positionPiece(board.children[studioState.selected],bounded({...piece,size:Number(sizeSlide.value)}));
};
sizeSlide.onchange = () => {
  const i = studioState.selected;
  if (i >= 0) changePiece(i,{...studioState.pieces[i],size:Number(sizeSlide.value)});
};
mirror.onclick = () => {
  const i = studioState.selected;
  const piece = studioState.pieces[i];
  if (piece) changePiece(i,{...piece,mirror:!piece.mirror});
};

const shelf = document.getElementById("shelf");
const shelfList = document.getElementById("shelf-list");
function shelfRequest(mode,operation) {
  return new Promise((resolve,reject) => {
    const open = indexedDB.open("shiyewuyu-studio",1);
    open.onupgradeneeded = () => open.result.createObjectStore("works",{keyPath:"id",autoIncrement:true});
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction("works",mode);
      const req = operation(tx.objectStore("works"));
      tx.oncomplete = () => { db.close(); resolve(req.result); };
      tx.onabort = () => { db.close(); reject(tx.error); };
    };
  });
}

async function saveWork() {
  const finished = studio.dataset.mode === "finished";
  const date = new Date();
  const work = {
    state:structuredClone(studioState), finished,
    name:(finished && titleField.value.trim()) || carriers[studioState.fabric].name+" · "+(finished?"拓染作品":"构图"),
    date:date.toLocaleString("zh-CN")
  };
  try {
    if (finished) work.image = await new Promise(resolve => surface.toBlob(resolve,"image/png"));
    if (finished && !work.image) throw Error("image");
    await shelfRequest("readwrite",s=>s.add(work));
    note.textContent = "已保存到「我的暂存作品」。";
  } catch { note.textContent = "暂存失败，请检查浏览器存储空间或下载成品 PNG。"; }
}
document.getElementById("save-draft").onclick = saveWork;
document.getElementById("save-result").onclick = saveWork;

async function openShelf() {
  if (!shelf.open) shelf.showModal();
  shelfList.replaceChildren();
  try {
    const works = await shelfRequest("readonly",s=>s.getAll());
    if (!works.length) shelfList.textContent = "还没有暂存作品。摆放后可暂存构图，揭布后可暂存成品。";
    for (const work of works.reverse()) {
      const row = document.createElement("div");
      const name = document.createElement("span");
      name.textContent = work.name+"　"+work.date;
      const open = document.createElement("button");
      open.textContent = work.finished ? "查看作品" : "继续摆放";
      open.onclick = async () => {
        if ((studioState.pieces.length || studio.dataset.mode) && !confirm("打开暂存作品会替换当前工作台，继续吗？")) return;
        const image = work.image && await createImageBitmap(work.image);
        endPrint();
        Object.assign(studioState,work.state);
        studioHistory.length = 0;
        renderStudio("已打开暂存作品。");
        if (image) {
          context.drawImage(image,0,0);
          image.close();
          // Older finished works included the tabletop. Keep only the current carrier silhouette.
          const silhouette = new Image();
          silhouette.src = printAssets[studioState.fabric];
          await silhouette.decode();
          context.save();
          context.globalCompositeOperation = "destination-in";
          context.drawImage(silhouette,0,0,surface.width,surface.height);
          context.restore();
          titleField.value = work.name;
          setMode("finished");
        }
        shelf.close();
      };
      const remove = document.createElement("button");
      remove.textContent = "删除";
      remove.onclick = async () => {
        if (!confirm("删除这份暂存记录？")) return;
        try { await shelfRequest("readwrite",s=>s.delete(work.id)); await openShelf(); }
        catch { shelfList.textContent = "删除失败，请重新打开暂存作品。"; }
      };
      row.append(name,open,remove);
      shelfList.append(row);
    }
  } catch { shelfList.textContent = "暂存记录读取失败，请检查当前浏览器的存储权限。"; }
}
document.getElementById("shelf-open").onclick = openShelf;

const shirtOutline=[[10,24],[27,9],[42,2],[50,5],[58,2],[73,9],[89,24],[80,42],[74,38],[75,96],[24,96],[25,38],[19,42]];
function shirtPoint(x,y){
  const area=carriers.shirt;
  return [area.x+x*area.scale,area.y+y*area.scale];
}
function onShirt(x,y){
  const [px,py]=shirtPoint(x,y);
  let inside=false;
  for(let i=0,j=shirtOutline.length-1;i<shirtOutline.length;j=i++){
    const [ax,ay]=shirtOutline[i],[bx,by]=shirtOutline[j];
    if((ay>py)!==(by>py) && px<(bx-ax)*(py-ay)/(by-ay)+ax) inside=!inside;
  }
  return inside;
}

// Paper grain is seeded so saved compositions reopen on the same stock.
function bookmarkPaper() {
  const c=document.createElement("canvas");
  c.width=1200; c.height=900;
  const g=c.getContext("2d");
  let seed=47;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  g.save();
  g.beginPath();
  g.moveTo(462,875);g.lineTo(462,147);g.lineTo(492,117);
  g.lineTo(708,117);g.lineTo(738,147);g.lineTo(738,875);g.closePath();
  g.clip();
  const paper=g.createLinearGradient(462,0,738,0);
  paper.addColorStop(0,"#e6d4b0");paper.addColorStop(.03,"#f5e9ce");paper.addColorStop(.5,"#fff7e5");paper.addColorStop(1,"#efe0be");
  g.fillStyle=paper;g.fillRect(460,110,280,770);
  for(let n=0;n<33000;n++){
    g.fillStyle=rand()>.55?"#92633213":"#ffffff55";
    g.fillRect(460+rand()*280,115+rand()*760,rand()*3+.4,rand()*1.6);
  }
  g.strokeStyle="#a7864f";g.lineWidth=1.5;
  g.beginPath();g.moveTo(473,863);g.lineTo(473,152);g.lineTo(497,128);
  g.lineTo(703,128);g.lineTo(727,152);g.lineTo(727,863);g.closePath();g.stroke();
  g.restore();
  g.beginPath();g.arc(600,164,13,0,Math.PI*2);
  g.lineWidth=6;g.strokeStyle="#b58b50";g.stroke();g.globalCompositeOperation="destination-out";g.fill();
  g.globalCompositeOperation="source-over";
  for(const [width,color] of [[10,"#394c3c"],[6,"#748357"],[2,"#b3ad78"]]){
    g.lineWidth=width;g.strokeStyle=color;g.lineCap="round";
    g.beginPath();g.moveTo(594,162);g.bezierCurveTo(603,117,543,36,585,23);
    g.bezierCurveTo(675,10,599,107,606,162);g.stroke();
    for(let i=0;i<4;i++){g.beginPath();g.moveTo(590,97+i*5);g.lineTo(609,95+i*5);g.stroke()}
  }
  return c.toDataURL();
}
