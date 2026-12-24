const gardenSlots = [...document.querySelectorAll(".garden-plant")];
const originalSlots = gardenSlots.map(button => button.classList[1].slice(7));
const newSlots = ["eucalyptus","olive","daisy","lavender","clover","forget","shiso"];
const wetlandSlots=["willow","rush","iris","mint","marigold","loosestrife","lotus"];
const gardenBeds=[originalSlots,newSlots,wetlandSlots];
let currentZone=0;
function gardenZone(zone) {
  currentZone=zone;
  const stage = document.querySelector(".garden-stage");
  const name = ["observation","herb-courtyard","wetland"][zone];
  stage.style.removeProperty("background-image");
  const background = new Image();
  background.onerror = () => {
    if (currentZone === zone) stage.style.backgroundImage = "url(assets/images/garden/"+name+".png)";
  };
  background.src = assetRoot()+"garden/"+name+".webp";
  document.querySelector(".garden-stage").classList.toggle("wetland",zone===2);
  gardenSound.garden(zone);
  document.querySelector(".garden-stage").classList.toggle("courtyard", zone === 1);
  document.querySelectorAll("#zones button").forEach((button,i) => button.setAttribute("aria-pressed",i === zone));
  gardenSlots.forEach((button,i) => {
    const id = gardenBeds[zone][i];
    const plant = plants.find(item => item.id === id);
    button.dataset.plant = id;
    button.onclick = () => openPlant(id);
    button.setAttribute("aria-label","查看"+plant.name);
    button.querySelector("strong").textContent = plant.name;
    button.querySelector("small").textContent = plant.english.split(" ")[0].toUpperCase();
    const image = button.querySelector("img");
    const artFolder = selectedParts.has(id) ? "landscape/" : "";
    image.onerror = () => {
      image.onerror = null;
      image.src = "assets/images/garden/"+artFolder+id+".png";
    };
    image.src = assetRoot()+"garden/"+artFolder+id+".webp";
    image.alt = plant.name;
    button.classList.toggle("is-collected",isCollected(id));
  });
}
// The first visit to the garden initializes its images.
function visitGarden(id) {
  gardenZone(gardenBeds.findIndex(bed=>bed.includes(id)));
  showPage("explore");
  gardenSlots.find(button => button.dataset.plant === id).focus({preventScroll:true});
}
function takePlant(id) {
  startWorkshop(plants.find(plant => plant.id === id));
}

const printActions = document.getElementById("print-actions");
const reveal = document.getElementById("reveal");
const titleField = document.getElementById("work-title");
const savePrint = document.getElementById("download-print");
const context = surface.getContext("2d");
const pigment = document.createElement("canvas");
pigment.width = surface.width;
pigment.height = surface.height;
const dye = pigment.getContext("2d");
const stamp = document.createElement("canvas");
stamp.width = stamp.height = 200;
const brush = stamp.getContext("2d");
const fade = brush.createRadialGradient(100,100,42,100,100,100);
fade.addColorStop(0,"#000");
fade.addColorStop(1,"transparent");
const coverage = surface.cloneNode();
const marks = coverage.getContext("2d");
const baseCloth = surface.cloneNode();
let stroke = null;
let session = 0;

function setMode(mode) {
  studio.dataset.mode = mode;
  printActions.hidden = false;
  const finished = mode === "finished";
  document.getElementById("save-result").hidden = !finished;
  reveal.hidden = finished;
  titleField.hidden = savePrint.hidden = !finished;
  for (const panel of studio.querySelectorAll(".studio-panel,#swatches")) panel.inert = true;
  studio.querySelectorAll("li").forEach((step,i) => {
    const stage = finished ? 4 : 3;
    step.classList.toggle("done",i < stage);
    if (i === stage) step.setAttribute("aria-current","step");
    else step.removeAttribute("aria-current");
  });
}

