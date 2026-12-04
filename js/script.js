const V=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const MINK=[1,2,3.2,4.8,7,10,14,19];
const W=700,H=720,DW=150,NS="http://www.w3.org/2000/svg";
let domOn=true,K=1;
const $=id=>document.getElementById(id);
const svg=d3.select("#svg");
const setVB=()=>svg.attr("viewBox",`0 0 ${W} ${H}`);
svg.append("defs").html('<filter id="sh" x="-10%" y="-10%" width="125%" height="130%"><feDropShadow dx="0" dy="7" stdDeviation="6" style="flood-color:var(--black)" flood-opacity=".55"/></filter>');
const zones={m:{proj:d3.geoConicConformal().parallels([44,49]).rotate([-3,0]).fitExtent([[20,20],[W-20,H-20]],GEO)}};
const zg=svg.append("g").attr("id","zg");
const vm=zg.append("g"),vd=zg.append("g").attr("display","none");
const clickAt=z=>e=>draft(z,zones[z].proj.invert(d3.pointer(e,zg.node())));
const gp=d3.geoPath(zones.m.proj),mesh=l=>gp({type:"MultiLineString",coordinates:l});
const land=vm.append("g").attr("filter","url(#sh)");
land.selectAll("path").data(GEO.features).join("path").attr("class","reg rr").attr("d",gp).on("click",clickAt("m"));
const rl=d3.line().curve(d3.curveCatmullRom.alpha(.5));
const rv=l=>l.map(r=>rl(r.map(p=>zones.m.proj(p)))).join("");
const rivers=land.append("g").attr("class","rivers");
[["c",RIVERS.c],["b",RIVERS.b],["a",RIVERS.a]].forEach(([k,l])=>rivers.append("path").attr("class","rv "+k).attr("d",rv(l)));
land.append("path").attr("class","bd").attr("d",mesh(DEPTS)+mesh(BORDERS.inner));
land.append("path").attr("class","bi").attr("d",mesh(BORDERS.inner));
land.append("path").attr("class","bo").attr("d",mesh(BORDERS.outer));
const cols=2,rows=Math.ceil(DOM.features.length/cols),bw=(W-60)/cols,bh=(H-40)/rows;
DOM.features.forEach((f,i)=>{
  const n=f.properties.n,x=20+(i%cols)*(bw+20),y=20+Math.floor(i/cols)*bh;
  const p=d3.geoMercator().fitExtent([[x+10,y+26],[x+bw-10,y+bh-14]],f);
  zones[n]={proj:p};
  vd.append("g").attr("filter","url(#sh)").append("path").datum(f).attr("class","reg").attr("d",d3.geoPath(p)).on("click",clickAt(n));
  vd.append("text").attr("class","dl").attr("x",x+4).attr("y",y+14).text(n.toUpperCase());
});
const cityLayer={m:vm.append("g"),d:vd.append("g")};
const layerM=vm.append("g"),layerD=vd.append("g");
const built={},byTier=MINK.map(()=>({m:[],d:[]}));
CITIES.forEach(c=>byTier[c[3]-1][c[4]?"d":"m"].push(c));
function buildTier(t){
  built[t]=1;
  ["m","d"].forEach(v=>{
    cityLayer[v].append("g").attr("class","tg").attr("data-t",t+1).attr("display","none")
      .selectAll("g").data(byTier[t][v]).join("g").attr("class","city")
      .attr("transform",c=>`translate(${zones[c[4]||"m"].proj([c[1],c[2]])})`)
      .html(c=>`<g class="cs"><circle r="1.8"></circle><text y="-5">${c[0]}</text></g>`);
  });
}
function cityVis(){
  MINK.forEach((m,t)=>{if(K>=m&&!built[t])buildTier(t)});
  zg.selectAll(".tg").attr("display",function(){return K>=MINK[this.dataset.t-1]?null:"none"});
  svg.style("--ki",1/K);
  svg.style("--rw",Math.min(2.8,1+Math.log2(K)*.32));
  rivers.selectAll(".b").attr("display",K>=1.6?null:"none");
  rivers.selectAll(".c").attr("display",K>=3?null:"none");
}
const zoom=d3.zoom().scaleExtent([1,120]).translateExtent([[-80,-60],[W+80,H+60]])
  .filter(e=>(!e.ctrlKey||e.type==="wheel")&&!e.button)
  .on("zoom",e=>{K=e.transform.k;zg.attr("transform",e.transform);cityVis();render()});
