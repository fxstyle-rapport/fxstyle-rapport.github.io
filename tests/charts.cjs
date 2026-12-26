const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
class E {
 constructor(){this.children=[];this.value='';this.style={};this.events={};this.hidden=false;}
 append(...items){this.children.push(...items);}
 replaceChildren(){this.children=[];}
 addEventListener(name,fn){this.events[name]=fn;}
}
const nodes={};for(const m of read('index.html').matchAll(/\bid="([^"]+)"/g))nodes[m[1]]=new E();
const ctx={window:{addEventListener(){}},document:{getElementById:id=>nodes[id],createElement:()=>new E()}};
vm.createContext(ctx);vm.runInContext(read('data/history.js'),ctx);vm.runInContext(read('assets/charts.js'),ctx);
const h=ctx.window.FX_HISTORY,m=ctx.window.FX_CHART_MODEL;
assert.equal(h.series.length,6);assert.equal(h.series.reduce((sum,s)=>sum+s.values.length,0),90);
for(const s of h.series){assert.equal(s.values.length,15);assert(s.values.every(Number.isFinite));assert(s.sourceUrl.startsWith('https://fred.stlouisfed.org/data/'));assert.equal(s.publishedAt,null);assert.equal(s.status,'source-checked');}
assert.equal(nodes['chart-table-body'].children.length,15);
assert.equal(nodes['chart-sources'].children.length,3);
assert.equal(nodes['chart-status'].textContent,'45 source-checked observations · 2010–2024');
nodes['chart-country'].value='Mali';nodes['chart-period'].value='2020';nodes['chart-indicator'].value='Population';nodes['chart-indicator'].events.change();
assert.equal(nodes['chart-table-body'].children.length,5);
assert.equal(nodes['chart-table-body'].children.at(-1).children[1].textContent,'24,478,595');
assert.equal(nodes['chart-sources'].children.length,1);
assert.equal(m.axisFor(m.selectSeries(h,'Population','all',2010)).min,0);
const all=m.selectSeries(h,'Life expectancy at birth','all',2010),axis=m.axisFor(all);assert(axis.min<=55.993&&axis.max>=78.890243902439);
assert.equal(m.selectSeries(h,'Life expectancy at birth','China',2020).series[0].points[4].value,78.017);
const missing={...h,series:[{...h.series[0],values:[null,...h.series[0].values.slice(1)]}]};
assert.equal(m.selectSeries(missing,'Life expectancy at birth','all',2010).series[0].points[0].value,null);
console.log('PASS: 90 source-linked observations, indicator/country/period filters, table, axis, missing values (DOM mock).');