async function beginPrint() {
  if (!studioState.pieces.length || studio.dataset.mode) return;
  const token = ++session;
  selectPiece(-1);
  setMode("loading");
  reveal.disabled = true;
  note.textContent = "正在铺布…";
  // 内嵌纹理允许直接双击 index.html 后在本地导出画布。
  const keys = new Set([studioState.fabric,...studioState.pieces.map(piece=>piece.id)]);
  const images = {};
  try {
    await Promise.all([...keys].map(async key => {
      const image = new Image();
      image.src = printAssets[key];
      await image.decode();
      images[key] = image;
    }));
    if (token !== session) return;
    context.clearRect(0,0,surface.width,surface.height);
    context.drawImage(images[studioState.fabric],0,0,1200,900);
    baseCloth.getContext("2d").clearRect(0,0,surface.width,surface.height);
    baseCloth.getContext("2d").drawImage(surface,0,0);
    marks.clearRect(0,0,1200,900);
    dye.clearRect(0,0,1200,900);
    const flowers = surface.cloneNode().getContext("2d");
    for (const piece of studioState.pieces) {
      const size = piece.size * 12;
      dye.save();
      const area = carriers[studioState.fabric];
      dye.translate((area.x + piece.x*area.scale)*12,(area.y + piece.y*(area.height ?? area.scale))*9);
      const magnification = area.scale*(area.zoom || 1);
      dye.scale(magnification,magnification);
      dye.rotate(piece.angle*Math.PI/180);
      if (piece.mirror) dye.scale(-1,1);
      const isFlower = materials.get(piece.id).group === "花朵" || piece.id === "shiso";
      flowers.save();
      flowers.setTransform(dye.getTransform());
      flowers.globalCompositeOperation = isFlower ? "source-over" : "destination-out";
      flowers.drawImage(images[piece.id],-size/2,-size/2,size,size);
      flowers.restore();
      dye.filter = isFlower ? "blur(.45px)" : "saturate(.8) sepia(.12) blur(.45px)";
      dye.drawImage(images[piece.id],-size/2,-size/2,size,size);
      dye.restore();
    }
    if(studioState.fabric==="shirt"){
      dye.save();
      dye.globalCompositeOperation="destination-in";
      dye.beginPath();
      shirtOutline.forEach(([x,y],i)=>i ? dye.lineTo(x*12,y*9) : dye.moveTo(x*12,y*9));
      dye.closePath(); dye.fill(); dye.restore();
    }
    dye.save();
    dye.globalCompositeOperation = "destination-in";
    dye.drawImage(images[studioState.fabric],0,0,surface.width,surface.height);
    dye.restore();
    transferPigment(flowers.getImageData(0,0,surface.width,surface.height).data);
    setMode("printing");
    note.textContent = "沿植物点击或按住划动敲拓，颜色会逐层加深。";
  } catch {
    endPrint();
    note.textContent = "布料或植物图片加载失败，请重新进入工坊。";
  }
}
function hit(x,y) {
  brush.clearRect(0,0,200,200);
  brush.drawImage(pigment,100-x,100-y);
  brush.globalCompositeOperation = "destination-in";
  brush.fillStyle = fade;
  brush.fillRect(0,0,200,200);
  brush.globalCompositeOperation = "source-over";
  if (reveal.disabled) {
    const pixels = brush.getImageData(0,0,200,200).data;
    if (!pixels.some((value,i)=>i%4===3 && value>45)) {
      note.textContent = "请在植物轮廓内敲拓。";
      return;
    }
    reveal.disabled = false;
    note.textContent = "可以继续敲拓加深纹理，也可以揭开作品。";
  }
  // 累加敲击的压力遮罩，再乘上染料纹理，避免反复敲击抹掉纤维留白。
  marks.save();
  marks.translate(x-100,y-100);
  marks.globalAlpha = .65;
  marks.fillStyle = fade;
  marks.fillRect(0,0,200,200);
  marks.restore();
  brush.clearRect(0,0,200,200);
  brush.drawImage(pigment,100-x,100-y);
  brush.globalCompositeOperation = "destination-in";
  brush.drawImage(coverage,100-x,100-y);
  brush.globalCompositeOperation = "source-over";
  context.save();
  context.beginPath();
  context.rect(Math.floor(x)-99,Math.floor(y)-99,198,198);
  context.clip();
  context.drawImage(baseCloth,0,0);
  context.globalCompositeOperation = "multiply";
  context.globalAlpha = .96;
  context.drawImage(stamp,x-100,y-100);
  context.restore();
}
function sweepPrint(event) {
  const rect = surface.getBoundingClientRect();
  const x = (event.clientX-rect.left)*1200/rect.width;
  const y = (event.clientY-rect.top)*900/rect.height;
  const from = stroke || {x,y};
  const steps = Math.max(1,Math.ceil(Math.hypot(x-from.x,y-from.y)/42));
  for (let i=1;i<=steps;i++) hit(from.x+(x-from.x)*i/steps,from.y+(y-from.y)*i/steps);
  stroke = {x,y};
}
surface.onpointerdown = event => {
  if (studio.dataset.mode !== "printing" || !event.isPrimary) return;
  strike(event);
  surface.setPointerCapture(event.pointerId);
  sweepPrint(event);
};
surface.onpointermove = e => {
  moveMallet(e);
  if (stroke && surface.hasPointerCapture(e.pointerId)) {
    if (performance.now() - lastStrike > 135) strike(e);
    sweepPrint(e);
  }
};
surface.onlostpointercapture = () => { stroke = null; };
studio.querySelector(".studio-mallet").onclick = beginPrint;
reveal.onclick = () => {
  gardenSound.uncover();
  setMode("finished");
  note.textContent = "作品已揭开，输入名称后可保存到本机。";
};
savePrint.onclick = () => {
  const link = document.createElement("a");
  let output = surface;
  if (studioState.fabric === "bookmark") {
    output = document.createElement("canvas");
    output.width=290; output.height=880;
    output.getContext("2d").drawImage(surface,455,10,290,880,0,0,290,880);
  }
  link.href = output.toDataURL("image/png");
  link.download = (titleField.value.trim() || "草木生印")+".png";
  link.click();
};
function endPrint() {
  session++;
  stroke = null;
  delete studio.dataset.mode;
  context.clearRect(0,0,1200,900);
  printActions.hidden = true;
  for (const panel of studio.querySelectorAll(".studio-panel,#swatches")) panel.inert = false;
  renderStudio();
}
studio.querySelector(".studio-tools small").insertAdjacentHTML("afterend",
  `<div class="path-links"><button onclick="showPage('explore')">去花园</button><button onclick="showPage('collection')">选收藏</button></div>`);