svg.call(zoom).on("dblclick.zoom",null);
$("zin").onclick=()=>svg.transition().duration(250).call(zoom.scaleBy,1.7);
$("zout").onclick=()=>svg.transition().duration(250).call(zoom.scaleBy,1/1.7);
$("zreset").onclick=()=>svg.transition().duration(400).call(zoom.transform,d3.zoomIdentity);
let view="m";
const hl=zg.append("g").attr("class","hl").attr("pointer-events","none");
function setView(v){
  view=v;
  vm.attr("display",v==="m"?null:"none");vd.attr("display",v==="d"?null:"none");
  $("domtog").textContent=v==="m"?"Voir DROM-COM":"Voir France métropolitaine";
  $("tip").style.opacity=0;hl.selectAll("*").remove();svg.call(zoom.transform,d3.zoomIdentity);
}
$("domtog").onclick=()=>setView(view==="m"?"d":"m");
let FB={};
function fit(){
  const el=svg.node(),vw=el.clientWidth||W,vh=el.clientHeight||H;
  const panel=matchMedia("(min-width:901px)").matches?386:0,left=84;
  const fw=Math.max(200,vw-panel-left-16),fh=Math.max(200,vh-48);
  const s=Math.min(fw/W,fh/H),cx=left+fw/2;
  const x0=W/2-cx/s,y0=H/2-vh/(2*s),w=vw/s,h=vh/s;
  svg.attr("viewBox",`${x0} ${y0} ${w} ${h}`);
  zoom.translateExtent([[x0-120,y0-120],[x0+w+120,y0+h+120]]);
  FB={x:x0+left/s,y:y0+24/s,w:fw/s,h:fh/s};
}
fit();addEventListener("resize",fit);cityVis();

