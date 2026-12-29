const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const root=document.documentElement, dialog=$("dialog"), reduce=$("#reduce");
let saved={};
try {saved=JSON.parse(localStorage.absPreferences||"{}")} catch {}
const select=(buttons,active)=>buttons.forEach((b,i)=>b.setAttribute("aria-pressed",i===active));
function settings(theme){
  root.dataset.theme=theme;
  root.classList.toggle("quiet",reduce.checked);
  select(all("[data-mode]"),theme==="dark"?0:1);
  try{localStorage.absPreferences=JSON.stringify({theme,reduce:reduce.checked})}catch{}
}
reduce.checked=saved.reduce??matchMedia("(prefers-reduced-motion: reduce)").matches;
settings(saved.theme||"dark");
all("[data-mode]").forEach(b=>b.onclick=()=>settings(b.dataset.mode));
reduce.onchange=()=>settings(root.dataset.theme);
function menu(open){
  $("#nav").classList.toggle("open",open);
  $("#menu").setAttribute("aria-expanded",open);
  $("#menu").textContent=open?"×":"☰";
}
$("#menu").onclick=()=>menu(!$("#nav").classList.contains("open"));
document.addEventListener("click",e=>{if(!e.target.closest("#menu"))menu(false)});
document.addEventListener("keydown",e=>{if(e.key==="Escape")menu(false)});
function make(tag,text="",cls=""){
  const node=document.createElement(tag);
  node.className=cls;node.textContent=text;return node;
}
const number=n=>String(n).padStart(2,"0");
function cover(game,lazy=true){
  const img=make("img");img.alt="";if(lazy)img.loading="lazy";img.src=game.image;return img;
}
function showGame(g){
  $("#media").classList.toggle("studioMedia",!!g.studio);$("#media").replaceChildren();
  if(g.video){
    const video=make("video");video.src=g.video;video.controls=true;video.playsInline=true;video.poster=g.image;video.preload="none";
    $("#media").append(video);
  }else if(g.image)$("#media").append(cover(g,false));
  $("#title").textContent=g.title;$("#spec").textContent=g.studio?"Studio project · "+g.studio+" · "+g.role+(g.platform?" · "+g.platform:""):"Personal project · "+g.tech;$("#description").textContent=g.description;
  $("#links").replaceChildren();
  if(g.link||g.repo){
    const link=make("a",g.repo?"Repository ↗":g.studio?"Official website ↗":"Open game ↗","cta");
    link.href=g.link||"https://github.com/AbdullahMughal1464/"+g.repo;$("#links").append(link);
  }
  dialog.showModal();
  const v=$("dialog video");if(v)v.play().catch(()=>{});
}
dialog.onclose=()=>$("#media").replaceChildren();
dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}};
const games=projects.filter(g=>!g.repo), featured=[...studioProjects,...games.filter(g=>g.image)];
let current=0;
function feature(index){
  current=(index+featured.length)%featured.length;
  const g=featured[current],screen=$("#screen");
  screen.replaceChildren(cover(g,false),make("span",g.video?"▶":"↗","play"));
  screen.setAttribute("aria-label",(g.video?"Watch ":"View ")+g.title);
  screen.onclick=e=>{if(!e.detail||!swiped)showGame(g)};
  $("#counter").textContent=number(current+1)+" / "+number(featured.length);
  $(".hud small").textContent=g.studio?"◆ Studio project":"▶ Personal project";
  $("#caption").textContent=g.title;
  if(g.studio)$("#caption").append(make("span",g.role+" · "+g.studio,"studioRole"));
  select(all("#ticks button"),current);
}
featured.forEach((g,i)=>{
  const b=make("button");b.setAttribute("aria-label","Feature "+g.title);b.onclick=()=>feature(i);$("#ticks").append(b);
});
$("#prev").onclick=()=>feature(current-1);$("#next").onclick=()=>feature(current+1);
$(".deck").onkeydown=e=>{if(e.key==="ArrowRight")feature(current+1);if(e.key==="ArrowLeft")feature(current-1)};
let start,swiped=false;
$("#screen").onpointerdown=e=>{swiped=false;start=e.clientX;e.currentTarget.setPointerCapture(e.pointerId)};
$("#screen").onpointerup=e=>{
  if(Math.abs(e.clientX-start)>45){swiped=true;feature(current+(e.clientX<start?1:-1))}
};
feature(0);
projects.forEach((g,i)=>{
  const b=make("button","","card");
  if(!g.repo){
    const box=make("div","","art");if(g.image)box.append(cover(g));else box.textContent="Artwork placeholder";
    box.append(make("span",g.video?"▶":"↗","play"));b.append(box);
  }
  b.append(make("small","LVL "+number(i+1)+"   /   "+g.tech),make("strong",g.title+(g.repo?" ↗":"")));
  b.append(make("span","Personal project","personal")); b.onclick=()=>showGame(g);b.dataset.engine=g.tech;
  $(g.repo?"#repos":"#games").append(b);
});
const filters=all(".filters button");
filters.forEach((b,i)=>b.onclick=()=>{
  select(filters,i);
  all(".card").forEach(c=>c.hidden=i!==0&&!c.dataset.engine.startsWith(b.textContent));
  $("#archive").hidden=!$("#repos .card:not([hidden])");
});
const examples=[
 ["Trust No Floor","2D platforming","Player movement and level design in a platformer where the ground can surprise you."],
 ["Car Mechanic & Dealership Simulator","Vehicle simulation","A workshop and dealership simulation built in Unreal Engine 5.7 with C++."],
 ["Draw & Drive","Physics and input","A drawing becomes a pair of wheels. Changing their shape during the race changes how the car handles the terrain."]
];
const skills=all("#skillsList button");
skills.forEach((b,i)=>b.onclick=()=>{
  select(skills,i);
  const [name,title,text]=examples[i],g=projects.find(g=>g.title===name);
  const block=make("div","","swap");block.append(make("h3",title),make("p",text));
  if(g){const link=make("button",name+" ↗","inline");link.onclick=()=>showGame(g);block.append(link)}
  $("#example").replaceChildren(block);
});
skills[0].click();
function track(){
 const height=root.scrollHeight-innerHeight;
 $("#progress").style.transform="scaleX("+(height?scrollY/height:0)+")";
 const id=scrollY>=height-2?"contact":all("main section").filter(s=>s.getBoundingClientRect().top<innerHeight*.38).pop()?.id;
 all("nav a").forEach(a=>a.classList.toggle("active",a.hash==="#"+id));
}
addEventListener("scroll",track,{passive:true});addEventListener("resize",track);track();
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{
  if(e.isIntersecting){e.target.classList.add("rise");observer.unobserve(e.target)}
}));
all(".card,article,h2,.split").forEach(el=>observer.observe(el));
const deck=$(".deck");
deck.onpointermove=e=>{
 if(reduce.checked||e.pointerType!=="mouse")return;
 const r=deck.getBoundingClientRect();
 deck.style.setProperty("--tilt",((e.clientX-r.left)/r.width-.5)*7+"deg");
 deck.style.setProperty("--pitch",(.5-(e.clientY-r.top)/r.height)*6+"deg");
};
deck.onpointerleave=()=>deck.removeAttribute("style");


studioProjects.forEach((game,i)=>{
  const article=make("article","","studioCard");
  article.id=game.title.toLowerCase();
  const art=make("button","","studioCover");
  art.setAttribute("aria-label","View "+game.title);
  art.append(cover(game));art.onclick=()=>showGame(game);
  const copy=make("div","","studioCopy");
  const website=make("a","Official website ↗","inline");website.href=game.link;
  copy.append(make("small","Studio project · "+game.studio),make("h3",game.title),make("strong",game.role+(game.platform?" · "+game.platform:"")),make("p",game.description),website);
  article.append(art,copy);$("#studio").append(article);
  const credit=make("a",game.title,"inline");credit.href="#"+article.id;
  if(i)$("#credit").append(" · ");
  $("#credit").append(credit);
});
