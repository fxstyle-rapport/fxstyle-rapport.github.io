"use strict";
(function () {
 const data = window.FX_CATALOG;
 const byId = id => document.getElementById(id);
 const el = (tag, text, className) => {const node=document.createElement(tag); if(text!=null)node.textContent=text; if(className)node.className=className; return node;};
 const links=Array.from(document.querySelectorAll('[data-page]'));
 const pages=Array.from(document.querySelectorAll('main .page'));
 function route() {
  const candidate=location.hash.slice(1);
  if(candidate==="content") return;
  const id=pages.some(p=>p.id===candidate)?candidate:"overview";
  pages.forEach(p=>p.hidden=p.id!==id);
  links.forEach(a=>{if(a.dataset.page===id)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");});
 }
 window.addEventListener("hashchange",route); route();
 if(!data){["source-list","country-list","archive-list","observation-list"].forEach(id=>byId(id).textContent="Catalogue unavailable.");return;}
 const filter=(items,query,fields)=>{const q=query.trim().toLowerCase();return items.filter(item=>fields.some(field=>String(item[field]??"").toLowerCase().includes(q)));};
 const count=(id,n,singular)=>{byId(id).textContent=n+" "+singular+(n===1?"":"s")+" found";};
 const empty=(parent)=>parent.append(el("p","No matching records.","empty"));
 let region="all";
 function renderCountries(){
  const rows=filter(data.countries.filter(c=>region==="all"||c.region===region),byId("country-search").value,["name","institution","topics"]);
  const parent=byId("country-list");parent.replaceChildren();count("country-results",rows.length,"profile");
  rows.forEach(c=>{const item=el("article",null,"card research-card");item.append(el("h3",c.name),el("p",c.institution),el("p",c.topics),el("span",data.observations.some(o=>o.location===c.name)?"Historical observations available":"No observations loaded","pill"));parent.append(item);});
  if(!rows.length)empty(parent);
 }
 const regionButtons=Array.from(document.querySelectorAll("[data-region]"));
 regionButtons.forEach(b=>b.addEventListener("click",()=>{region=b.dataset.region;regionButtons.forEach(x=>{const active=x===b;x.classList.toggle("active",active);x.setAttribute("aria-pressed",String(active));});renderCountries();}));
 byId("country-search").addEventListener("input",renderCountries);
 function renderArchives(){
  const rows=filter(data.archive,byId("archive-search").value,["date","title","file"]);
  const parent=byId("archive-list");parent.replaceChildren();count("archive-results",rows.length,"document");
  rows.forEach(a=>{const row=el("div",null,"source-row");const info=el("div");info.append(el("strong",a.date+" · "+a.title),el("p",a.file,"archive-name"),el("p",Math.round(a.bytes/1024)+" KB"));const details=el("details",null,"detail");details.append(el("summary","File fingerprint"),el("p",a.sha,"archive-name"));info.append(details);row.append(info,el("span","Archived","pill"));parent.append(row);});
  if(!rows.length)empty(parent);
 }
 byId("archive-search").addEventListener("input",renderArchives);
 function renderSources(){
  const rows=filter(data.sources,byId("source-search").value,["name","coverage","type"]);
  const parent=byId("source-list");parent.replaceChildren();count("source-results",rows.length,"source");
  rows.forEach(s=>{const row=el("div",null,"source-row"),info=el("div"),a=el("a",s.name,"source-link");a.href=s.url;a.target="_blank";a.rel="noopener noreferrer";info.append(a,el("p",s.coverage+" · "+s.type));row.append(info,el("span",s.name==="World Bank"?"Static snapshot":"Not connected","pill"));parent.append(row);});
  if(!rows.length)empty(parent);
 }
 byId("source-search").addEventListener("input",renderSources);
 function renderObservations(){
  const indicator=byId("indicator-select").value||"GDP growth";
  const rows=data.observations.filter(o=>o.indicator===indicator&&o.status==="source-checked");
  const parent=byId("observation-list");parent.replaceChildren();
  rows.forEach(o=>{
    const item=el("article",null,"card metric");
    const formatted=new Intl.NumberFormat("en-US",{maximumFractionDigits:2}).format(o.value);
    const a=el("a","World Bank source ↗","source-link");a.href=o.sourceUrl;a.target="_blank";a.rel="noopener noreferrer";
    item.append(el("div",o.location,"label"),el("div",formatted+(o.unit==="%"?"%":" "+o.unit),"value"),el("p",o.period+" · "+o.indicator,"hint"),a);
    parent.append(item);
  });
  if(!rows.length)empty(parent);
 }
 byId("indicator-select").addEventListener("change",renderObservations);
 renderObservations();
 byId("observation-count").textContent=data.observations.filter(o=>o.status==="source-checked"||o.status==="verified").length;
 byId("source-count").textContent=data.sources.length;
 byId("economy-count").textContent=data.countries.length;
 byId("archive-count").textContent=data.archive.length;
 renderCountries();renderArchives();renderSources();
})();