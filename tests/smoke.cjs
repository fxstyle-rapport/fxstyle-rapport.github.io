const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const html=read('index.html');
class Element {
 constructor(id='',dataset={}){this.id=id;this.dataset=dataset;this.hidden=false;this.value='';this.children=[];this.attributes={};this.events={};this.classList={toggle(){}};}
 append(...items){this.children.push(...items);}
 replaceChildren(){this.children=[];}
 setAttribute(k,v){this.attributes[k]=v;}
 removeAttribute(k){delete this.attributes[k];}
 addEventListener(k,fn){this.events[k]=fn;}
 fire(k){this.events[k]();}
}
const nodes={};for(const m of html.matchAll(/\bid="([^"]+)"/g)){assert(!nodes[m[1]],'Duplicate id '+m[1]);nodes[m[1]]=new Element(m[1]);}
const pages=[...html.matchAll(/<section class="page" id="([^"]+)"/g)].map(m=>nodes[m[1]]);
const links=[...html.matchAll(/data-page="([^"]+)"/g)].map(m=>new Element('',{page:m[1]}));
const regions=[...html.matchAll(/data-region="([^"]+)"/g)].map(m=>new Element('',{region:m[1]}));
const doc={getElementById:id=>nodes[id],createElement:()=>new Element(),querySelectorAll:s=>({'[data-page]':links,'main .page':pages,'[data-region]':regions}[s])};
const events={};const ctx={window:{addEventListener:(n,fn)=>events[n]=fn},document:doc,location:{hash:''}};
vm.createContext(ctx);vm.runInContext(read('data/catalog.js'),ctx);vm.runInContext(read('assets/app.js'),ctx);
assert.equal(pages.length,8);
for(const p of pages){ctx.location.hash='#'+p.id;events.hashchange();assert.equal(p.hidden,false);assert.equal(pages.filter(x=>!x.hidden).length,1);assert.equal(links.filter(x=>x.attributes['aria-current']==='page').length,1);}
ctx.location.hash='#unknown';events.hashchange();assert.equal(nodes.overview.hidden,false);
assert.equal(nodes['country-list'].children.length,15);
regions.find(b=>b.dataset.region==='emerging').fire('click');assert.equal(nodes['country-list'].children.length,4);
nodes['country-search'].value='China';nodes['country-search'].fire('input');assert.equal(nodes['country-results'].textContent,'1 profile found');
nodes['country-search'].value='not-found';nodes['country-search'].fire('input');assert.equal(nodes['country-results'].textContent,'0 profiles found');
nodes['country-search'].value='';nodes['country-search'].fire('input');regions.find(b=>b.dataset.region==='africa').fire('click');assert.equal(nodes['country-list'].children.length,3);
nodes['archive-search'].value='2026-12-10';nodes['archive-search'].fire('input');assert.equal(nodes['archive-results'].textContent,'2 documents found');
nodes['source-search'].value='World Bank';nodes['source-search'].fire('input');assert.equal(nodes['source-results'].textContent,'1 source found');
assert.equal(nodes['observation-count'].textContent,9);
assert.equal(nodes['observation-list'].children.length,3);
nodes['indicator-select'].value='Life expectancy at birth';nodes['indicator-select'].fire('change');
assert.equal(nodes['observation-list'].children.length,3);
assert.equal(nodes['observation-list'].children[0].children[1].textContent,'79 years');
const keys=new Set();for(const o of ctx.window.FX_CATALOG.observations){assert(Number.isFinite(o.value));assert.equal(o.status,'source-checked');assert.equal(o.publishedAt,null);assert(o.sourceUrl.startsWith('https://data.worldbank.org/country/'));const key=o.location+o.indicator+o.period;assert(!keys.has(key));keys.add(key);}
for(const file of ['assets/styles.css','assets/app.js','data/catalog.js'])assert(fs.existsSync(path.join(root,file)));
assert.equal(ctx.window.FX_CATALOG.archive.length,3);
assert.equal(JSON.parse(read('data/observation.schema.json')).properties.status.enum.includes('verified'),true);
console.log('PASS: 8 routes, unknown hash, region and combined search, empty state, archive and source filters, local assets and schema. DOM mock; no browser rendering.');
