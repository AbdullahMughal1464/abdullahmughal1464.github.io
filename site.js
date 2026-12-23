function add(parent, tag, text, cls=""){
  const el=document.createElement(tag);
  el.textContent=text;
  el.className=cls;
  parent.append(el);
  return el;
}
projects.forEach((game,i)=>{
  const card=add(document.querySelector(game.repo?"#repos":"#games"),"details","");
  const summary=add(card,"summary","");
  if(game.image){
    const img=add(summary,"img","");
    img.alt=game.title+(game.image==="wash.svg"?" illustrated cover":" artwork");
    img.loading="lazy";
    img.src=game.image;
  }else if(!game.repo) add(summary,"span","▧  Image placeholder","cover empty");
  add(summary,"small","LVL "+String(i+1).padStart(2,"0"));
  add(summary,"strong",game.title||"Game placeholder"); add(summary,"span",game.tech||"","tech");
  const info=add(card,"div","","links");
  add(info,"p",game.description||"Description placeholder");
  if(game.repo) add(info,"a","GitHub repository ↗").href="https://github.com/AbdullahMughal1464/"+game.repo;
  for(const [key,label] of [["video","Gameplay video"],["link","Game link"]]){
    if(key==="video" && game.video?.endsWith(".mp4")){
      add(info,"span","Video preview");
      const clip=add(info,"video","");
      clip.controls=true;
      clip.preload="none";
      clip.playsInline=true;
      clip.src=game.video;
      clip.setAttribute("aria-label",game.title+" preview");
      card.addEventListener("toggle",()=>{if(!card.open) clip.pause()});
      continue;
    }
    if(key==="link" && game.repo) continue;
    if(game[key]) add(info,"a",label+" ↗").href=game[key];
    // Missing media and links remain empty in projects.js.
  }
});

// Draw the scenery once at low resolution.
const ctx=document.querySelector("canvas").getContext("2d");
function rect(x,y,w,h,color){
  ctx.fillStyle=color;
  ctx.fillRect(Math.round(x),Math.round(y),w,h);
}
let seed=72;
function random(){seed=seed*16807%2147483647;return seed/2147483647}
const sky=ctx.createLinearGradient(0,0,0,110);
["#24213f","#694069","#ed735d","#ffc073"].forEach((c,i)=>sky.addColorStop(i/3,c));
rect(0,0,320,150,sky);
for(let i=0;i<85;i++)rect(random()*320,random()*47,1,1,"#ffecc9aa");
for(let y=-20;y<=20;y++){
  const r=Math.round(Math.sqrt(400-y*y));
  rect(223-r,65+y,2*r,1,"#ffe39c");
}
for(let i=0;i<30;i++)rect(random()*320,35+random()*47,5+Math.floor(random()*40),1,"#ffab832f");
function ridge(points,color,trees=false){
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1], [c,d]=points[i];
    for(let x=a;x<c;x++){
      const y=Math.round(b+(d-b)*(x-a)/(c-a)+random()*2);
      rect(x,y,1,150-y,color);
      if(trees&&random()<.22)pine(x,y,5+Math.floor(random()*14),color);
    }
  }
}
function pine(x,y,h,color){
  rect(x,y-h,1,h,color);
  for(let j=1;j<h*.9;j++){
    const w=Math.floor(j*.23*(j%4===0?.65:1));
    rect(x-w,y-h+j,w*2+1,1,color);
  }
}
ridge([[0,80],[130,74],[157,51],[188,82],[200,73],[224,94],[258,59],[268,65],[298,37],[320,59]],"#99506a");
ridge([[0,60],[144,58],[179,91],[191,85],[219,106],[238,89],[249,92],[290,63],[320,75]],"#593758");
ridge([[0,70],[153,83],[219,125],[262,99],[320,78]],"#352844",true);
ridge([[0,91],[158,111],[203,143],[245,130],[246,105],[260,101],[291,102],[320,91]],"#161526");
for(let i=0;i<35;i++)rect(246+random()*42,103+random()*5,4,1,"#633444");
pine(310,101,54,"#161526");pine(298,105,34,"#161526");
rect(262,69,2,35,"#231a28");
for(let i=0;i<22;i++)rect(264+i,70+2*Math.sin(i/4),1,13-Math.floor(i/4),"#ff542e");
rect(262,67,2,2,"#ffe49e");



const root=document.documentElement;
const motion=document.querySelector("#motion");
function apply(mode,reduce){
  root.dataset.theme=mode;
  root.classList.toggle("still",reduce);
  motion.checked=reduce;
  document.querySelectorAll("[data-mode]").forEach(btn=>btn.setAttribute("aria-pressed",btn.dataset.mode===mode));
  try {localStorage.setItem("portfolioPrefs",JSON.stringify([mode,reduce]))} catch {}
}
let prefsState;
try{prefsState=JSON.parse(localStorage.getItem("portfolioPrefs"))}catch{}
apply(...(prefsState||["dark",matchMedia("(prefers-reduced-motion: reduce)").matches]));
document.querySelectorAll("[data-mode]").forEach(btn=>btn.onclick=()=>apply(btn.dataset.mode,motion.checked));
motion.onchange=()=>apply(root.dataset.theme,motion.checked);
if("IntersectionObserver" in window){
  const reveal=new IntersectionObserver(entries=>entries.forEach(e=>{
    if(e.isIntersecting){e.target.classList.add("enter");reveal.unobserve(e.target)}
  }));
  document.querySelectorAll("section h2,article,details,.connect").forEach(el=>reveal.observe(el));
}