const tip=$("tip");
let people=[];try{people=JSON.parse(localStorage.getItem("amis-france")||"[]").map(p=>({z:"m",...p}))}catch(e){}
let cur=null;
const save=()=>{try{localStorage.setItem("amis-france",JSON.stringify(people))}catch(e){}queueLinked()};
const esc=s=>String(s||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const regionOf=(z,ll)=>{if(z!=="m")return z;const f=GEO.features.find(f=>d3.geoContains(f,ll));return f?f.properties.n:null};
const toast=m=>{$("hint").textContent=m;$("hint").classList.remove("hide")};

function draft(z,ll){if(!regionOf(z,ll))return;if(cur&&!cur.id){cur.z=z;cur.ll=ll;render();return}cur={z,ll};openForm({nom:"",ville:"",note:"",color:V("--ink")},false);render()}
function openForm(p,edit){
  $("f").classList.remove("hide");$("hint").classList.add("hide");
  $("ftitle").textContent=edit?"Modifier":"Nouvel.le ami.e";$("del").classList.toggle("hide",!edit);
  $("nom").value=p.nom;$("ville").value=p.ville;$("note").value=p.note;$("color").value=okC(p.color);setTag(p.tag||null);$("nom").focus();
}
function closeForm(){cur=null;$("f").classList.add("hide");$("hint").classList.remove("hide");render()}
$("cancel").onclick=closeForm;
$("del").onclick=()=>{people=people.filter(p=>p.id!==cur.id);save();closeForm()};
$("f").onsubmit=e=>{
  e.preventDefault();
  const tg=LABELS.find(l=>l.id===curTag);
  const v={nom:$("nom").value.trim(),ville:$("ville").value.trim(),note:$("note").value.trim(),color:tg?tg.color:$("color").value,tag:tg?tg.id:undefined};
  if(cur.id)Object.assign(people.find(p=>p.id===cur.id),v);
  else people.push({id:Date.now()+Math.random(),z:cur.z,ll:cur.ll,...v});
  save();closeForm();
};
function edit(d){cur={id:d.id,z:d.z,ll:d.ll};tip.style.opacity=0;openForm(d,true);render()}
function showTip(e,p){
  const c=colorOf(p),t=tagOf(p);
  tip.style.borderColor=c;tip.style.background=`color-mix(in srgb, ${c} 16%, var(--panel))`;
  tip.innerHTML=`<b style="color:${c}">${esc(p.nom)}</b><div>${esc(p.ville)}</div>${t?`<div class="tagrow"><i class="tag" style="--c:${t.color}">${esc(t.nom)}</i></div>`:""}${p.note?`<span style="color:var(--tip-text)">${esc(p.note)}</span>`:""}`;
  const r=e.currentTarget.getBoundingClientRect();
  tip.style.left=(r.left+r.width/2)+"px";tip.style.top=(r.top-8)+"px";tip.style.opacity=1;
}
const dragD=d3.drag().filter(e=>!e.button&&!!e.target.closest(".pt.draft")).subject(()=>({x:0,y:0}))
  .on("drag",function(e){
    if(!cur||cur.id)return;
    const ll=zones[cur.z].proj.invert(d3.pointer(e,zg.node()));
    if(!regionOf(cur.z,ll))return;
    cur.ll=ll;d3.select(this).attr("transform",`translate(${zones[cur.z].proj(ll)})`);
  });
function pts(layer,data,s){
  layer.selectAll("g.pt").data(data,d=>d.id).join("g")
    .attr("class",d=>"pt"+(d.draft?" draft":"")+(cur&&cur.id===d.id?" on":""))
    .attr("transform",d=>`translate(${d.pos})`)
    .html(d=>`<g class="cs" transform="scale(${s})"><circle r="7"></circle><text y="-13" style="fill:${colorOf(d)}">${esc(d.nom)}</text></g>`)
    .on("mouseenter",(e,d)=>{if(!d.draft)showTip(e,d)})
    .on("mouseleave",()=>tip.style.opacity=0)
    .on("click",(e,d)=>{e.stopPropagation();if(!d.draft)return edit(d);
      if(!$("nom").value.trim()&&!$("ville").value.trim()&&!$("note").value.trim())closeForm()})
    .call(dragD)
    .filter(d=>d.draft||(cur&&cur.id===d.id)).raise();
}
const LABELS=[["famille","Famille"],["amis","Amis"],["collegues","Collègues"],["etudes","Études"],["voisins","Voisins"],["loisirs","Loisirs"]].map(([id,nom])=>({id,nom,color:V("--tag-"+id)}));
const tagOf=p=>LABELS.find(l=>l.id===p.tag);
const colorOf=p=>{const t=tagOf(p);return t?t.color:okC(p.color)};
let curTag=null;
function setTag(id){
  curTag=id;
  document.querySelectorAll("#tags .tag").forEach(b=>b.classList.toggle("on",b.dataset.id===id));
  document.querySelector(".crow").classList.toggle("hide",!!id);
}
$("tags").innerHTML=LABELS.map(l=>`<button type="button" class="tag" data-id="${l.id}" style="--c:${l.color}">${l.nom}</button>`).join("");
$("tags").onclick=e=>{const b=e.target.closest(".tag");if(b)setTag(curTag===b.dataset.id?null:b.dataset.id)};
const okC=c=>/^#[0-9a-f]{6}$/i.test(c)?c:V("--ink");
const firstName=p=>p.nom.trim().split(/\s+/)[0];
function render(){
  const data=people.map(p=>({...p,pos:zones[p.z]?zones[p.z].proj(p.ll):null})).filter(p=>p.pos);
  if(cur&&!cur.id)data.push({id:"draft",nom:"",z:cur.z,pos:zones[cur.z].proj(cur.ll),draft:true});
  pts(layerM,data.filter(d=>d.z==="m"),1/K);
  pts(layerD,data.filter(d=>d.z!=="m"),1/K);
  $("total").textContent=people.length;
  const by={};people.forEach(p=>{const r=regionOf(p.z,p.ll)||"Autre";by[r]=(by[r]||0)+1});
  const rows=Object.entries(by).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],"fr"));
  const max=rows.length?rows[0][1]:1;
  $("regs").innerHTML=rows.length?rows.map(([r,n])=>`<div class="row"><span class="n">${esc(r)}</span><span class="bar"><i style="width:${n/max*100}%"></i></span><b>${n}</b></div>`).join(""):'<p class="sub">Aucun ami pour l’instant.</p>';
  const sorted=[...people].sort((a,b)=>firstName(a).localeCompare(firstName(b),"fr",{sensitivity:"base"})||a.nom.localeCompare(b.nom,"fr"));
  $("list").innerHTML=sorted.length?sorted.map(p=>`<button class="fr" data-id="${p.id}"><span class="nm">${esc(p.nom)}</span><span class="rt"><span class="vl">${esc(p.ville)}</span>${tagOf(p)?`<i class="tag" style="--c:${tagOf(p).color}">${esc(tagOf(p).nom)}</i>`:""}</span></button>`).join(""):'<p class="sub">La liste est vide.</p>';
}
$("list").onclick=e=>{const b=e.target.closest(".fr");if(!b)return;const p=people.find(p=>String(p.id)===b.dataset.id);if(p)edit(p)};

