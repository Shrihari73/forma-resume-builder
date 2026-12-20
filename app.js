const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const DB_KEY = "forma-resume-v1";
const COLLECTION_KEY = "forma-resumes-v1";
const clone = x => JSON.parse(JSON.stringify(x));
function structuredCloneSafe(x){return clone(x)}
const defaultData = {
  id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
  name:"Alex Morgan", role:"Frontend Developer", email:"alex.morgan@email.com", phone:"+91 98765 43210",
  location:"Chennai, India", website:"linkedin.com/in/alexmorgan",
  summary:"Curious frontend developer who enjoys turning complex problems into simple, accessible digital experiences. Comfortable with JavaScript, responsive design and collaborating across teams to ship thoughtful products.",
  skills:"JavaScript, HTML5, CSS3, React, Responsive Design, Git",
  experience:[{title:"Frontend Development Intern",company:"BrightLabs Studio",dates:"Jun 2025 – Aug 2025",description:"Built responsive interface components and improved page usability across desktop and mobile screens."}],
  education:[{degree:"B.Sc. Computer Science",school:"City College",dates:"2023 – 2026",description:"Relevant coursework: Web Development, Data Structures, Database Systems."}],
  projects:[{title:"Campus Connect",dates:"2025",description:"Created a student community portal with event listings, responsive layouts and accessible navigation."}],
  sectionOrder:["summary","experience","education","projects","skills"],
  template:"classic", updatedAt:new Date().toISOString()
};
let data = structuredCloneSafe(defaultData), zoom=0.8, dragSource=null, saveTimer=null;
function escapeHTML(v=""){return String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function toast(msg){const el=$("#toast");el.textContent=msg;el.classList.add("show");clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove("show"),2300)}
function setStatus(msg="All changes saved"){ $("#save-status").innerHTML=`<i></i> ${msg}` }
function readForm(){
  $$("[data-field]").forEach(el=>{data[el.dataset.field]=el.value});
  ["experience","education","projects"].forEach(type=>{
    data[type]= $$(".repeat-card",$("#"+type+"-list")).map(card=>{
      const obj={};$$("[data-key]",card).forEach(el=>obj[el.dataset.key]=el.value);return obj;
    });
  });
}
function fillForm(){
  ["name","role","email","phone","location","website","summary","skills"].forEach(k=>{const el=$("#"+k);if(el)el.value=data[k]||""});
  renderRepeat("experience");renderRepeat("education");renderRepeat("projects");renderOrder();$$(".template-option").forEach(b=>b.classList.toggle("selected",b.dataset.template===data.template));renderPreview();updateCompletion();
}
const fields={
 experience:[["title","Job title"],["company","Company"],["dates","Dates"],["description","What did you do?"]],
 education:[["degree","Degree / qualification"],["school","School / institution"],["dates","Dates"],["description","Details (optional)"]],
 projects:[["title","Project name"],["dates","Year"],["description","Project description"]]
};
function renderRepeat(type){
 const host=$("#"+type+"-list");host.innerHTML="";
 (data[type]||[]).forEach((item,i)=>{
  const card=document.createElement("div");card.className="repeat-card";
  card.innerHTML=`<button class="remove-item" type="button" aria-label="Remove item">×</button><div class="repeat-grid">${fields[type].map(([key,label])=>`<label class="field ${key==="description"?"full":""}"><span>${label}</span>${key==="description"?`<textarea rows="2" data-key="${key}" placeholder="${label}">${escapeHTML(item[key]||"")}</textarea>`:`<input data-key="${key}" value="${escapeHTML(item[key]||"")}" placeholder="${label}">`}</label>`).join("")}</div>`;
  card.querySelector(".remove-item").addEventListener("click",()=>{readForm();data[type].splice(i,1);renderRepeat(type);refresh()});
  host.append(card);
 });
}
function sectionMarkup(key){
 const titles={summary:"Profile",experience:"Experience",education:"Education",projects:"Projects",skills:"Skills"};
 let body="";
 if(key==="summary") body=data.summary?`<p>${escapeHTML(data.summary)}</p>`:"";
 if(key==="skills") body=data.skills?`<p class="resume-skills">${escapeHTML(data.skills).split(",").map(s=>s.trim()).filter(Boolean).join(" · ")}</p>`:"";
 if(["experience","education","projects"].includes(key)){
  body=(data[key]||[]).map(item=>{
   const title=item.title||item.degree||"";
   const sub=item.company||item.school||"";
   return `<div class="resume-entry"><div class="resume-entry-head"><span>${escapeHTML(title)}</span><span>${escapeHTML(item.dates||"")}</span></div>${sub?`<div class="resume-entry-sub">${escapeHTML(sub)}</div>`:""}${item.description?`<p>${escapeHTML(item.description)}</p>`:""}</div>`;
  }).join("");
 }
 if(!body.trim())return "";
 return `<section class="resume-section"><h2>${titles[key]}</h2>${body}</section>`;
}
function renderPreview(){
 const paper=$("#resume-paper");paper.className="resume-paper template-"+data.template;
 const contact=[data.email,data.phone,data.location,data.website].filter(Boolean).map(escapeHTML).join("　•　");
 const head=`<header class="resume-header"><h1>${escapeHTML(data.name||"Your Name")}</h1><div class="resume-role">${escapeHTML(data.role||"Professional Title")}</div><div class="resume-contact">${contact}</div></header>`;
 if(data.template==="modern"){
  const side=["skills","education"].map(sectionMarkup).join("");
  const main=["summary","experience","projects"].map(sectionMarkup).join("");
  paper.innerHTML=`<aside class="resume-sidebar">${head}${side}</aside><div class="resume-main">${main}</div>`;
 }else{
  paper.innerHTML=head+data.sectionOrder.map(sectionMarkup).join("");
 }
 paper.style.transform=`scale(${zoom})`;paper.style.marginBottom=`${(zoom-1)*650}px`;
}
function updateCompletion(){
 const checks=[data.name,data.email,data.role,data.summary,data.skills,(data.education||[]).length,(data.experience||[]).length,(data.projects||[]).length];
 const score=Math.round(checks.filter(x=>Array.isArray(x)?x>0:!!String(x||"").trim()).length/checks.length*100);
 $("#completion-value").textContent=score+"%";$("#completion-ring").style.background=`conic-gradient(var(--purple) ${score}%,#eeedfa 0)`;
 $("#completion-caption").textContent=score>=85?"Looking great — ready to share":score>=55?"Nice progress — add a little more":"A good start — keep going";
}
function refresh(){renderPreview();updateCompletion();scheduleSave()}
function scheduleSave(){setStatus("Saving…");clearTimeout(saveTimer);saveTimer=setTimeout(()=>{readForm();data.updatedAt=new Date().toISOString();localStorage.setItem(DB_KEY,JSON.stringify(data));upsertCollection(data);setStatus();updateCounts()},350)}
function getCollection(){try{return JSON.parse(localStorage.getItem(COLLECTION_KEY)||"[]")}catch{return[]}}
function upsertCollection(item){let list=getCollection();const i=list.findIndex(x=>x.id===item.id);if(i>=0)list[i]=clone(item);else list.unshift(clone(item));localStorage.setItem(COLLECTION_KEY,JSON.stringify(list))}
function updateCounts(){$("#resume-count").textContent=getCollection().length}
function renderOrder(){
 const host=$("#section-order");host.innerHTML="";
 const labels={summary:"Professional summary",experience:"Work experience",education:"Education",projects:"Projects",skills:"Skills"};
 data.sectionOrder.forEach((key,i)=>{
  const row=document.createElement("div");row.className="order-item";row.draggable=true;row.dataset.key=key;
  row.innerHTML=`<span class="drag-handle">⠿</span><span>${labels[key]}</span><div class="order-controls"><button type="button" aria-label="Move up">↑</button><button type="button" aria-label="Move down">↓</button></div>`;
  const move=delta=>{const n=i+delta;if(n<0||n>=data.sectionOrder.length)return;[data.sectionOrder[i],data.sectionOrder[n]]=[data.sectionOrder[n],data.sectionOrder[i]];renderOrder();refresh()};
  row.querySelectorAll("button")[0].onclick=()=>move(-1);row.querySelectorAll("button")[1].onclick=()=>move(1);
  row.addEventListener("dragstart",()=>{dragSource=key;row.classList.add("dragging")});
  row.addEventListener("dragend",()=>row.classList.remove("dragging"));
  row.addEventListener("dragover",e=>e.preventDefault());
  row.addEventListener("drop",e=>{e.preventDefault();if(!dragSource||dragSource===key)return;const from=data.sectionOrder.indexOf(dragSource),to=data.sectionOrder.indexOf(key);data.sectionOrder.splice(from,1);data.sectionOrder.splice(to,0,dragSource);dragSource=null;renderOrder();refresh()});
  host.append(row);
 });
}
function addItem(type){readForm();data[type].push(Object.fromEntries(fields[type].map(([k])=>[k,""])));renderRepeat(type);refresh()}
function showView(view){
 $$(".view").forEach(v=>v.classList.toggle("active",v.id===view+"-view"));
 $$(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.view===view));
 $("#crumb-current").textContent=view==="saved"?"My resumes":"Resume builder";
 if(view==="saved")renderSaved();
 $("#sidebar").classList.remove("open");
}
function renderSaved(){
 const list=getCollection(),q=$("#search-resumes").value.toLowerCase();
 const shown=list.filter(x=>(x.name+" "+x.role).toLowerCase().includes(q));
 $("#saved-total").textContent=`${shown.length} resume${shown.length===1?"":"s"} saved`;
 const host=$("#saved-grid");host.innerHTML="";
 if(!shown.length){host.innerHTML='<div class="empty-state">No resumes found. Create a resume to see it here.</div>';return}
 shown.forEach(item=>{
  const card=document.createElement("div");card.className="saved-card";
  const thumb=document.createElement("div");thumb.className="saved-thumb";
  const mini=document.createElement("article");mini.className="resume-paper template-"+(item.template||"classic");
  mini.innerHTML=`<h1>${escapeHTML(item.name||"Your Name")}</h1><div class="resume-role">${escapeHTML(item.role||"")}</div><div class="resume-contact">${escapeHTML(item.email||"")}</div>${(item.sectionOrder||defaultData.sectionOrder).map(k=>{const old=data;data=item;const html=sectionMarkup(k);data=old;return html}).join("")}`;
  thumb.append(mini);
  card.append(thumb);
  const title=document.createElement("h3");title.textContent=item.name||"Untitled resume";
  const meta=document.createElement("p");meta.textContent=`${item.template||"classic"} template · Updated ${new Date(item.updatedAt||Date.now()).toLocaleDateString()}`;
  const actions=document.createElement("div");actions.className="saved-card-actions";
  const open=document.createElement("button");open.className="open-saved";open.textContent="Edit";open.onclick=()=>{data=clone(item);fillForm();showView("builder");toast("Resume opened")};
  const dup=document.createElement("button");dup.textContent="Duplicate";dup.onclick=()=>{const copy=clone(item);copy.id=String(Date.now());copy.name=(copy.name||"Resume")+" (copy)";copy.updatedAt=new Date().toISOString();upsertCollection(copy);renderSaved();updateCounts();toast("Resume duplicated")};
  const del=document.createElement("button");del.textContent="Delete";del.onclick=()=>{if(confirm("Delete this saved resume?")){localStorage.setItem(COLLECTION_KEY,JSON.stringify(getCollection().filter(x=>x.id!==item.id)));renderSaved();updateCounts();toast("Resume deleted")}};
  actions.append(open,dup,del);card.append(title,meta,actions);host.append(card);
 });
}
function exportJSON(){readForm();const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});downloadBlob(blob,`${slug(data.name)}-resume.json`);toast("Resume JSON exported")}
function downloadBlob(blob,name){const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function slug(s){return String(s||"resume").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"resume"}
function importJSON(file){
 if(!file)return;const reader=new FileReader();
 reader.onload=()=>{try{const obj=JSON.parse(reader.result);if(!obj||typeof obj!=="object"||!obj.name)throw Error("Invalid resume file");data={...clone(defaultData),...obj,id:String(Date.now()),sectionOrder:Array.isArray(obj.sectionOrder)?obj.sectionOrder:clone(defaultData.sectionOrder)};["experience","education","projects"].forEach(k=>{if(!Array.isArray(data[k]))data[k]=[]});fillForm();scheduleSave();toast("Resume imported successfully")}catch(e){toast("Could not import: check the JSON file")}};
 reader.readAsText(file);
}
function improveSummary(){
 readForm();const s=data.summary.trim();
 if(!s){toast("Add a short summary first");return}
 const additions=[" Focused on building accessible, responsive experiences and writing maintainable code."," Known for learning quickly, communicating clearly and taking ownership of tasks."];
 if(!/accessible|responsive/i.test(s))data.summary=s+additions[0];
 else if(!/communicat|ownership|collaborat/i.test(s))data.summary=s+additions[1];
 else data.summary=s.replace(/\.$/,"")+" with a practical, user-focused approach.";
 $("#summary").value=data.summary;refresh();toast("Writing suggestion applied — personalize it to stay accurate");
}
function init(){
 const saved=localStorage.getItem(DB_KEY);if(saved){try{data={...clone(defaultData),...JSON.parse(saved)}}catch{}}
 if(!getCollection().length)upsertCollection(data);
 fillForm();updateCounts();
 $("#zoom-label").textContent=Math.round(zoom*100)+"%";
 $$("[data-field]").forEach(el=>el.addEventListener("input",()=>{data[el.dataset.field]=el.value;refresh()}));
 ["experience","education","projects"].forEach(type=>{document.querySelector(`[data-add="${type}"]`).onclick=()=>addItem(type)});
 $$(".template-option").forEach(btn=>btn.onclick=()=>{data.template=btn.dataset.template;$$(".template-option").forEach(x=>x.classList.toggle("selected",x===btn));refresh()});
 $$(".nav-item").forEach(btn=>btn.onclick=()=>showView(btn.dataset.view));
 $("#export-json").onclick=exportJSON;
 $("#import-json").onchange=e=>{importJSON(e.target.files[0]);e.target.value=""};
 $("#download-pdf").onclick=()=>{readForm();renderPreview();requestAnimationFrame(()=>requestAnimationFrame(()=>window.print()))};
 $("#improve-summary").onclick=improveSummary;
 $("#zoom-in").onclick=()=>{zoom=Math.min(1.15,zoom+.05);$("#zoom-label").textContent=Math.round(zoom*100)+"%";renderPreview()};
 $("#zoom-out").onclick=()=>{zoom=Math.max(.55,zoom-.05);$("#zoom-label").textContent=Math.round(zoom*100)+"%";renderPreview()};
 $("#search-resumes").oninput=renderSaved;
 $("#new-resume").onclick=()=>{data=clone(defaultData);data.id=String(Date.now());data.name="";data.email="";data.summary="";data.experience=[];data.education=[];data.projects=[];fillForm();showView("builder");toast("New resume started")};
 $("#mobile-menu").onclick=()=>$("#sidebar").classList.toggle("open");
 $("#connection-label").textContent=navigator.onLine?"Ready to work offline":"Offline — saved data available";
 window.addEventListener("online",()=>$("#connection-label").textContent="Ready to work offline");
 window.addEventListener("offline",()=>$("#connection-label").textContent="Offline — saved data available");
 if("serviceWorker" in navigator && location.protocol!=="file:")window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
}
init();
