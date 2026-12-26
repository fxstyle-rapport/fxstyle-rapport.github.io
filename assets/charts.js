"use strict";
(function(){
 const history=window.FX_HISTORY;
 const byId=id=>document.getElementById(id);
 const colors={"United States":"#8BDDC0","China":"#EBC58A","Mali":"#AABAF8"};
 const dashes={"United States":[],"China":[8,4],"Mali":[2,5]};
 const number=(v,unit)=>v==null?"—":new Intl.NumberFormat("en-US",{maximumFractionDigits:unit==="years"?2:0}).format(v);
 function selectSeries(data,indicator,country,start){
  const years=Array.from({length:data.lastYear-Math.max(data.firstYear,start)+1},(_,i)=>Math.max(data.firstYear,start)+i);
  const series=data.series.filter(s=>s.indicator===indicator&&(country==="all"||s.location===country)).map(s=>({...s,points:years.map(year=>({year,value:s.values[year-data.firstYear]??null}))}));
  return {years,series,unit:series[0]?.unit||""};
 }
 function axisFor(model){
  const values=model.series.flatMap(s=>s.points.map(p=>p.value)).filter(Number.isFinite);
  if(!values.length)return null;
  if(model.unit==="years"){const min=Math.floor(Math.min(...values)/5)*5;const max=Math.ceil(Math.max(...values)/5)*5;return {min,max:max===min?max+5:max,step:5};}
  const max=Math.max(...values);const step=10**Math.floor(Math.log10(Math.max(max/5,1)));
  const nice=[1,2,5,10].map(x=>x*step).find(x=>x>=max/5)||step*10;
  return {min:0,max:Math.max(nice,Math.ceil(max/nice)*nice),step:nice};
 }
 window.FX_CHART_MODEL={selectSeries,axisFor};
 if(!history){byId("chart-status").textContent="Historical dataset unavailable.";return;}
 const controls=["chart-indicator","chart-country","chart-period"].map(byId);
 const canvas=byId("history-plot");
 let model;
 function element(tag,text){const node=document.createElement(tag);if(text!=null)node.textContent=text;return node;}
 function draw(){
  if(!model||!canvas.getContext||byId("charts").hidden)return;
  const width=canvas.clientWidth,height=canvas.clientHeight;
  if(!width||!height)return;
  const ratio=Math.min(window.devicePixelRatio||1,2);
  canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
  const ctx=canvas.getContext("2d");if(!ctx)return;
  ctx.setTransform(ratio,0,0,ratio,0,0);
  ctx.clearRect(0,0,width,height);
  const axis=axisFor(model);if(!axis)return;
  const left=61,right=15,top=18,bottom=34,plotW=Math.max(1,width-left-right),plotH=Math.max(1,height-top-bottom);
  const x=i=>left+i*plotW/Math.max(1,model.years.length-1);
  const y=v=>top+(axis.max-v)*plotH/(axis.max-axis.min);
  ctx.font="11px system-ui";ctx.textBaseline="middle";ctx.textAlign="right";
  for(let v=axis.min;v<=axis.max;v+=axis.step){
   const yy=y(v);ctx.strokeStyle="#344640";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(left,yy);ctx.lineTo(width-right,yy);ctx.stroke();ctx.fillStyle="#A8BAB2";
   const label=model.unit==="years"?String(v):new Intl.NumberFormat("en-US",{notation:"compact",maximumFractionDigits:1}).format(v);
   ctx.fillText(label,left-8,yy);
  }
  let tickEvery=Math.max(1,Math.ceil((model.years.length-1)/Math.max(1,Math.floor(plotW/58))));
  ctx.textAlign="center";ctx.textBaseline="top";
  model.years.forEach((year,i)=>{if((i%tickEvery===0&&i<model.years.length-1&&x(model.years.length-1)-x(i)>=44)||i===model.years.length-1){ctx.fillStyle="#A8BAB2";ctx.fillText(String(year),Math.min(width-18,Math.max(18,x(i))),height-bottom+9);}});
  for(const s of model.series){
   ctx.strokeStyle=colors[s.location];ctx.fillStyle=colors[s.location];ctx.lineWidth=2.4;ctx.lineJoin="round";ctx.setLineDash(dashes[s.location]||[]);
   ctx.beginPath();let drawing=false;
   s.points.forEach((p,i)=>{if(!Number.isFinite(p.value)){drawing=false;return;}if(drawing)ctx.lineTo(x(i),y(p.value));else{ctx.moveTo(x(i),y(p.value));drawing=true;}});
   ctx.stroke();ctx.setLineDash([]);
   s.points.forEach((p,i)=>{if(Number.isFinite(p.value)){ctx.beginPath();ctx.arc(x(i),y(p.value),2.8,0,Math.PI*2);ctx.fill();}});
  }
 }
 function render(){
  const indicator=controls[0].value||"Life expectancy at birth",country=controls[1].value||"all",start=Number(controls[2].value||2010);
  model=selectSeries(history,indicator,country,start);
  byId("chart-title").textContent=indicator;
  byId("chart-unit").textContent=model.unit==="years"?"Years":"Persons";
  const n=model.series.reduce((a,s)=>a+s.points.filter(p=>Number.isFinite(p.value)).length,0);
  byId("chart-status").textContent=n+" source-checked observations · "+model.years[0]+"–"+model.years.at(-1);
  const axis=axisFor(model);
  byId("chart-scale").textContent=axis?"Vertical axis: "+number(axis.min,model.unit)+" to "+number(axis.max,model.unit)+" "+model.unit+". Lines connect consecutive available annual observations; no missing values are estimated.":"No observations for this selection.";
  const legend=byId("chart-legend"),head=byId("chart-table-head"),body=byId("chart-table-body"),sources=byId("chart-sources");
  legend.replaceChildren();head.replaceChildren();body.replaceChildren();sources.replaceChildren();
  const header=element("tr"),year=element("th","Year");year.scope="col";header.append(year);
  for(const s of model.series){
   const key=element("span"),swatch=element("i");key.className="chart-key";swatch.style.borderTopColor=colors[s.location];swatch.style.borderTopStyle=s.location==="United States"?"solid":s.location==="China"?"dashed":"dotted";key.append(swatch,element("span",s.location));legend.append(key);
   const th=element("th",s.location);th.scope="col";header.append(th);
   const link=element("a",s.location+" · "+s.seriesId+" ↗");link.className="source-link";link.href=s.sourceUrl;link.target="_blank";link.rel="noopener noreferrer";sources.append(link);
  }
  head.append(header);
  model.years.forEach((yr,i)=>{const row=element("tr"),th=element("th",String(yr));th.scope="row";row.append(th);model.series.forEach(s=>row.append(element("td",number(s.points[i].value,model.unit))));body.append(row);});
  draw();
 }
 controls.forEach(c=>c.addEventListener("change",render));
 window.addEventListener("hashchange",draw);window.addEventListener("resize",draw);
 if(typeof ResizeObserver!=="undefined")new ResizeObserver(draw).observe(canvas);
 render();
})();