// Réglages, import, export
const menu=$("menu");
$("gear").onclick=e=>{e.stopPropagation();menu.classList.toggle("hide")};
document.addEventListener("click",e=>{if(!menu.contains(e.target))menu.classList.add("hide")});
let DL=null;
if(window.claude)claude.use("downloads").then(d=>DL=d).catch(()=>{});
async function saveFile(name,data){
  menu.classList.add("hide");
  try{
    const dl=DL||(window.claude?await claude.use("downloads"):null);
    if(dl){await dl.save({filename:name,data});return}
  }catch(e){if(e&&e.code==="declined")return}
  try{ // repli : téléchargement navigateur classique
    const b=data instanceof Blob?data:new Blob([data],{type:name.endsWith(".json")?"application/json":"image/svg+xml"}),u=URL.createObjectURL(b),a=document.createElement("a");
    a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),3000);
  }catch(e){toast("Export impossible.")}
}
const serialize=()=>JSON.stringify(people.map(({nom,ville,note,ll,z,color,tag})=>({nom,ville,note,ll,z,color,tag})),null,2);
function addPeople(a){
  if(a&&a.people)a=a.people;
  if(!Array.isArray(a))throw new Error("format");
  const key=p=>`${p.nom}|${p.ville}|${p.ll[0].toFixed(3)}|${p.ll[1].toFixed(3)}`;
  const seen=new Set(people.map(key));let n=0;
  a.forEach(x=>{
    let ll=Array.isArray(x.ll)&&x.ll.length===2&&x.ll.every(Number.isFinite)?x.ll:null,z=zones[x.z]?x.z:"m";
    if(!ll){const c=CITIES.find(c=>c[0].toLowerCase()===String(x.ville||"").toLowerCase());if(c){ll=[c[1],c[2]];z=c[4]||"m"}}
    if(!ll||!x.nom)return;
    const p={id:Date.now()+Math.random(),z,ll,nom:String(x.nom),ville:String(x.ville||""),note:String(x.note||""),color:okC(x.color),tag:LABELS.some(l=>l.id===x.tag)?x.tag:undefined};
    if(seen.has(key(p)))return;seen.add(key(p));people.push(p);n++;
  });
  return n;
}
$("imp").onclick=()=>{menu.classList.add("hide");$("file").click()};
$("file").onchange=async e=>{
  const f=e.target.files[0];e.target.value="";if(!f)return;
  try{const n=addPeople(JSON.parse(await f.text()));save();render();toast(n+" personne(s) importée(s).")}
  catch(err){toast("Fichier invalide : un tableau JSON est attendu.")}
};
$("expd").onclick=()=>saveFile("amis-france.json",serialize());

