
// 《草木生印》六种植物资料
// image：水彩插画
// realImage：真实植物照片

const plants = [
  {
    scientific: "Cosmos bipinnatus",
    part: "外圈舌状花与细裂叶",
    observe: "从花心向外看，花瓣上的细纹在布面留下断续的色线。",
    print: "assets/images/atlas/cosmos-print.png",
    photoDetail: "assets/images/atlas/cosmos-photo-detail.png",
    printDetail: "assets/images/atlas/cosmos-print-detail.png",
    id: "cosmos",
    form: "一年生草本，茎直立，上部常分枝。",
    habitat: "喜欢日照充足、排水良好的开阔地。",
    tip: "把外圈舌状花分开铺平，比较花瓣尖端与基部的印色。",
    name: "波斯菊",
    english: "Cosmos",
    symbol: "🌸",
    category: "花卉类",
    description: "花瓣细长，花心呈黄色，叶片细裂，呈羽毛状。花色轻盈柔和。",
    printFeature: "花瓣可能留下浅粉、紫红或淡褐色印迹，叶片呈现细碎的羽状纹理。",
    image: "assets/images/plants/plants/cosmos.png",
    realImage: "assets/images/plants/plants_real/cosmos_real.png"
  },
  {
    scientific: "Rosa chinensis",
    part: "展开的花瓣和小叶",
    observe: "对照卷曲的瓣缘，看看花瓣重叠处的深浅变化。",
    print: "assets/images/atlas/rose-print.png",
    photoDetail: "assets/images/atlas/rose-photo-detail.png",
    printDetail: "assets/images/atlas/rose-print-detail.png",
    id: "rose",
    form: "木本灌木，枝条常有皮刺，花单生或成簇开放。",
    habitat: "喜日照和通风，适合疏松、排水良好的土壤。",
    tip: "分层取下花瓣，分别平铺和叠放，观察重叠处的颜色深浅。",
    name: "月季",
    english: "Rose",
    symbol: "🌹",
    category: "花卉类",
    description: "花瓣层层叠叠，花形饱满，叶片呈羽状复叶，边缘具有锯齿。",
    printFeature: "花瓣可能形成红褐、粉红或浅褐色印迹，叶片能够留下自然轮廓。",
    image: "assets/images/plants/plants/rose.png",
    realImage: "assets/images/plants/plants_real/rose_real.png"
  },
  {
    scientific: "Viola × wittrockiana",
    part: "带斑纹的花瓣",
    observe: "从黄色花心向外追踪深色条纹，观察纹路在纤维间的扩散。",
    print: "assets/images/atlas/pansy-print.png",
    photoDetail: "assets/images/atlas/pansy-photo-detail.png",
    printDetail: "assets/images/atlas/pansy-print-detail.png",
    id: "pansy",
    form: "低矮草本，花朵常带有向花心汇聚的深色斑纹。",
    habitat: "喜凉爽、光照充足的环境，适合湿润而不积水的土壤。",
    tip: "轻轻展平花瓣，从边缘向花心敲拓，观察深色斑纹能否转印。",
    name: "三色堇",
    english: "Pansy",
    symbol: "🌺",
    category: "花卉类",
    description: "花朵通常具有五片花瓣，紫色、黄色和白色相互交织。",
    printFeature: "花瓣可能形成紫色、黄褐或浅色印迹，适合表现花瓣轮廓。",
    image: "assets/images/plants/plants/pansy.png",
    realImage: "assets/images/plants/plants_real/pansy_real.png"
  },
  {
    scientific: "Ginkgo biloba",
    part: "完整的扇形叶片",
    observe: "从叶柄向上看，细脉反复分叉，布纹将线条分成细小的色点。",
    print: "assets/images/atlas/ginkgo-print.png",
    photoDetail: "assets/images/atlas/ginkgo-photo-detail.png",
    printDetail: "assets/images/atlas/ginkgo-print-detail.png",
    id: "ginkgo",
    form: "落叶乔木，叶片在长枝上散生，在短枝上常簇生。",
    habitat: "喜阳光，适合土层较深、排水通畅的地方。",
    tip: "将叶背贴布，从叶柄向扇缘分区轻敲，观察分叉的叶脉。",
    name: "银杏", gardenName: "银杏叶",
    english: "Ginkgo biloba",
    symbol: "🍃",
    category: "叶片类",
    description: "叶片呈独特的扇形，叶脉从叶柄向外呈放射状延伸。",
    printFeature: "可能形成扇形轮廓和放射状叶脉，呈现黄褐或灰绿色调。",
    image: "assets/images/plants/plants/ginkgo.png",
    realImage: "assets/images/plants/plants_real/ginkgo_real.png"
  },
  {
    scientific: "Acer spp.",
    part: "平展的掌状叶片",
    observe: "从叶柄与叶片的连接处，寻找通向各个裂片的主脉。",
    print: "assets/images/atlas/maple-print.png",
    photoDetail: "assets/images/atlas/maple-photo-detail.png",
    printDetail: "assets/images/atlas/maple-print-detail.png",
    id: "maple", gardenName: "红枫",
    form: "花园中的红枫是落叶木本植物，枝条细长，叶片对生。",
    habitat: "宜在通风、排水良好的地方生长，炎热时适合适当遮阴。",
    tip: "展开每个裂片并固定叶尖，沿主脉向外轻敲，减少叶尖卷折。",
    name: "枫叶",
    english: "Maple",
    symbol: "🍁",
    category: "叶片类",
    description: "叶片呈掌状分裂，具有多个尖锐裂片，叶脉向外放射。",
    printFeature: "可能形成清晰的掌状叶片轮廓和自然叶脉纹理。",
    image: "assets/images/plants/plants/maple.png",
    realImage: "assets/images/plants/plants_real/maple_real.png"
  },
  {
    scientific: "Polypodiopsida",
    part: "展开的羽状叶",
    observe: "沿中轴观察左右羽片，比较羽片之间的留白。",
    print: "assets/images/atlas/fern-print.png",
    photoDetail: "assets/images/atlas/fern-photo-detail.png",
    printDetail: "assets/images/atlas/fern-print-detail.png",
    id: "fern", gardenName: "蕨叶",
    form: "以孢子繁殖，许多蕨类的幼叶会卷曲成拳状。",
    habitat: "图中这类林下蕨常见于湿润、散射光充足的溪边和林缘。",
    tip: "顺着叶轴排开羽片，用薄布覆盖固定，再从叶轴向两侧轻敲。",
    name: "蕨类",
    english: "Fern",
    symbol: "🌿",
    category: "叶片类",
    description: "叶片沿叶轴两侧排列，呈细密的羽状结构，整体形态轻盈。",
    printFeature: "可能形成细长的羽状印迹，呈现丰富的植物纹理。",
    image: "assets/images/plants/plants/fern.png",
    realImage: "assets/images/plants/plants_real/fern_real.png"
  }
];