const basket = document.getElementById("basket");
const basketList = document.getElementById("basket-list");
const basketGo = document.getElementById("basket-go");
function collectAndGo(id) {
  if (!isCollected(id)) toggleCollect(id);
  closePlantDialog();
  openBasket(id);
}
function openBasket(preferred) {
  const owned = [...collected].reverse().map(id => plants.find(p => p.id === id)).filter(Boolean);
  basketList.innerHTML = owned.map((p,index) => `
    <label><input type="checkbox" value="${p.id}" ${(preferred ? preferred === p.id : index < 3) ? "checked" : ""}>
      <img src="${thumbnail(p.printPartImage || p.specimen)}" alt="">${p.name}</label>`).join("");
  document.getElementById("basket-tip").textContent = owned.length
    ? "勾选要带到布面上的植物，可跨花园混搭。"
    : "采集篮还是空的。点击花园中的植物，选择「收集到采集篮」。";
  updateBasket();
  basket.showModal();
}
function updateBasket() {
  const count = basketList.querySelectorAll(":checked").length;
  basketGo.disabled = !count;
  basketGo.textContent = count ? `带 ${count} 种植物去拓染 →` : "请选择植物";
}
basketList.onchange = updateBasket;
basketGo.onclick = () => {
  const ids = [...basketList.querySelectorAll(":checked")].map(input => input.value);
  if (studio.dataset.mode && !confirm("带入新植物将结束当前敲拓，保留原构图。请先保存需要的作品。继续吗？")) return;
  basket.close();
  if (studio.dataset.mode) endPrint();
  startWorkshop();
  showMaterials(materials.get(ids[0]).group);
  const pieces = studioState.pieces.slice();
  const columns = Math.ceil(Math.sqrt(ids.length * 4/3));
  const rows = Math.ceil(ids.length / columns);
  const size = Math.min(29,85/columns,65/rows);
  ids.forEach((id,i) => {
    const row = Math.floor(i/columns);
    const count = Math.min(columns,ids.length-row*columns);
    pieces.push(bounded({id, size, angle:0, x:100*(i%columns+.5)/count, y:100*(row+.5)/rows}));
  });
  updateStudio({pieces,selected:pieces.length-1,plantId:ids[ids.length-1]},"已铺好采集的植物。调整位置后，点击木槌开始敲拓。");
};