// Fichier de sauvegarde lié (File System Access API : Chrome / Edge)
const FSA=!!(window.showSaveFilePicker&&window.indexedDB);
let fh=null,linkState="none",wt=null;
const idb=(mode,fn)=>new Promise((res,rej)=>{
  const r=indexedDB.open("amis-france-fs",1);
  r.onupgradeneeded=()=>r.result.createObjectStore("h");
  r.onerror=()=>rej(r.error);
  r.onsuccess=()=>{const tx=r.result.transaction("h",mode),q=fn(tx.objectStore("h"));tx.oncomplete=()=>res(q&&q.result);tx.onerror=()=>rej(tx.error)};
});
function linkUI(){
  $("lnk").textContent=linkState==="on"?`Fichier lié : ${fh.name}`:linkState==="need"?`Réautoriser « ${fh.name} »`:"Lier un fichier de sauvegarde…";
  $("unl").classList.toggle("hide",linkState==="none");
  $("gear").classList.toggle("on",linkState==="on");
}
async function writeLinked(){
  if(!fh||linkState!=="on")return;
  try{const w=await fh.createWritable();await w.write(serialize());await w.close()}
  catch(e){linkState="need";linkUI();toast("Sauvegarde automatique interrompue : réautorisez le fichier lié dans les réglages.")}
}
function queueLinked(){if(fh&&linkState==="on"){clearTimeout(wt);wt=setTimeout(writeLinked,300)}}
async function loadLinked(merge){
  try{
    const t=await (await fh.getFile()).text();
    if(t.trim()){const n=addPeople(JSON.parse(t));if(n){try{localStorage.setItem("amis-france",JSON.stringify(people))}catch(e){}render();return n}}
  }catch(e){}
  return 0;
}
$("lnk").onclick=async()=>{
  menu.classList.add("hide");
  try{
    if(linkState==="need"){
      if(await fh.requestPermission({mode:"readwrite"})!=="granted")return;
      linkState="on";await loadLinked();await writeLinked();linkUI();toast("Fichier lié réautorisé.");return;
    }
    if(linkState==="on"){await writeLinked();toast("Données enregistrées dans « "+fh.name+" ».");return}
    fh=await showSaveFilePicker({suggestedName:"amis-france.json",types:[{description:"Données JSON",accept:{"application/json":[".json"]}}]});
    linkState="on";
    const n=await loadLinked();
    await writeLinked();
    try{await idb("readwrite",s=>s.put(fh,"fh"))}catch(e){}
    linkUI();toast(`Fichier lié : « ${fh.name} ».${n?` ${n} personne(s) ajoutée(s) depuis le fichier.`:""}`);
  }catch(e){
    if(e&&e.name==="AbortError")return;
    fh=null;linkState="none";linkUI();
    toast("Fichier lié indisponible ici : utilisez Chrome ou Edge avec la version locale (index.html).");
  }
};
$("unl").onclick=()=>{menu.classList.add("hide");clearTimeout(wt);fh=null;linkState="none";try{idb("readwrite",s=>s.delete("fh"))}catch(e){}linkUI();toast("Fichier lié dissocié.")};
if(!FSA)$("lnk").classList.add("hide");
else idb("readonly",s=>s.get("fh")).then(async hd=>{
  if(!hd)return;
  fh=hd;linkState=(await hd.queryPermission({mode:"readwrite"}))==="granted"?"on":"need";linkUI();
  if(linkState==="on"&&!people.length)await loadLinked();
}).catch(()=>{});

const XCSS=`.rv{fill:none;stroke-linecap:butt;stroke-linejoin:round;vector-effect:non-scaling-stroke}.bd{fill:none;stroke:${getComputedStyle(land.select(".bd").node()).stroke};stroke-width:.5;stroke-linejoin:round;stroke-linecap:round;vector-effect:non-scaling-stroke}.bi,.bo{fill:none;stroke:${V("--ink")};stroke-width:.8;stroke-linejoin:round;stroke-linecap:round;vector-effect:non-scaling-stroke}.rr{stroke:${V("--fill")};stroke-width:.6}.reg{fill:${V("--fill")};stroke:${V("--ink")};stroke-width:.8;stroke-linejoin:round;vector-effect:non-scaling-stroke}.city circle{fill:${V("--dim")}}.city text{fill:${V("--dim")};font-size:10.5px;text-anchor:middle}.dl{fill:${V("--dim")};font-size:9.5px}.pt circle{fill:transparent;stroke:${V("--ink")};stroke-width:1.6}.pt text{fill:${V("--ink")};font-size:12px;font-weight:600;text-anchor:middle;paint-order:stroke;stroke:${V("--bg")};stroke-width:3px}text{font-family:Inter,Helvetica,Arial,sans-serif}`;
function svgStr(){
  const c=svg.node().cloneNode(true);
  c.setAttribute("xmlns",NS);c.setAttribute("viewBox",`${FB.x} ${FB.y} ${FB.w} ${FB.h}`);
  c.setAttribute("width",Math.round(FB.w*2));c.setAttribute("height",Math.round(FB.h*2));c.removeAttribute("style");
  c.querySelectorAll(".draft,.hl").forEach(n=>n.remove());
  const RL=svg.node().querySelectorAll(".rv");
  c.querySelectorAll(".rv").forEach((n,i)=>{const s=getComputedStyle(RL[i]);n.setAttribute("stroke",s.stroke);n.setAttribute("stroke-width",s.strokeWidth)});
  c.querySelectorAll('[display="none"]').forEach(n=>n.remove());
  c.querySelectorAll(".city .cs").forEach(n=>n.setAttribute("transform",`scale(${1/K})`));
  const st=document.createElementNS(NS,"style");st.textContent=XCSS;
  const bg=document.createElementNS(NS,"rect");
  [["x",FB.x],["y",FB.y],["width",FB.w],["height",FB.h]].forEach(([k,v])=>bg.setAttribute(k,v));bg.setAttribute("fill",V("--bg"));
  c.insertBefore(bg,c.firstChild);c.insertBefore(st,c.firstChild);
  return new XMLSerializer().serializeToString(c);
}
$("exps").onclick=()=>saveFile("carte-amis.svg",svgStr());
$("expp").onclick=()=>{
  const img=new Image();
  img.onload=()=>{
    const cv=document.createElement("canvas");cv.width=Math.round(FB.w*2);cv.height=Math.round(FB.h*2);
    cv.getContext("2d").drawImage(img,0,0,cv.width,cv.height);
    cv.toBlob(b=>b?saveFile("carte-amis.png",b):toast("Export PNG impossible."),"image/png");
  };
  img.onerror=()=>toast("Export PNG impossible.");
  img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svgStr());
};
render();