const gardenAdditions = [
  ["mugwort","野艾蒿","Mugwort","Artemisia vulgaris","叶片类","直立草本，羽状裂叶的叶背颜色较浅。","常见于向阳的草坡和林缘。","一枚羽状裂叶","将裂片分开，让叶背贴布，从主脉向叶尖轻敲。","裂片间的空隙能衬出叶形，侧脉可能留下细线。"],
  ["shiso","紫苏","Purple shiso","Perilla frutescens","叶片类","紫叶品种叶片对生，叶缘带粗锯齿，叶面脉纹明显。","适合庭院中光照充足、土壤疏松的位置。","一枚紫色锯齿叶","展平叶片，让粗齿和叶脉与布面充分接触。","叶色与脉纹可形成深浅变化，实际色泽受布料和工艺影响。"],
  ["lotus","荷花","Sacred lotus","Nelumbo nucifera","叶片类","圆形盾状叶高举在水面上，叶脉从叶柄着生处向外辐射。","扎根池底泥中，在日照充足的静水处生长。","一枚展开的小荷叶","选择嫩而平展的小叶，先压稳中心，再向叶缘轻敲。","放射状叶脉适合观察从中心向外展开的线纹。"],
  ["willow","白柳","White willow","Salix alba","叶片类","枝条柔长，狭长的柳叶沿枝交错排列，叶背泛银。","常见于河岸和湿润的冲积地。","一枚狭长柳叶","把柳叶斜铺，沿中脉轻敲，给细长叶尖留出空间。","细叶可能留下灰绿色长痕，中脉形成一道细线。"],
  ["rush","灯心草","Soft rush","Juncus effusus","茎秆类","青绿色圆茎从基部丛生，褐色的小花序生在茎的上部。","生于池边、沼泽及潮湿草地。","一段剪短的圆茎","短茎平行铺开，固定两端，观察圆茎与布面接触的窄线。","圆茎可能留下断续的细线，宽度随受压程度变化。"],
  ["iris","花菖蒲","Japanese water iris","Iris ensata","花卉类","剑形叶向上展开，紫色花被片上有明亮的黄色引导纹。","喜光，生长期喜欢湿润的土壤。","外侧花被片","把一片花被展平，比较紫色边缘与基部黄纹的痕迹。","柔软花被可能形成宽阔色片，瓣缘与褶皱处深浅不同。"],
  ["mint","水薄荷","Water mint","Mentha aquatica","叶片类","叶片成对着生，叶缘带锯齿，枝顶聚着淡紫色花团。","常沿溪沟、池岸或湿润草地生长。","带锯齿的叶片","将叶背贴布，从中脉向边缘轻敲。","叶缘可能留下细齿状轮廓，可比较主脉与侧脉的深浅。"],
  ["loosestrife","千屈菜","Purple loosestrife","Lythrum salicaria","花卉类","紫红小花沿直立花茎密集排列，细长绿叶衬出花序。","适合日照充足的池塘边缘与湿草甸。","一小段开花穗尖","把一小段花穗疏开，观察相邻花朵留下的间隙。","分散的小花可能形成断续色点，重叠处印迹较深。"],
  ["marigold","驴蹄草","Marsh marigold","Caltha palustris","花卉类","金黄色花朵向上开放，圆肾形叶片沿水岸成丛。","生于湿草地、沼泽边缘和浅水岸边。","单片花瓣状萼片","将花瓣状萼片分别展开，比较边缘和中央的着色。","薄片可能留下浅黄色印迹，颜色随材料和布面变化。"],
  ["eucalyptus","尤加利","Eucalyptus","Eucalyptus spp.","叶片类","圆叶沿枝条错落展开，叶面带有银灰色调。","喜光，适合排水良好的环境。","圆形幼叶","沿枝条留出空隙，比较叶片重叠和单层处的深浅。","叶缘可能呈灰绿或褐色，叶柄常留下细线。"],
  ["olive","橄榄枝","Olive","Olea europaea","叶片类","油橄榄的叶片狭长对生，叶背呈银灰色。","适应温暖、阳光充足的环境。","狭长叶片","让同一枝上的叶片正反交替贴布。","细长轮廓可能呈橄榄绿或浅褐色。"],
  ["clover","三叶草","Clover","Trifolium spp.","叶片类","三枚小叶从同一点伸出，部分叶面有浅色纹带。","常见于向阳草地和路旁。","完整的三出复叶","摊开三枚小叶，保留叶间的三角空隙。","可能留下浅绿的三瓣形印记。"],
  ["daisy","雏菊","Daisy","Bellis perennis","花卉类","细长的白色舌状花围绕黄色花心排列。","喜欢凉爽、光照充足的环境。","花心和外圈舌状花","先轻压外圈，再单独观察花心。","浅色花瓣可能只留下淡痕，花心可能出现黄色小点。"],
  ["lavender","薰衣草","Lavender","Lavandula spp.","花卉类","细小花朵沿花序成簇排列，叶片窄长。","喜日照和通风，适宜排水良好的土壤。","花穗和窄叶","沿花穗分段轻敲，保留小花之间的距离。","花穗可能呈灰紫或淡褐色的点状痕迹。"],
  ["forget","勿忘我","Forget-me-not","Myosotis spp.","花卉类","蓝色小花有五枚圆润裂片，中心常有黄色花眼。","许多种类喜凉爽湿润的环境。","展开的小花","将几朵小花分散平铺，轻压花心。","花朵可能留下浅蓝灰或淡褐色的细小印迹。"]
];
for (const [id,name,english,scientific,category,description,habitat,part,tip,printFeature] of gardenAdditions) {
  const prefix = "assets/images/atlas/" + id;
  plants.push({id,name,english,scientific,category,description,habitat,part,tip,printFeature,
    form:"", observe:tip, illustrated:true, image:"assets/images/garden/"+id+".png",
    realImage:"assets/images/studio/specimens/"+id+".png", photoDetail:prefix+"-photo-detail.png",
    print:prefix+"-print.png", printDetail:prefix+"-print-detail.png"});
}
for (const plant of plants) plant.specimen = "assets/images/studio/specimens/"+plant.id+".png";

const selectedParts=new Set(["willow","rush","iris","mint","loosestrife","marigold","mugwort","shiso","lotus"]);
for(const plant of plants){
  if(selectedParts.has(plant.id)) plant.printPartImage="assets/images/studio/parts/"+plant.id+".png";
}
