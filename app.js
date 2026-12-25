const $=id=>document.getElementById(id),listBox=$('list'),statusBox=$('status'),radius=$('radius'),query=$('query'),gps=$('gps'),stations=$('stations');
const locs=[['東京駅',35.68124,139.76712],['浦安駅',35.6659,139.892],['横浜駅',35.466,139.622],['鎌倉駅',35.319,139.55],['沼津駅',35.103,138.86],['大洗駅',36.315,140.563],['京都駅',34.985,135.758],['宇治駅（JR）',34.89,135.801],['大阪駅',34.702,135.495],['名古屋駅',35.17,136.881],['金沢駅',36.578,136.648],['札幌駅',43.068,141.351],['仙台駅',38.26,140.882],['広島駅',34.398,132.475],['博多駅',33.59,130.42],['那覇空港駅',26.206,127.652]];
locs.forEach(([n],i)=>stations.add(new Option(n,i)));
for(let n of [.1,.5,1,2,3,5,10,15,20,30,50,75,100,200,500])radius.add(new Option(n<1?n*1000+' m':n+' km',n,false,n===20));
const map=L.map('map',{maxZoom:18,minZoom:2,zoomSnap:.25,doubleClickZoom:false}),layer=L.layerGroup().addTo(map);
let tiles=L.tileLayer('https://cyberjapandata.gsi.go.jp/xyz/pale/{z}/{x}/{y}.png',{attribution:'<a href="https://maps.gsi.go.jp/development/ichiran.html">地理院タイル</a>',maxZoom:18}).addTo(map);
const norm=s=>s.normalize('NFKC').toLowerCase(),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const points=titles.flatMap(([title,year,id,ps])=>ps.map(([name,pref,x,y,ep,s,pid,note])=>({title,name,pref,pos:L.latLng(x,y),scene:(typeof ep==='number'?'第'+ep+'話':ep)+(s?'　'+Math.floor(s/60)+':'+String(s%60).padStart(2,'0')+'頃':''),note,key:norm([title,name,pref].join(' '))})));
let origin=L.latLng(locs[0].slice(1)),label='東京駅（サンプル）',circle,dot,results=[],active=-1,req=0,warning='';
const dist=d=>d<1000?Math.round(d)+' m':(d/1000).toFixed(1)+' km';
function info(){statusBox.textContent='検索の中心　'+label+'　'+warning}
function reset(){map.fitBounds(circle.getBounds(),{padding:[12,12],animate:false})}
function render(fit=true){
 map.closePopup();active=-1;
 const r=Number(radius.value)*1000,q=norm(query.value.trim()).split(/\s+/);
 results=points.filter(p=>q.every(v=>p.key.includes(v))).map(p=>({...p,d:origin.distanceTo(p.pos)})).filter(p=>p.d<=r).sort((a,b)=>a.d-b.d);
 $('count').textContent=results.length+'件';
 listBox.innerHTML=results.map((p,i)=>'<button class="card" data-i="'+i+'"><i>'+(i+1)+'</i><span><em>'+esc(p.title)+'</em><b>'+esc(p.name)+'</b><small>'+esc(p.pref)+' · '+esc(p.scene)+'</small></span><u>'+dist(p.d)+'</u></button>').join('')||'<div class="empty">条件に合う聖地がありません。半径を広げるか、絞り込みを解除してください。</div>';
 listBox.scrollTop=0;
 if(circle){circle.remove();dot.remove()}
 circle=L.circle(origin,{radius:r,color:'#108b98',weight:1.5,dashArray:'6 5',fillOpacity:.045,interactive:false}).addTo(map);
 dot=L.marker(origin,{interactive:false,zIndexOffset:2000,icon:L.divIcon({className:'',html:'<span class="center"></span>',iconSize:[18,18]})}).addTo(map);
 if(fit)reset();pins();info()
}
function detail(i){let p=results[i];return '<div class="anime">'+esc(p.title)+'</div><b>'+esc(p.name)+'</b>'+dist(p.d)+' · '+esc(p.scene)+'<br>'+esc(p.note)+'<a target="_blank" rel="noreferrer" href="https://www.google.com/maps/search/?api=1&query='+p.pos.lat+','+p.pos.lng+'">Google マップで開く ↗</a>'}
function focusSpot(i,fromList){
 active=i;listBox.querySelector('.active')?.classList.remove('active');let card=listBox.children[i];card.classList.add('active');
 if(fromList&&innerWidth<=680)$('map').scrollIntoView({block:'center'});
 if(!fromList&&innerWidth>680)listBox.scrollTop+=card.getBoundingClientRect().top-listBox.getBoundingClientRect().top;
 let pos=results[i].pos;map.setView(pos,Math.max(15,map.getZoom()),{animate:false});pins();L.popup({offset:[0,-13],maxWidth:230}).setLatLng(pos).setContent(detail(i)).openOn(map)
}
function pins(){
 layer.clearLayers();let cells=new Map();
 results.forEach((p,i)=>{let xy=map.project(p.pos),key=i===active?'selected':Math.round(xy.x/48)+'/'+Math.round(xy.y/48);if(!cells.has(key))cells.set(key,[]);cells.get(key).push(i)});
 for(let ids of cells.values()){
 let i=ids[0],p=results[i],many=ids.length>1;
 L.marker(p.pos,{title:many?ids.length+'件':p.name,zIndexOffset:i===active?2500:0,icon:L.divIcon({className:'',iconSize:[32,32],html:'<span class="pin '+(many?'cluster':i===active?'chosen':'')+'">'+(many?ids.length:i+1)+'</span>'})}).addTo(layer).on('click',()=>{
 if(!many)return focusSpot(i,false);
 let b=L.latLngBounds(ids.map(j=>results[j].pos));
 if(map.getZoom()>=18||b.getNorthEast().equals(b.getSouthWest()))L.popup().setLatLng(p.pos).setContent(ids.map(detail).join('<hr>')).openOn(map);
 else map.setView(b.getCenter(),Math.min(18,map.getZoom()+2),{animate:false})
 })
 }}
function setOrigin(pos,name){req++;gps.disabled=false;origin=L.latLng(pos).wrap();label=name;warning='';render()}
function manual(p){setOrigin(p,'地図上の指定地点（'+p.lat.toFixed(4)+', '+p.wrap().lng.toFixed(4)+'）')}
$('recenter').onclick=()=>manual(map.getCenter());
map.on('zoomend',pins).on('click',e=>{let btn=document.createElement('button');btn.textContent='ここを中心に探す';btn.onclick=()=>manual(e.latlng);L.popup().setLatLng(e.latlng).setContent(btn).openOn(map)});
$('choose').onclick=()=>{let [name,...pos]=locs[stations.value];$('places').close();setOrigin(pos,name)};
listBox.onclick=e=>{let b=e.target.closest('.card');if(b)focusSpot(+b.dataset.i,true)};
radius.onchange=()=>render();query.oninput=()=>render(false);
gps.onclick=()=>{let token=++req;gps.disabled=true;warning='現在地を取得中…';info();
 function fail(){if(token!==req)return;gps.disabled=false;warning='現在地を取得できません。位置情報の許可を確認するか、地点を選んでください。';info()}
 if(!navigator.geolocation)return fail();
 navigator.geolocation.getCurrentPosition(({coords:c})=>{if(token===req)setOrigin([c.latitude,c.longitude],'現在地（精度 約'+Math.round(c.accuracy)+'m）')},fail,{enableHighAccuracy:true,timeout:12000,maximumAge:30000})};
map.setView(origin,10);render()