// Recherche de ville / village
const q=$("q"),res=$("res");
const nz=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[’'\-]/g," ").trim();
let NORM=null,hits=[],sel=0;
function find(s){
  s=nz(s);if(!s)return[];
  NORM=NORM||CITIES.map(c=>nz(c[0]));
  const a=[],b=[];
  for(let i=0;i<CITIES.length&&a.length<8;i++){
    const n=NORM[i];
    if(n.startsWith(s))a.push(CITIES[i]);
    else if(b.length<8&&n.includes(" "+s))b.push(CITIES[i]);
  }
  return a.concat(b).slice(0,8);
}
function suggest(input,list,pick,onFocus){
  let hits=[],sel=0;
  const open=()=>!list.classList.contains("hide");
  const show=()=>{
    hits=find(input.value);sel=0;
    list.innerHTML=hits.map((c,i)=>`<button type="button" class="ri${i?"":" on"}" data-i="${i}">${esc(c[0])}<span>${esc(regionOf(c[4]||"m",[c[1],c[2]])||c[4]||"")}</span></button>`).join("");
    list.classList.toggle("hide",!hits.length);
  };
  const choose=c=>{input.value=c[0];list.classList.add("hide");pick(c)};
  input.addEventListener("input",show);
  input.addEventListener("focus",()=>{if(onFocus&&input.value)show()});
  input.addEventListener("keydown",e=>{
    if(e.key==="Escape"){list.classList.add("hide");return}
    if(!open())return;
    if(e.key==="ArrowDown"||e.key==="ArrowUp"){
      e.preventDefault();sel=(sel+(e.key==="ArrowDown"?1:hits.length-1))%hits.length;
      [...list.children].forEach((b,i)=>b.classList.toggle("on",i===sel));
    }else if(e.key==="Enter"){e.preventDefault();choose(hits[sel])}
  });
  list.addEventListener("mousedown",e=>e.preventDefault());
  list.addEventListener("click",e=>{const b=e.target.closest(".ri");if(b)choose(hits[+b.dataset.i])});
  document.addEventListener("click",e=>{if(!list.parentNode.contains(e.target))list.classList.add("hide")});
}
function go(c){
  const z=c[4]||"m",v=z==="m"?"m":"d";
  q.blur();
  if(view!==v)setView(v);
  const [px,py]=zones[z].proj([c[1],c[2]]);
  const k=Math.min(120,Math.max(z==="m"?6:5,MINK[c[3]-1]*1.2));
  hl.selectAll("*").remove();
  hl.append("g").attr("transform",`translate(${px},${py})`).append("g").attr("class","cs").html('<circle r="10"></circle>');
  svg.transition().duration(800).call(zoom.transform,d3.zoomIdentity.translate(FB.x+FB.w/2-k*px,FB.y+FB.h/2-k*py).scale(k));
}
suggest(q,res,go,true);
q.addEventListener("keydown",e=>{if(e.key==="Escape"){q.value="";hl.selectAll("*").remove()}});
suggest($("ville"),$("vres"),()=>$("note").focus(),false);

// Affichage des routes et des délimitations de régions
$("rgtog").onchange=e=>land.select(".bi").attr("display",e.target.checked?null:"none");
$("dptog").onchange=e=>land.select(".bd").attr("display",e.target.checked?null:"none");
$("rvtog").onchange=e=>rivers.attr("display",e.target.checked?null:"none");