// 用局部明暗差提取叶脉与瓣缘，再按织物纤维和压力分布生成断续印痕。
function transferPigment(flowerMask) {
  const {width:w,height:h} = pigment;
  const source = dye.getImageData(0,0,w,h);
  const raw = source.data;
  const output = dye.createImageData(w,h);
  const cloth = context.getImageData(0,0,w,h).data;
  const colors = [[104,116,51],[161,78,61],[126,88,131],[184,138,53],[155,118,68]];
  const rough = studioState.fabric === "linen";
  const light = i => (raw[i]+2*raw[i+1]+raw[i+2])/4;
  for (let y=4;y<h-4;y++) {
    for (let x=4;x<w-4;x++) {
      const i = (y*w+x)*4;
      const j = i + 4*(Math.floor(Math.random()*3)-1 + w*(Math.floor(Math.random()*3)-1));
      if (raw[j+3]<25) continue;
      const r=raw[j],g=raw[j+1],b=raw[j+2];
      let color = colors[4];
      if (Math.min(r,g,b)>145 && Math.max(r,g,b)-Math.min(r,g,b)<55) color=[194,162,99];
      else if (g>r*.91 && g>b*1.07) color=colors[0];
      else if (b>g*1.04 && b>r*.91) color=colors[2];
      else if (r>g*1.14 && b>g*.64) color=colors[1];
      else if (g>b*1.25) color=colors[3];
      const edge = Math.abs(light(j)-light(j+8)) + Math.abs(light(j)-light(j+8*w));
      const contrast = Math.abs(4*light(j)-light(j-8)-light(j+8)-light(j-8*w)-light(j+8*w));
      const ridge = Math.min(1,edge/54+contrast/70);
      const weave = (cloth[i+1]- (rough ? 172 : 224))/85;
      const patch = Math.sin(x*.064+Math.sin(y*.085))*Math.cos(y*.053+x*.024);
      const strength = .55 + ridge*.42 + patch*.23 - weave*.43 + (Math.random()-.5)*.75;
      if (strength < .22 || Math.random() < (rough ? .16 : .08)) continue;
      if (flowerMask[j+3] > 20) {
        // 花瓣按原图通道转印。花心与瓣脉的明暗决定着色量，浅色瓣保留布底。
        const luminance = .28*r + .53*g + .19*b;
        const chroma = Math.max(r,g,b)-Math.min(r,g,b);
        const density = .76 + Math.min(.24,chroma/340) + ridge*.20;
        for (let c=0;c<3;c++) {
          const channel = raw[j+c];
          output.data[i+c] = 255 - (255-channel)*density - (255-luminance)*.055;
        }
      } else {
        for (let c=0;c<3;c++) output.data[i+c]=color[c]*(1.16-ridge*.53);
      }
      output.data[i+3]=raw[j+3]*Math.min(.96,strength);
    }
  }
  dye.putImageData(output,0,0);
}

const mallet = document.getElementById("striker");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let lastStrike = 0;
function moveMallet(event) {
  if (studio.dataset.mode !== "printing") return;
  const rect = surface.getBoundingClientRect();
  mallet.style.left = event.clientX-rect.left+"px";
  mallet.style.top = event.clientY-rect.top+"px";
}
function strike(event) {
  moveMallet(event);
  lastStrike = performance.now();
  gardenSound.strike(studioState.fabric);
  if (reduced.matches) return;
  const head = mallet.firstElementChild;
  head.getAnimations().forEach(animation => animation.cancel());
  head.animate([
    {transform:"translateY(-12px) rotate(12deg)"},
    {transform:"translateY(2px) rotate(-6deg) scale(.94)",offset:.4},
    {transform:"translateY(-4px) rotate(3deg)",offset:.7},
    {transform:"none"}
  ],{duration:180,easing:"ease-out"});
  surface.style.transformOrigin = mallet.style.left+" "+mallet.style.top;
  surface.getAnimations().forEach(a=>a.cancel());
  surface.animate([{transform:"none"},{transform:"translateY(.85px) scale(.9985)",offset:.22},{transform:"translateY(-.24px) scale(1.0003)",offset:.61},{transform:"none"}],{duration:155,delay:48,easing:"ease-out"});
}





function flipGarden(direction=1){gardenZone((currentZone+direction+gardenBeds.length)%gardenBeds.length);}
