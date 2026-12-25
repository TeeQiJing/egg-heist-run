'use strict';
const $=i=>document.getElementById(i),R=Math.random,PI=Math.PI,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),pick=a=>a[R()*a.length|0];
const fmt=n=>{n=Math.floor(n);if(n<1000)return''+n;const u=['K','M','B','T','Qa','Qi','Sx'];let i=-1;while(n>=1000&&i<u.length-1){n/=1000;i++}return(n<10?n.toFixed(2):n<100?n.toFixed(1):n.toFixed(0))+u[i]};

/* ---------- game data ---------- */
const ZL=50,LANE=14;
const ZONES=[
 {n:'Meadow',g:'Grumpy goose',rec:5,inc:4,gr:0x7ccf5a,pa:0xf0d490,sky:0x8fd8ff},
 {n:'Desert',g:'Giant scorpion',rec:60,inc:30,gr:0xf4cf7a,pa:0xdda552,sky:0xffdf9e},
 {n:'Snowfield',g:'Yeti',rec:400,inc:220,gr:0xf1f7ff,pa:0xbcd8f2,sky:0xb5defc},
 {n:'Candy land',g:'Gummy bear',rec:2500,inc:1600,gr:0xffa9d6,pa:0xfff3dc,sky:0xffd0ec},
 {n:'Swamp',g:'Crocodile',rec:15000,inc:12000,gr:0x587a3f,pa:0x8c7648,sky:0x9cbb94},
 {n:'Coral sea',g:'Hungry shark',rec:90000,inc:9e4,gr:0xecd9a0,pa:0xd1b26f,sky:0x35b3d6},
 {n:'Volcano',g:'Fire dragon',rec:6e5,inc:7e5,gr:0x4a3336,pa:0x7a4b40,sky:0xb4452a},
 {n:'Moon',g:'Alien saucer',rec:4e6,inc:5.5e6,gr:0xaaa6cc,pa:0x8784b0,sky:0x1a1748}];
const RAR=[{n:'Common',c:'#f7f3e8',m:1,w:55},{n:'Rare',c:'#3aa0ff',m:2,w:27},{n:'Epic',c:'#b04dff',m:4,w:12},{n:'Legendary',c:'#ffb300',m:10,w:5},{n:'Secret',c:'#ff2d6f',m:30,w:1}];
/* pet: name, body, belly, ears, nose, extra */
const PETS=[['Chick',0xffd83d,0xfff0a0,'tuft','beak','wing'],['Bunny',0xffffff,0xffd3de,'long','nose',''],
 ['Fennec',0xf0b266,0xfff0d8,'cat','nose','tail'],['Tortoise',0x9dc65b,0xe8dfa0,'','','shell'],
 ['Penguin',0x2c3e60,0xffffff,'','beak','wing'],['Husky',0x7d8fa8,0xffffff,'cat','nose','tail'],
 ['Unicorn',0xffffff,0xffc4ea,'horn','nose','tail'],['Cupcake cat',0xff8fc4,0xfff0d0,'cat','nose','tuft'],
 ['Frog',0x57bd46,0xd8f0a0,'eyes','',''],['Axolotl',0xffa3b8,0xffd9e0,'gill','','tail'],
 ['Crab',0xf0533a,0xffb08e,'eyes','','claw'],['Octopus',0x9a62e0,0xd9b8ff,'','','legs'],
 ['Baby dragon',0x3fae6a,0xf6e48c,'horns','nose','wing'],['Phoenix',0xff6a1f,0xffd23d,'tuft','beak','wing'],
 ['Alien pup',0x76e060,0xd9ffce,'ant','','tail'],['Star cat',0x4a3fb0,0xffe26a,'cat','nose','tail']];
const SKINS=[['Runner',0,1,0xffcf9e,0xf4442e,0x2b5fc4,'cap'],['Chicken suit',2e3,1.15,0xffffff,0xffffff,0xffa51f,'comb'],['Ninja',3e4,1.3,0x2a2a38,0x2a2a38,0x2a2a38,'band'],
 ['Robot',5e5,1.5,0xb8c4d0,0x7f93a8,0x4c5b6e,'ant'],['Knight',8e6,1.75,0xc7d0dc,0x8fa0b8,0x5a6880,'plume'],['Dino',12e7,2,0x4cbf62,0x4cbf62,0x379a4b,'spike'],
 ['Astronaut',2e9,2.5,0xffffff,0xf0f0f6,0xd9dbe8,'visor'],['Golden king',4e10,3.2,0xffcf3a,0xffb300,0xe08f00,'crown']];
const UPS=[
 {k:'tr',n:'Treadmill',d:()=>`Gain ${fmt(gain())} speed per second, next ${fmt(gain()*1.7)}`,c:l=>60*3**l,max:40},
 {k:'pen',n:'Bigger pen',d:()=>`Room for ${4+S.pen} pets`,c:l=>150*6**l,max:8},
 {k:'shoe',n:'Quiet shoes',d:()=>`Guardians wake ${(.8+S.shoe*.15).toFixed(2)} s after you grab`,c:l=>500*8**l,max:5},
 {k:'arm',n:'Egg backpack',d:()=>`Carry ${1+S.arm} egg${S.arm?'s':''} per trip`,c:l=>4e3*80**l,max:2},
 {k:'luck',n:'Lucky charm',d:()=>`Better eggs appear, level ${S.luck}`,c:l=>1e3*10**l,max:6}];
const KEY='egg-heist-save';
const fresh=()=>({v:1,s:5,cash:0,tr:0,pen:0,shoe:0,arm:0,luck:0,pets:[],alb:{},skin:0,own:[0],rb:0,mute:false,t:Date.now(),stolen:0});
let S=fresh();
const mul=()=>(1+S.rb),gain=()=>2*1.7**S.tr*mul()*SKINS[S.skin][2];
const vel=s=>Math.min(64,9+6*Math.log10(s/5+1));
const petInc=p=>ZONES[p.k>>1].inc*RAR[p.r].m*(p.k&1?1.25:1)*mul();
const income=()=>S.pets.reduce((a,p)=>a+(p.h>0?0:petInc(p)),0);
const rbNeed=()=>1e6*5**S.rb;
const nestZ=i=>-(i*ZL+34);
const guardV=i=>{const D=-nestZ(i),T=D/vel(ZONES[i].rec);return (D+8-(i?1.5+i*.12:12))/(T-.8)};
function clean(d){const f=fresh(),o=fresh(),num=(v,m)=>{v=+v;return isFinite(v)?clamp(v,0,m):0};for(const k of['s','cash'])o[k]=num(d[k],1e30);o.s=Math.max(5,o.s);UPS.forEach(u=>o[u.k]=num(d[u.k],u.max)|0);o.rb=num(d.rb,99)|0;o.stolen=num(d.stolen,1e9)|0;o.mute=!!d.mute;o.t=num(d.t,Date.now())||f.t;
 o.pets=(Array.isArray(d.pets)?d.pets:[]).slice(0,4+o.pen).map(p=>({k:num(p&&p.k,15)|0,r:num(p&&p.r,4)|0,h:0}));for(const k in d.alb||{})if(/^(1[0-5]|[0-9])-[0-4]$/.test(k))o.alb[k]=1;
 o.own=[...new Set([0,...(Array.isArray(d.own)?d.own:[]).map(x=>num(x,7)|0)])];o.skin=o.own.includes(d.skin)?d.skin:0;return o}
function load(d){try{d=d||JSON.parse(localStorage.getItem(KEY))}catch(e){}
 if(d&&d.v){S=clean(d);const sec=clamp((Date.now()-S.t)/1000,0,7200);if(sec>60){const got=income()*sec*.5;S.cash+=got;return got}}return 0}
function save(){S.t=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}

/* ---------- three setup ---------- */
if(!window.THREE){$('go').textContent='Could not load 3D';throw new Error('no three')}
const T=THREE,ren=new T.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'});
let pr=Math.min(devicePixelRatio||1,2);ren.setPixelRatio(pr);ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(62,1,.1,190);scene.fog=new T.Fog(0x8fd8ff,45,125);scene.background=new T.Color(0x8fd8ff);
const hemi=new T.HemisphereLight(0xffffff,0xc9b48c,.72);scene.add(hemi);
const sun=new T.DirectionalLight(0xfff1d0,.52);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-26,right:26,top:30,bottom:-30,near:1,far:90});sun.shadow.bias=-.002;scene.add(sun,sun.target);
const mats={},M=(c,o)=>{const k=c+(o?JSON.stringify(o):'');return mats[k]||(mats[k]=new T.MeshLambertMaterial(Object.assign({color:c},o)))};
const G={b:new T.BoxGeometry(1,1,1),s:new T.SphereGeometry(.5,18,12),c:new T.CylinderGeometry(.5,.5,1,14),k:new T.ConeGeometry(.5,1,12),d:new T.DodecahedronGeometry(.5),o:new T.OctahedronGeometry(.5),t:new T.TorusGeometry(.5,.12,8,20)};
{const p=G.egg=new T.SphereGeometry(.5,20,16),a=p.attributes.position;for(let i=0;i<a.count;i++){const y=a.getY(i),f=1-y*.32;a.setXYZ(i,a.getX(i)*f,y*1.3,a.getZ(i)*f)}p.computeVertexNormals()}
function P(par,g,c,x,y,z,sx,sy,sz,rx,ry,rz,o){const m=new T.Mesh(G[g],M(c,o));m.position.set(x,y,z);m.scale.set(sx,sy===undefined?sx:sy,sz===undefined?sx:sz);m.rotation.set(rx||0,ry||0,rz||0);m.castShadow=true;par.add(m);return m}
function grp(par,x,y,z){const g=new T.Group();g.position.set(x||0,y||0,z||0);par&&par.add(g);return g}
/* scenery batching: one instanced mesh per shape and colour in each zone */
function Batch(par){const q={},m=new T.Matrix4(),e=new T.Euler(),u=new T.Quaternion();
 return{a(g,c,x,y,z,sx,sy,sz,rx,ry,rz){const k=g+c;(q[k]=q[k]||{g,c,l:[]}).l.push(m.compose(new T.Vector3(x,y,z),u.setFromEuler(e.set(rx||0,ry||0,rz||0)),new T.Vector3(sx,sy===undefined?sx:sy,sz===undefined?sx:sz)).clone())},
 done(){for(const k in q){const b=q[k],i=new T.InstancedMesh(G[b.g],M(b.c),b.l.length);b.l.forEach((x,n)=>i.setMatrixAt(n,x));i.castShadow=i.receiveShadow=true;i.frustumCulled=false;par.add(i)}}}}
function textTex(lines,w,h,bg,ink){const c=document.createElement('canvas');c.width=w;c.height=h;const t=new T.CanvasTexture(c);t.draw=(ls,b,k)=>{const x=c.getContext('2d');x.clearRect(0,0,w,h);if(b){x.fillStyle=b;x.beginPath();const r=28;x.moveTo(r,0);x.arcTo(w,0,w,h,r);x.arcTo(w,h,0,h,r);x.arcTo(0,h,0,0,r);x.arcTo(0,0,w,0,r);x.fill()}
  x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';ls.forEach(l=>{x.font=`${l[1]}px "Lilita One",sans-serif`;if(!b){x.lineWidth=l[1]/4;x.strokeStyle='#3b2314';x.strokeText(l[0],w/2,l[2])}x.fillStyle=l[3]||k||'#fff';x.fillText(l[0],w/2,l[2])});t.needsUpdate=true};t.draw(lines,bg,ink);return t}
function tag(lines,w,h,s){const sp=new T.Sprite(new T.SpriteMaterial({map:textTex(lines,w,h),depthWrite:false}));sp.scale.set(s*w/h,s,1);return sp}

/* ---------- world ---------- */
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const zg=[],obs=[],pads=[],nests=[],guards=[],signs=[],sgM=[];
const PROP=[
 (b,x,z,s)=>{b.a('c',0x8a5a34,x,1.2*s,z,.6*s,2.4*s,.6*s);b.a('s',0x4fae45,x,3.5*s,z,3.4*s,3*s,3.4*s);b.a('s',0x6cc750,x-.5*s,4.7*s,z+.4*s,2.3*s,2*s,2.3*s)},
 (b,x,z,s)=>{b.a('c',0x4d9a4a,x,1.9*s,z,.95*s,3.8*s,.95*s);b.a('s',0x4d9a4a,x,3.8*s,z,.95*s);b.a('c',0x4d9a4a,x+.9*s,1.9*s,z,1.3*s,.55*s,.55*s,0,0,0);b.a('c',0x5fae58,x+1.4*s,2.6*s,z,.55*s,1.6*s,.55*s);b.a('c',0x5fae58,x-1*s,2.9*s,z,.5*s,1.4*s,.5*s)},
 (b,x,z,s)=>{b.a('c',0x7a5238,x,.7*s,z,.6*s,1.4*s,.6*s);b.a('k',0x2f7a5e,x,2.4*s,z,3.4*s,2.8*s,3.4*s);b.a('k',0xffffff,x,3.9*s,z,2.6*s,2.3*s,2.6*s);b.a('k',0x3b8d6d,x,4.9*s,z,1.7*s,1.9*s,1.7*s)},
 (b,x,z,s)=>{const c=[0xf4442e,0x36b4e8,0xffc21a][rnd()*3|0];b.a('c',0xffffff,x,1.7*s,z,.28*s,3.4*s,.28*s);b.a('c',c,x,4.2*s,z,3*s,.6*s,3*s,PI/2);b.a('t',0xffffff,x,4.2*s,z+.32*s,1.7*s);b.a('s',0xffffff,x,4.2*s,z+.3*s,.6*s,.6*s,.3*s)},
 (b,x,z,s)=>{b.a('c',0x5a4630,x,1.9*s,z,.8*s,3.8*s,.8*s);b.a('c',0x5a4630,x+.8*s,3.4*s,z,.35*s,2.2*s,.35*s,0,0,-.9);b.a('s',0x3c5c30,x,4.3*s,z,4*s,1.4*s,3.6*s);b.a('s',0x4b713a,x+1.5*s,3.7*s,z+.4*s,2.2*s,.9*s,2.2*s);b.a('c',0xe8dcc0,x-1.7*s,.4*s,z+1,.3*s,.8*s,.3*s);b.a('s',0xc94f8a,x-1.7*s,.9*s,z+1,1.1*s,.6*s,1.1*s)},
 (b,x,z,s)=>{const c=[0xff6f59,0xff9ac0,0xb46ae0][rnd()*3|0];b.a('c',c,x,1.4*s,z,.6*s,2.8*s,.6*s);b.a('c',c,x+.7*s,2.4*s,z,.45*s,2.2*s,.45*s,0,0,-.6);b.a('c',c,x-.7*s,2*s,z,.45*s,2*s,.45*s,0,0,.7);b.a('s',c,x+1.3*s,3.3*s,z,.7*s);b.a('s',c,x-1.3*s,2.8*s,z,.7*s);b.a('s',c,x,2.9*s,z,.8*s);b.a('k',0x2c9c6a,x+2*s,1.8*s,z+.6,.5*s,3.6*s,.3*s,0,0,.12)},
 (b,x,z,s)=>{b.a('d',0x2f2326,x,1.4*s,z,3.6*s,3.8*s,3.4*s,.3,rnd()*3);b.a('k',0xff7a1a,x,3.3*s,z,1.2*s,1.7*s,1.2*s);b.a('s',0xffd23d,x+1.8*s,.05,z+1,1.8*s,.2,1.4*s)},
 (b,x,z,s)=>{const c=[0x7df0e4,0xd48bff,0xffe26a][rnd()*3|0];b.a('o',c,x,1.8*s,z,1.5*s,4.2*s,1.5*s,.1,0,.1);b.a('o',c,x+1.1*s,1*s,z+.3,1*s,2.6*s,1*s,0,.5,-.3);b.a('d',0x8c88b4,x-1.2*s,.3,z,1.6*s,1.1*s,1.5*s)}];
const ROCK=[[0x9aa2a8,'d'],[0xc98d4c,'d'],[0xffffff,'s'],[0x7be05a,'s'],[0x6b5236,'c'],[0xf7a28b,'s'],[0x231a1d,'d'],[0x77739f,'d']];
function plane(par,c,w,d,x,y,z,o){const m=new T.Mesh(new T.PlaneGeometry(w,d),M(c,o));m.rotation.x=-PI/2;m.position.set(x,y,z);m.receiveShadow=true;par.add(m);return m}
ZONES.forEach((Z,i)=>{const g=grp(scene),b=Batch(g),z0=-i*ZL;zg.push(g);
 plane(g,Z.gr,130,ZL,0,0,z0-ZL/2);plane(g,Z.pa,LANE*1.5,ZL,0,.02,z0-ZL/2);
 for(let k=0;k<26;k++){const sd=k&1?1:-1;PROP[i](b,sd*(LANE+3.5+rnd()*22),z0-2-(k/26)*46-rnd()*2,.85+rnd()*.7)}
 const dk=new T.Color(Z.pa).multiplyScalar(.9).getHex(),lt=new T.Color(Z.gr).multiplyScalar(i==7?.88:.93).getHex();
 for(let k=0;k<34;k++)b.a('c',k%2?dk:lt,(k%2?(rnd()-.5)*19:(rnd()<.5?-1:1)*(11.5+rnd()*22)),.03,z0-rnd()*ZL,.6+rnd()*1.6,.03,.5+rnd()*1.2);
 for(let k=0;k<13;k++)for(const sd of[-1,1])b.a('b',i==6?0x2a1d20:i==7?0x6a6696:0xffffff,sd*(LANE+.8),.45,z0-2-k*4,.5,.9,2.6);
 const px=(rnd()-.5)*13,pz=z0-13;pads.push({x:px,z:pz});const n=4+Math.min(i,4);for(let k=0;k<n;k++){const x=(rnd()-.5)*21,z=z0-6-(k+.5)*(21/n)-rnd()*1.2,r=1.15+rnd()*.5;if(Math.abs(x-px)<3.6+r&&Math.abs(z-pz)<3.4+r)continue;obs.push({x,z,r});b.a(ROCK[i][1],ROCK[i][0],x,r*.55,z,r*2,r*1.7,r*2,0,rnd()*6)}
 b.a('b',0xffc21a,px,.07,pz,4,.14,4.4);for(const q of[-1,0,1])b.a('k',0xf4442e,px,.16,pz+q*1.2,2.1,.9,.05,-PI/2+.001,0,0);
 /* nest */
 const nz=nestZ(i);b.a('c',new T.Color(Z.pa).multiplyScalar(.82).getHex(),0,.08,nz,22,.16,7);
 [-9.2,-5.4,5.4,9.2].forEach((x,k)=>{for(let q=0;q<11;q++){const a=q/11*PI*2;b.a('c',q%2?0xa8743c:0xc9914f,x+Math.cos(a)*1.25,.35,nz+Math.sin(a)*1.25,.32,1.5,.32,PI/2-.2,0,a+PI/2+.3)}nests.push({i,x,z:nz,egg:null,cd:0})});
 /* gate */
 for(const sd of[-1,1]){b.a('c',0x3b2314,sd*8.6,3.4,z0-.6,.7,6.8,.7);b.a('s',0xffc21a,sd*8.6,7,z0-.6,1.2)}
 const tx=textTex([],1024,220),sg=new T.Mesh(new T.PlaneGeometry(16.6,3.56),new T.MeshBasicMaterial({map:tx,transparent:true,side:T.DoubleSide}));sg.position.set(0,6.4,z0-.5);g.add(sg);signs.push(tx);sgM.push(sg);
 b.done()});
function drawSigns(){ZONES.forEach((Z,i)=>{const ok=S.s>=Z.rec;signs[i].draw([[Z.n,100,82],[ok?'You are fast enough':'Needs '+fmt(Z.rec)+' speed',58,168]],ok?'#2f9e44':'#f4442e')});signOk=ZONES.filter(z=>S.s>=z.rec).length}
let signOk=-1;
/* stars for the moon, sea bubbles and other backdrop */
const stars=(()=>{const g=new T.BufferGeometry(),a=[];for(let i=0;i<260;i++){a.push((R()-.5)*170,8+R()*70,-ZL*7-20-R()*120)}g.setAttribute('position',new T.Float32BufferAttribute(a,3));const p=new T.Points(g,new T.PointsMaterial({color:0xffffff,size:2.2,sizeAttenuation:false,fog:false}));p.frustumCulled=false;scene.add(p);return p})();
const planet=P(scene,'s',0x59b7ff,26,30,-ZL*8-60,24,24,24,0,0,0,{fog:false});P(planet,'s',0x63c266,-.12,.1,.12,.82,.7,.82,0,0,0,{fog:false});planet.castShadow=false;
/* base */
const base=grp(scene);{const b=Batch(base);plane(base,0x8fd96a,130,120,0,0,60);plane(base,0xffe9b8,30,34,0,.03,17);plane(base,0xffffff,30,1.1,0,.05,.4);
 for(let k=0;k<9;k++)for(const s of[-1,1])b.a('b',k%2?0xf4442e:0xffffff,s*15.2,.6,2+k*4,.6,1.2,3.8);
 for(let k=0;k<24;k++)PROP[0](b,(k&1?1:-1)*(20+rnd()*18),rnd()*66,.9+rnd()*.6);
 /* barn */
 b.a('b',0xd63a2a,0,4,60,16,8,8);b.a('b',0xffffff,0,2.6,55.9,5,5.2,.3);b.a('b',0x8c2318,0,2.5,55.8,4.2,4.8,.3);b.a('b',0x4a3026,-4.6,9.2,60,10.6,.6,9.4,0,0,.55);b.a('b',0x4a3026,4.6,9.2,60,10.6,.6,9.4,0,0,-.55);b.a('b',0xd63a2a,0,8.8,60,8,2.6,7.8);
 /* treadmill */
 b.a('b',0x3b2314,-8.5,.35,12,3.6,.7,5.6);b.a('b',0xffc21a,-10.1,.8,12,.35,.5,5.6);b.a('b',0xffc21a,-6.9,.8,12,.35,.5,5.6);b.a('c',0x8fa0b8,-10,2,9.6,.25,3,.25);b.a('c',0x8fa0b8,-7,2,9.6,.25,3,.25);b.a('b',0x2b5fc4,-8.5,3.5,9.5,3.6,1.2,.35,-.25);b.done()}
const belts=[];for(let i=0;i<6;i++){const m=P(base,'b',0x6b5a50,-8.5,.72,0,2.9,.06,.4);m.castShadow=false;belts.push(m)}
const treadTag=tag([['Treadmill',64,50]],420,100,1.5);treadTag.position.set(-8.5,5.6,9.5);base.add(treadTag);
const slotPos=i=>({x:2.6+(i%3)*4.6,z:6+(i/3|0)*5.4}),slots=[];
for(let i=0;i<12;i++){const p=slotPos(i),g=grp(base,p.x,0,p.z),ring=P(g,'c',0xd9c08a,0,.1,0,3.6,.2,3.6);ring.receiveShadow=true;ring.castShadow=false;slots.push({g,ring,m:null,t:null,p:null})}

/* ---------- models ---------- */
function eyes(g,x,y,z,s,mad){for(const k of[-1,1]){P(g,'s',0xffffff,k*x,y,z,s,s*1.15,s*.5);P(g,'s',0x1c1020,k*x*.94,y,z+s*.22,s*.55,s*.62,s*.3);if(mad)P(g,'b',0x1c1020,k*x,y+s*.62,z+s*.25,s*1.15,s*.25,s*.25,0,0,k*.45)}}
function hero(si){const[, , ,skin,top,leg,hat]=SKINS[si],g=grp(),q={g};
 const bd=q.body=grp(g,0,1.55,0);P(bd,'b',top,0,.05,0,1.25,1.25,.75);
 const hd=grp(bd,0,1.15,0);P(hd,'b',skin,0,0,0,1,.95,.95);if(hat!='visor')for(const k of[-1,1])P(hd,'b',0x1c1020,k*.22,.06,.48,.13,.24,.04);if(hat!='visor')P(hd,'b',0x7a2a1c,0,-.22,.48,.32,.07,.04);
 q.arms=[-1,1].map(k=>{const a=grp(bd,k*.85,.5,0);P(a,'b',top,0,-.3,0,.42,.7,.5);P(a,'b',skin,0,-.82,0,.4,.36,.48);return a});
 q.legs=[-1,1].map(k=>{const a=grp(g,k*.32,.95,0);P(a,'b',leg,0,-.32,0,.54,.75,.6);P(a,'b',hat=='comb'?0xffa51f:0xffffff,0,-.8,.08,.56,.24,.8);return a});
 if(hat=='cap'){P(hd,'b',0xf4442e,0,.55,0,1.08,.28,1.04);P(hd,'b',0xf4442e,0,.45,.72,.9,.1,.5)}
 if(hat=='comb'){for(const k of[-.3,0,.3])P(hd,'s',0xf4442e,0,.65,k,.22,.5,.36);P(hd,'k',0xffa51f,0,-.02,.66,.35,.45,.3,PI/2);}
 if(hat=='band'){P(hd,'b',0xf4442e,0,.3,0,1.06,.2,1.02);P(hd,'b',0xf4442e,.2,.2,-.7,.2,.1,.7,.4);P(hd,'b',0xffcf9e,0,.06,.47,.8,.3,.05);for(const k of[-1,1])P(hd,'b',0x1c1020,k*.22,.06,.51,.13,.2,.04)}
 if(hat=='ant'){P(hd,'c',0x4c5b6e,0,.75,0,.08,.6,.08);P(hd,'s',0xf4442e,0,1.1,0,.28);P(bd,'b',0x7df0e4,0,.1,.4,.6,.4,.06)}
 if(hat=='plume'){P(hd,'s',0xf4442e,0,.8,-.1,.28,.8,.8);P(hd,'b',0x5a6880,0,.05,.5,1.02,.4,.06);for(const k of[-1,1])P(hd,'b',0xffffff,k*.22,.06,.54,.2,.1,.04)}
 if(hat=='spike'){for(const k of[0,1,2])P(k?bd:hd,'k',0xffc21a,0,k?1-k*.55:.6,k?-.5:-.15,.4,.55,.3,k?-1.4:-.3);P(bd,'k',0x4cbf62,0,-.55,-.85,.55,1.3,.5,-1.9);P(hd,'b',0x4cbf62,0,-.12,.6,.8,.4,.5)}
 if(hat=='visor'){P(hd,'s',0xffffff,0,.05,0,1.5);P(hd,'s',0x2b3a80,0,.05,.22,1.15,.95,1.15);P(bd,'b',0xd9dbe8,0,.1,-.6,1,1.1,.5)}
 if(hat=='crown'){P(hd,'c',0xf4442e,0,.55,0,.8,.3,.8);for(let k=0;k<6;k++)P(hd,'k',0xffe26a,Math.cos(k*1.05)*.42,.75,Math.sin(k*1.05)*.42,.26,.5,.26);P(bd,'b',0xc2202a,0,-.1,-.45,1.3,1.6,.12,.12)}
 return q}
function petModel(k){const[,c,b,ear,nose,ex]=PETS[k],g=grp();P(g,'s',c,0,.95,0,1.7,1.6,1.6);P(g,'s',b,0,.8,.3,1.25,1.15,1.2);eyes(g,.34,1.25,.68,.34);
 for(const s of[-1,1]){const E=(...a)=>P(g,...a);if(ear=='long')E('s',c,s*.36,2.1,0,.38,1.3,.3,0,0,-s*.15);if(ear=='cat')E('k',c,s*.5,1.85,0,.5,.65,.35,0,0,-s*.3);if(ear=='eyes')E('s',c,s*.45,1.75,.3,.6);if(ear=='horns')E('k',b,s*.38,1.95,-.1,.24,.6,.24,-.2,0,-s*.3);
  if(ear=='gill')for(const q of[-.3,0,.3])E('c',0xf0476f,s*.95,1.3+q,0,.6,.12,.12,0,0,s*q*2);if(ear=='ant'){E('c',c,s*.3,1.95,0,.08,.6,.08,0,0,-s*.3);E('s',b,s*.4,2.3,0,.28)}
  if(ex=='wing')E('s',c,s*.9,.95,-.1,.25,.8,.7,0,0,s*.4);if(ex=='claw')E('s',c,s*1.15,1,.4,.6,.5,.5);E('s',ex=='wing'?0xffa51f:c,s*.38,.18,.25,.45,.35,.6)}
 if(ear=='horn'){P(g,'k',0xffc21a,0,2,.3,.28,.9,.28,.3);P(g,'s',0xb46ae0,0,1.6,-.5,.5,1,.6)}if(ear=='tuft'||ex=='tuft')P(g,'s',k==13?0xffd23d:0xf4442e,0,1.9,0,.3,.5,.4);
 if(nose=='beak')P(g,'k',0xffa51f,0,1.02,.95,.35,.45,.3,PI/2);if(nose=='nose')P(g,'s',0x3b2314,0,1.05,.9,.2,.15,.15);
 if(ex=='tail')P(g,'s',b,0,1,-1,.5,.5,1,-.5);if(ex=='shell')P(g,'s',0x7a5a30,0,1.15,-.35,1.9,1.5,1.6);if(ex=='legs')for(let i=0;i<6;i++)P(g,'s',c,Math.cos(i*1.05)*.8,.2,Math.sin(i*1.05)*.8,.45,.4,.45);
 g.traverse(m=>{if(m.isMesh&&m.scale.x<1.2)m.castShadow=false});return g}
function eggModel(k,r){const g=grp(),c=new T.Color(RAR[r].c).getHex(),b=PETS[k][1];P(g,'egg',c,0,.75,0,1.25,1.15,1.25,0,0,0,r>2?{emissive:new T.Color(RAR[r].c).multiplyScalar(.35).getHex()}:undefined);
 const sp=r?0xffffff:b;for(const[a,y,s]of[[.2,.95,.36],[2.2,.7,.42],[4.1,1,.32],[3.2,.4,.34],[5.4,.55,.38],[1.2,.45,.3]])P(g,'s',sp,Math.cos(a)*.53*(1.25-y*.22),y,Math.sin(a)*.53*(1.25-y*.22),s,s,s*.6,0,PI/2-a,0).castShadow=false;return g}
function guardModel(i){const g=grp(),q={g,legs:[],flap:[],jaw:null,rise:0};const L=(c,x,y,z,sx,sy,sz)=>{const a=grp(g,x,y,z);P(a,'c',c,0,-sy/2,0,sx,sy,sz||sx);q.legs.push(a);return a};
 if(i==0){for(const s of[-1,1]){const a=L(0xffa51f,s*.8,1.3,0,.3,1.3);P(a,'b',0xffa51f,0,-1.25,.3,.9,.15,1.1)}P(g,'s',0xffffff,0,2.4,-.3,3,2.6,4);P(g,'s',0xffffff,0,2.9,-2.2,1.2,1,1.4,.6);const n=grp(g,0,3,1.2);P(n,'c',0xffffff,0,1,.1,.9,2.6,.9,.12);P(n,'s',0xffffff,0,2.5,.3,1.5);P(n,'k',0xff8a1f,0,2.4,1.4,.8,1.4,.5,PI/2);eyes(n,.42,2.75,.85,.4,1);for(const s of[-1,1]){const w=grp(g,s*1.4,2.8,-.3);P(w,'s',0xe6ecf2,s*.4,0,-.3,.6,1.6,2.8);q.flap.push(w)}}
 if(i==1){const c=0xa8402a,d=0x7c2a1e;P(g,'s',c,0,1.2,0,3.2,1.6,3.8);P(g,'s',d,0,1.3,1.6,2.4,1.3,1.6);eyes(g,.5,1.9,2.2,.45,1);for(const s of[-1,1]){for(let k=0;k<3;k++){const a=grp(g,s*1.3,1.2,.8-k);P(a,'c',d,s*.7,-.4,0,.28,1.9,.28,0,0,s*1);q.legs.push(a)}P(g,'c',c,s*1.8,1.1,2.2,.5,2,.5,1.1,0,s*-.5);P(g,'s',c,s*2.2,1.2,3.4,1.4,1,1.7);P(g,'k',d,s*1.9,1.2,4.4,.5,1.2,.5,PI/2)}[[0,1.7,-2.1,1.3],[0,2.8,-2.9,1.15],[0,4,-2.9,1],[0,5,-2.2,.9]].forEach(a=>P(g,'s',c,a[0],a[1],a[2],a[3]));P(g,'k',0x2a1a18,0,5.3,-1.2,.6,1.4,.6,1.9)}
 if(i==2||i==3){const c=i==2?0xffffff:0xff3d5e,d=i==2?0x7fb4e0:0xff8fa3;for(const s of[-1,1]){const a=L(c,s*.95,1.5,0,1.2,1.5);P(a,'s',d,0,-1.35,.3,1.3,.5,1.6)}P(g,'s',c,0,3,0,4,3.8,3.2);P(g,'s',d,0,2.8,.7,2.6,2.5,2.2);const h=grp(g,0,5.2,.3);P(h,'s',c,0,0,0,2.6,2.3,2.3);P(h,'s',d,0,-.15,.65,1.8,1.5,1.3);eyes(h,.42,.25,1.25,.45,1);P(h,'b',0x3b1420,0,-.45,1.25,.8,.3,.2);for(const s of[-1,1]){P(h,'k',0xffffff,s*.25,-.42,1.36,.16,.3,.1,PI);i==2?P(h,'k',0x5a4a42,s*1,1,0,.5,1.1,.5,0,0,-s*.5):P(h,'s',c,s*1,.95,0,1,1,.7);const a=grp(g,s*2,4,0);P(a,'s',c,s*.3,-1.1,.3,1.2,3,1.2);P(a,'s',d,s*.3,-2.5,.5,1.1,.8,1.1);q.legs.push(a)}}
 if(i==4){const c=0x4c8a35,d=0x2f5f25;P(g,'s',c,0,1.4,-.5,3,1.9,5);P(g,'s',0xe0dca0,0,1,-.3,2.5,1.4,4.6);P(g,'k',c,0,1.3,-4.4,1.6,4.4,1.2,-PI/2);for(const s of[-1,1])for(const z of[1,-2]){const a=L(d,s*1.4,1.1,z,.7,1.1)}P(g,'b',c,0,1.9,3.2,1.8,.55,3.2);const j=q.jaw=grp(g,0,1.5,1.8);P(j,'b',0x6fb04e,0,-.1,1.4,1.7,.35,3);for(let k=0;k<5;k++)for(const s of[-1,1]){P(g,'k',0xffffff,s*.8,1.5,2.2+k*.55,.22,.4,.22,PI);}eyes(g,.55,2.6,1.9,.6,1);for(let k=0;k<5;k++)P(g,'k',d,0,2.5-Math.abs(k-1.5)*.12,1-k,.5,.8,.7)}
 if(i==5){const c=0x5f86a8;q.rise=1.6;P(g,'s',c,0,2,-.4,2.8,2.7,6.6);P(g,'s',0xffffff,0,1.55,.2,2.4,2.1,5.6);P(g,'k',c,0,3.7,-.6,.5,2.2,1.9,-.35);const t=grp(g,0,2,-3.4);P(t,'k',c,0,.9,-.4,.4,2.6,1.2,-.6);P(t,'k',c,0,-.6,-.3,.4,1.8,1,PI+.6);q.tail=t;for(const s of[-1,1]){const w=grp(g,s*1.2,1.5,.4);P(w,'k',c,s*.9,-.2,-.2,1.2,2.2,.3,0,0,-s*1.9);q.flap.push(w)}eyes(g,.8,2.5,2.05,.5,1);P(g,'s',0x7a1626,0,1.35,2.35,1.7,.8,1);for(let k=-3;k<4;k++)P(g,'k',0xffffff,k*.24,1.62,2.8-Math.abs(k)*.07,.22,.4,.18,PI)}
 if(i==6){const c=0xd9301f,d=0xffb31f;for(const s of[-1,1]){const a=L(c,s*1.1,1.5,-.4,1,1.5);P(a,'s',c,0,-1.35,.4,1.2,.5,1.7);const w=grp(g,s*1.2,3.8,-.8);P(w,'b',0x8c1a12,s*2,.9,0,4,.25,.4,0,0,s*.4);P(w,'k',d,s*2.1,0,-.5,2.6,3.4,.15,-.5,0,s*2.4);q.flap.push(w)}P(g,'s',c,0,2.8,-.4,3.4,3.1,3.8);P(g,'s',d,0,2.6,.3,2.4,2.4,2.9);P(g,'k',c,0,1.8,-3.6,1.6,4.4,1.4,-1.8);P(g,'c',c,0,4.6,1,1.3,2.4,1.3,.35);const h=grp(g,0,6,1.6);P(h,'s',c,0,0,0,1.9,1.7,2);P(h,'b',c,0,-.1,1.2,1.3,.7,1.5);const j=q.jaw=grp(h,0,-.45,.5);P(j,'b',d,0,-.15,.7,1.2,.25,1.4);eyes(h,.5,.45,.85,.5,1);for(const s of[-1,1])P(h,'k',0xfff0d0,s*.6,1.1,-.5,.4,1.5,.4,-.6,0,-s*.2);for(let k=0;k<4;k++)P(g,'k',d,0,4.3-k*.6,-1.2-k*.7,.6,.9,.7,-.6)}
 if(i==7){q.rise=2.4;P(g,'s',0x8d95b8,0,1.6,0,7,1.5,7);P(g,'c',0xd9dbe8,0,1.6,0,5,1,5);P(g,'s',0x9fe8ff,0,2.5,0,3.4,3,3.4,0,0,0,{transparent:true,opacity:.45});P(g,'s',0x76e060,0,2.7,0,1.7,1.8,1.6);eyes(g,.4,2.9,.72,.55,1);for(let k=0;k<8;k++)P(g,'s',k%2?0xffc21a:0xf4442e,Math.cos(k*PI/4)*3,1.6,Math.sin(k*PI/4)*3,.6);P(g,'k',0x9dff7a,0,-.9,0,3.6,3.6,3.6,0,0,0,{transparent:true,opacity:.3}).castShadow=false}
 g.traverse(m=>{if(m.isMesh&&m.scale.x<.6)m.castShadow=false});return q}
ZONES.forEach((Z,i)=>{const q=guardModel(i),z=nestZ(i)-8;q.g.position.set(0,q.rise,z);q.g.scale.setScalar(.95);scene.add(q.g);const zz=tag([['Zzz',90,64]],240,128,1.8);zz.position.set(2.4,7.5,0);q.g.add(zz);const ex=tag([['!',150,95,'#f4442e']],120,190,3.2);ex.position.set(0,9,0);ex.visible=false;q.g.add(ex);guards.push(Object.assign(q,{i,zz,ex,hz:z,st:'sleep',t:0,v:guardV(i)}))});
/* particles */
const PN=260,pt={i:0,p:new Float32Array(PN*3).fill(-99),c:new Float32Array(PN*3),v:[],l:new Float32Array(PN)};for(let i=0;i<PN;i++)pt.v.push([0,0,0]);
const pgeo=new T.BufferGeometry();pgeo.setAttribute('position',new T.BufferAttribute(pt.p,3));pgeo.setAttribute('color',new T.BufferAttribute(pt.c,3));const pts=new T.Points(pgeo,new T.PointsMaterial({size:.42,vertexColors:true}));pts.frustumCulled=false;scene.add(pts);
const tc=new T.Color();function burst(x,y,z,n,cols,pw,life){for(let k=0;k<n;k++){const i=pt.i=(pt.i+1)%PN;pt.p.set([x,y,z],i*3);tc.set(pick(cols));pt.c.set([tc.r,tc.g,tc.b],i*3);const a=R()*PI*2,s=pw*(.4+R()*.6);pt.v[i]=[Math.cos(a)*s,pw*(.4+R()),Math.sin(a)*s];pt.l[i]=life||1}pgeo.attributes.color.needsUpdate=true}

/* ---------- sound ---------- */
let AC=null,master;function audio(){if(AC)return AC.state=='suspended'&&AC.resume();try{AC=new(window.AudioContext||webkitAudioContext)();master=AC.createGain();master.gain.value=S.mute?0:.5;master.connect(AC.destination)}catch(e){}}
function tone(f,d,type,v,to,at){if(!AC||S.mute)return;const t=AC.currentTime+(at||0),o=AC.createOscillator(),g=AC.createGain();o.type=type||'square';o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v||.1,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(master);o.start(t);o.stop(t+d)}
const sfx={grab(){tone(500,.12,'triangle',.3,1100)},wake(){tone(180,.5,'sawtooth',.25,90)},win(){[523,659,784,1047].forEach((f,i)=>tone(f,.2,'triangle',.25,0,i*.09))},hatch(){[784,988,1319].forEach((f,i)=>tone(f,.16,'triangle',.22,0,i*.07))},hit(){tone(200,.35,'sawtooth',.3,50)},buy(){tone(660,.09,'square',.1);tone(990,.14,'square',.1,0,.08)},no(){tone(170,.15,'square',.1)},dash(){tone(300,.25,'sawtooth',.12,900)},step(){tone(120+R()*30,.05,'triangle',.12)},tick(){tone(900+R()*200,.05,'triangle',.08)}};
let mt=0,mi=0;const TUNE=[0,0,7,0,3,0,7,10],CALM=[0,4,7,12,7,4,9,7];
function music(dt){mt-=dt;if(mt>0||!AC)return;const ch=chasing;mt=ch?.13:.27;mi++;if(ch)tone(98*2**(TUNE[mi%8]/12),.12,'sawtooth',.09);else if(started)tone(262*2**((CALM[mi%8]+[0,-3,-7,-5][(mi>>3)%4])/12),.22,'triangle',.05)}

/* ---------- play state ---------- */
const pl={x:0,z:26,y:0,face:PI,carry:[],mode:'run',boost:0,stun:0,sprint:0,cd:0,q:null,ph:0,leave:0,grab:0,tap:1};
let started=false,chasing=false,yaw=0,shake=0,time=0,event=null,evT=45,thief=null,thT=60,sheetOn=false,popT=0,stepT=0;
function setHero(){if(pl.q)scene.remove(pl.q.g);pl.q=hero(S.skin);scene.add(pl.q.g)}
let msgT=0;function msg(a,b,t){const m=$('msg');m.textContent=a;if(b){const s=document.createElement('small');s.textContent=b;m.append(s)}m.className='hud n on';msgT=t||1.6}
let cardT=0;function card(a,b,c){const e=$('card');e.textContent='';const n=document.createElement('div');n.className='n';n.textContent=a;const s=document.createElement('div');s.textContent=b;e.append(n,s);e.style.background=c||'#fff';e.classList.add('on');cardT=2.6}
const v3=new T.Vector3();function pop(txt,x,y,z,c){v3.set(x,y,z).project(cam);if(v3.z>1)return;const e=document.createElement('div');e.className='pop';e.textContent=txt;e.style.left=clamp((v3.x+1)/2*innerWidth-20,8,innerWidth-110)+'px';e.style.top=(1-v3.y)/2*innerHeight+'px';if(c)e.style.color=c;document.body.append(e);setTimeout(()=>e.remove(),900)}
function rollR(boost){const w=RAR.map((r,i)=>r.w*(i?1+(S.luck*.35+(boost||0))*i*.6:1));let t=R()*w.reduce((a,b)=>a+b);for(let i=0;i<w.length;i++)if((t-=w[i])<0)return i;return 0}
function spawnEgg(n,r){if(n.egg)scene.remove(n.egg.g);const k=n.i*2+(R()<.4?1:0);r=r===undefined?rollR():r;const g=eggModel(k,r);g.position.set(n.x,.3,n.z);const t=tag([[RAR[r].n,58,44,RAR[r].c]],340,88,1.25);t.position.y=3;g.add(t);
 if(r>2){const b=P(g,'c',0xffffff,0,13,0,1.5,26,1.5);b.material=new T.MeshBasicMaterial({color:RAR[r].c,transparent:true,opacity:.35,depthWrite:false});b.castShadow=false}scene.add(g);n.egg={g,k,r,t}}
function refreshSlots(){const n=4+S.pen;slots.forEach((s,i)=>{const p=S.pets[i];s.g.visible=i<n;if(s.p===p&&(!p||s.hat===!(p.h>0)))return;if(s.m){s.g.remove(s.m);s.m=null}if(s.t){s.g.remove(s.t);s.t.material.map.dispose();s.t=null}s.p=p;s.ring.material=M(p?new T.Color(RAR[p.r].c).getHex():0xd9c08a);
 if(p){s.hat=!(p.h>0);if(s.hat){s.m=petModel(p.k);s.t=tag([['+'+fmt(petInc(p))+' /s',62,48,'#ffc21a']],360,96,1.15);s.t.position.y=3.3;s.g.add(s.t)}else s.m=eggModel(p.k,p.r);s.m.position.y=.2;s.g.add(s.m)}})}
function deliver(){let n=0;for(const e of pl.carry){pl.q.g.remove(e.g);n++;S.stolen++;const p={k:e.k,r:e.r,h:2.5+e.zone*.5},cap=4+S.pen;
  if(S.pets.length>=cap){let w=0;S.pets.forEach((q,i)=>{if(petInc(q)<petInc(S.pets[w]))w=i});if(petInc(S.pets[w])<petInc(p)){const c=petInc(S.pets[w])*20;S.cash+=c;S.pets.splice(w,1);pop('Sold for '+fmt(c),pl.x,4,pl.z)}else{const c=petInc(p)*30;S.cash+=c;card('Pen full, egg sold','You got '+fmt(c)+' coins','#fff');S.alb[e.k+'-'+e.r]=1;continue}}
  S.pets.push(p)}
 pl.carry=[];sfx.win();burst(pl.x,3,pl.z,50,['#ffc21a','#f4442e','#36b4e8','#7ccf5a'],9,1.2);msg(n>1?n+' eggs home!':'Egg home!','',1.4);refreshSlots();save()}
function caught(g){sfx.hit();shake=.7;burst(pl.x,2,pl.z,40,['#fff','#ffc21a','#ffe9a0'],8,1);for(const e of pl.carry)pl.q.g.remove(e.g);const Z=ZONES[g.i];pl.carry=[];pl.mode='fly';pl.stun=1.15;msg('Caught!',S.s<Z.rec?`The ${Z.n} needs ${fmt(Z.rec)} speed. Train more.`:'Dodge the rocks and use Sprint.',2.4);guards.forEach(q=>{if(q.st!='sleep')q.st='back'})}
function goTrain(){if(pl.carry.length||pl.mode=='fly')return;Object.assign(pl,{x:-8.5,z:12.6,mode:'tread',leave:0})}
function sprint(){if(pl.cd>0||pl.mode!='run')return;pl.sprint=1.7;pl.cd=7;sfx.dash()}

/* ---------- controls ---------- */
const keys={},joy={id:null,x:0,y:0,ox:0,oy:0};
const cv=$('c'),st=$('stick');
cv.addEventListener('pointerdown',e=>{audio();if(!started)return;if(joy.id!==null)return;joy.id=e.pointerId;joy.ox=e.clientX;joy.oy=e.clientY;joy.x=joy.y=0;try{cv.setPointerCapture(e.pointerId)}catch(_){}if(pl.mode=='tread'){pl.tap=Math.min(3,pl.tap+.35);sfx.tick()}else{st.style.display='block';st.style.left=e.clientX+'px';st.style.top=e.clientY+'px';st.firstChild.style.transform=''}});
cv.addEventListener('pointermove',e=>{if(e.pointerId!==joy.id)return;let x=e.clientX-joy.ox,y=e.clientY-joy.oy,d=Math.hypot(x,y);if(pl.mode=='tread'&&d<28)return;if(d>46){const o=d-46;if(o>40){joy.ox+=x/d*(o-40);joy.oy+=y/d*(o-40)}x*=46/d;y*=46/d}joy.x=x/46;joy.y=y/46;st.style.display='block';st.style.left=joy.ox+'px';st.style.top=joy.oy+'px';st.firstChild.style.transform=`translate(${x}px,${y}px)`});
const up=e=>{if(e.pointerId!==joy.id)return;joy.id=null;joy.x=joy.y=0;st.style.display='none'};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
addEventListener('keydown',e=>{if(!started)return;const k=e.key.toLowerCase();if(k=='escape')closeSheet();if(sheetOn)return;keys[k]=1;if(k==' '){e.preventDefault();if(!e.repeat){if(pl.mode=='tread')pl.tap=Math.min(3,pl.tap+.35);else sprint()}}if(k=='t')goTrain();if(k.startsWith('arrow'))e.preventDefault()});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=0});addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
document.addEventListener('gesturestart',e=>e.preventDefault());
$('sprint').addEventListener('pointerdown',e=>{audio();if(pl.mode=='tread'){pl.tap=Math.min(3,pl.tap+.35);sfx.tick()}else sprint()});$('train').onclick=()=>{audio();goTrain()};
$('bSnd').onclick=()=>{S.mute=!S.mute;audio();if(master)master.gain.value=S.mute?0:.5;sndUI();save()};
const sndUI=()=>{$('sndT').textContent=S.mute?'Muted':'Sound';$('wave').style.display=S.mute?'none':''};

/* ---------- shop ---------- */
let tab='up',confirmRb=false;
function openSheet(t){tab=t;sheetOn=true;confirmRb=false;$('sheet').classList.add('on');draw()}
function closeSheet(){sheetOn=false;$('sheet').classList.remove('on')}
$('bShop').onclick=()=>openSheet('up');$('bPets').onclick=()=>openSheet('pets');$('shX').onclick=closeSheet;$('sheet').onclick=e=>{if(e.target.id=='sheet')closeSheet()};
const hex=c=>'#'+c.toString(16).padStart(6,'0');
function draw(){const L=$('list');$('shT').textContent=tab=='pets'?'Pet album':'Shop: '+fmt(S.cash)+' coins';
 $('tabs').innerHTML=tab=='pets'?'':[['up','Upgrades'],['skin','Runners'],['rb','Rebirth'],['save','Save']].map(t=>`<button data-t="${t[0]}" class="${t[0]==tab?'on':''}">${t[1]}</button>`).join('');L.className='list'+(tab=='pets'?' grid':'');
 if(tab=='up')L.innerHTML=UPS.map((u,i)=>{const l=S[u.k],m=l>=u.max,c=u.c(l);return`<div class="row"><div><h3>${u.n}</h3><p>${u.d()}</p></div><button class="buy" data-u="${i}" ${m||S.cash<c?'disabled':''}>${m?'Full':fmt(c)}</button></div>`}).join('');
 if(tab=='skin')L.innerHTML=SKINS.map((s,i)=>{const o=S.own.includes(i);return`<div class="row"><div><h3>${s[0]}</h3><p>Speed training ×${s[2]}</p></div><button class="buy" data-s="${i}" ${S.skin==i||(!o&&S.cash<s[1])?'disabled':''}>${S.skin==i?'Wearing':o?'Wear':fmt(s[1])}</button></div>`}).join('');
 if(tab=='rb'){const ok=S.s>=rbNeed();L.innerHTML=`<div class="row"><div><h3>Rebirth ${S.rb+1}</h3><p>Training and pet income become ×${S.rb+2}, for good.</p><p>You keep pets, runners, pen and other upgrades. Speed, coins and treadmill start again.</p><p>${ok?'You are ready.':'Needs '+fmt(rbNeed())+' speed. You have '+fmt(S.s)+'.'}</p></div><button class="buy" data-r="1" ${ok?'':'disabled'}>${confirmRb?'Tap to confirm':'Rebirth'}</button></div>`}
 if(tab=='save')L.innerHTML=`<div class="row one"><div><h3>Move your progress</h3><p>Copy the code here, then open the game in the other place, paste it and tap Load.</p></div><button class="buy" data-c="1">Copy code</button><textarea id="code" rows="3" aria-label="Save code" placeholder="Paste a save code here" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea><button class="buy" data-l="1">Load</button><p id="codeMsg" role="status">Loading a code replaces the progress in this place.</p></div>`;
 if(tab=='pets')L.innerHTML=PETS.map((p,k)=>{const got=RAR.map((r,i)=>S.alb[k+'-'+i]);const any=got.some(Boolean);return`<div class="pet ${any?'':'no'}"><u style="background:radial-gradient(circle at 60% 66%,${hex(any?p[2]:0xe4d8bd)} 32%,${hex(any?p[1]:0xcdbf9f)} 34%)"></u>${any?p[0]:'?'}<br>${ZONES[k>>1].n}<div class="dots">${got.map((g,i)=>`<s style="${g?'background:'+(i?RAR[i].c:'#8a7a60'):''}"></s>`).join('')}</div></div>`}).join('')}
$('sheet').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
 if(d.t){tab=d.t;confirmRb=false;draw()}
 if(d.u){const u=UPS[d.u],c=u.c(S[u.k]);if(S.cash>=c&&S[u.k]<u.max){S.cash-=c;S[u.k]++;sfx.buy();refreshSlots();save();draw()}}
 if(d.s){const i=+d.s,o=S.own.includes(i);if(!o){if(S.cash<SKINS[i][1])return;S.cash-=SKINS[i][1];S.own.push(i)}S.skin=i;const c=pl.carry;setHero();c.forEach(x=>pl.q.g.add(x.g));sfx.buy();save();draw()}
 if(d.c){save();const c=btoa(JSON.stringify(S)),t=$('code'),say=x=>{const m=$('codeMsg');if(m)m.textContent=x};t.value=c;const old=()=>{t.focus();t.select();let ok=false;try{ok=document.execCommand('copy')}catch(_){}say(ok?'Code copied.':'Press and hold the code above to copy it.')};if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(c).then(()=>say('Code copied.'),old);else old()}
 if(d.l){let o=null;try{o=JSON.parse(atob($('code').value.trim()))}catch(_){}if(!o||!o.v){$('codeMsg').textContent='That code does not work. Copy the whole code again.';sfx.no();return}
  pl.carry.forEach(e=>pl.q.g.remove(e.g));pl.carry=[];const m=S.mute;S=clean(o);S.mute=m;setHero();slots.forEach(s=>s.p=null);refreshSlots();signOk=-1;save();closeSheet();goTrain();msg('Progress loaded','',1.8);sfx.win()}
 if(d.r){if(!confirmRb){confirmRb=true;draw();return}if(S.s<rbNeed())return;S.rb++;S.s=5;S.cash=0;S.tr=0;confirmRb=false;slots.forEach(s=>s.p=null);refreshSlots();drawSigns();goTrain();closeSheet();sfx.win();msg('Rebirth '+S.rb,'Everything is now ×'+(S.rb+1),2.6);burst(pl.x,3,pl.z,80,['#ffc21a','#f4442e','#b04dff'],11,1.6);save()}});

/* ---------- update ---------- */
function update(dt){time+=dt;const Q=pl.q;
 S.cash+=income()*dt;
 for(const p of S.pets)if(p.h>0){p.h-=dt;if(p.h<=0){p.h=0;const id=p.k+'-'+p.r,nw=!S.alb[id];S.alb[id]=1;const i=S.pets.indexOf(p),s=slotPos(i);refreshSlots();burst(s.x,2,s.z,30,[RAR[p.r].c,'#fff',hex(PETS[p.k][1])],7,1);sfx.hatch();card((nw?'New! ':'')+RAR[p.r].n+' '+PETS[p.k][0],'Earns '+fmt(petInc(p))+' coins per second',p.r?RAR[p.r].c+'':'#fff');$('card').style.color=p.r==2||p.r==4||p.r==1?'#fff':'';save()}}
 /* input */
 let ix=joy.x+((keys.d||keys.arrowright)?1:0)-((keys.a||keys.arrowleft)?1:0),iy=joy.y+((keys.s||keys.arrowdown)?1:0)-((keys.w||keys.arrowup)?1:0);let il=Math.hypot(ix,iy);if(il>1){ix/=il;iy/=il;il=1}if(sheetOn)il=0;
 pl.cd=Math.max(0,pl.cd-dt);pl.sprint=Math.max(0,pl.sprint-dt);pl.boost=Math.max(0,pl.boost-dt);pl.tap=Math.max(1,pl.tap-dt*.9);
 let moving=0;const v0=vel(S.s);
 if(pl.mode=='tread'){const g=gain()*pl.tap;S.s+=g*dt;moving=1.1+pl.tap*.3;pl.face=PI;pl.y=.72;popT-=dt;if(popT<0){popT=.5;pop('+'+fmt(Math.max(1,g*.5)),pl.x+.8,5,pl.z)}pl.leave=il>.5?pl.leave+dt:0;if(pl.leave>.12){pl.mode='run';pl.y=0;pl.x=-4.6;pl.z=12;pl.leave=0}}
 else if(pl.mode=='fly'){pl.stun-=dt;pl.y=Math.max(0,Math.sin((1.15-pl.stun)/1.15*PI)*7);pl.face+=dt*14;pl.z+=dt*14;if(pl.stun<=0){pl.mode='run';pl.x=0;pl.z=24;pl.y=0;pl.face=PI}}
 else if(il>.12){const f=(pl.sprint>0?1.45:1)*(pl.boost>0?1.4:1)*(1-.06*Math.max(0,pl.carry.length-1))*(pl.slow>0?.45:1)*Math.min(1,il*1.25),v=v0*f;const s=Math.sin(yaw),c=Math.cos(yaw),dx=(ix*c+iy*s)/il,dz=(-ix*s+iy*c)/il;
  pl.x+=dx*v*dt;pl.z+=dz*v*dt;let a=Math.atan2(dx,dz)-pl.face;a=((a+PI)%(2*PI)+2*PI)%(2*PI)-PI;pl.face+=a*Math.min(1,dt*14);moving=v/11;S.s+=gain()*.3*dt;stepT-=dt*v;if(stepT<0){stepT=5;sfx.step();if(pl.z<0)burst(pl.x,.2,pl.z,2,['#fff',hex(ZONES[clamp(-pl.z/ZL|0,0,7)].pa)],2,.4)}}
 pl.slow=Math.max(0,(pl.slow||0)-dt);
 pl.x=clamp(pl.x,-LANE+.6,LANE-.6);pl.z=clamp(pl.z,-ZL*8+2,33);
 if(pl.mode=='run'){for(const o of obs){const dx=pl.x-o.x,dz=pl.z-o.z,d=Math.hypot(dx,dz),m=o.r+.65;if(d<m){const k=d||.01;pl.x=o.x+dx/k*m+(dx<0?-1:1)*(il>.12?7*dt:0);pl.z=o.z+dz/k*m;if(!(pl.slow>0)&&il>.12){pl.slow=.35;shake=Math.max(shake,.2);tone(140,.1,'square',.12)}}}
  for(const p of pads)if(Math.abs(pl.x-p.x)<2.3&&Math.abs(pl.z-p.z)<2.4&&pl.boost<.8){pl.boost=1.3;sfx.dash()}
  const d=Math.hypot(pl.x+8.5,pl.z-12);if(d<2&&!pl.carry.length&&pl.z<14.8&&(pl.off||0)<=0)goTrain();}
 /* eggs */
 let near=null;for(const n of nests){if(!n.egg){n.cd-=dt;if(n.cd<=0&&!(pl.carry.length&&guards[n.i].st!='sleep'))spawnEgg(n);continue}
  n.egg.g.visible=Math.abs(n.z-pl.z)<120;n.egg.g.rotation.y+=dt*.8;n.egg.g.position.y=.3+Math.abs(Math.sin(time*2+n.x))*.15;if(pl.mode=='run'&&Math.hypot(pl.x-n.x,pl.z-n.z)<2.2)near=n}
 if(near&&pl.carry.length<1+S.arm){pl.grab+=dt;if(pl.grab>.03){pl.grab=0;const e=near.egg;near.egg=null;near.cd=7;e.g.remove(e.t);e.g.children.filter(c=>c.scale.y>20).forEach(c=>e.g.remove(c));scene.remove(e.g);e.zone=near.i;Q.g.add(e.g);e.g.scale.setScalar(.95);e.g.position.set(0,3+pl.carry.length*1.35,0);pl.carry.push(e);sfx.grab();const g=guards[near.i];if(g.st=='sleep'||g.st=='back'){g.st='wake';g.t=.8+S.shoe*.15;g.k=(1+e.r*.015)*(1+.13*Math.max(0,Math.log2(ZONES[near.i].rec/S.s)))}msg('Run!',ZONES[near.i].g+' is waking up',1.3);if(event&&event.n===near)event=null}}else pl.grab=0;
 if(pl.carry.length&&pl.z>0&&pl.mode=='run'){deliver()}
 /* guardians */
 chasing=false;let best=1e9;for(const g of guards){const o=g.g.position,home=g.hz;g.g.visible=Math.abs(o.z-pl.z)<125;
  if(g.st=='wake'){g.t-=dt;g.ex.visible=true;g.g.rotation.z=Math.sin(time*50)*.05;if(g.t<=0){g.st='chase';sfx.wake()}}
  if(g.st=='chase'){if(!pl.carry.length){g.st='back'}else{const dx=pl.x-o.x,dz=pl.z-o.z,d=Math.hypot(dx,dz)||1,v=g.v*g.k;o.x+=dx/d*v*dt;o.z+=dz/d*v*dt;g.g.rotation.y=Math.atan2(dx,dz);g.g.rotation.z=0;if(d<3&&pl.mode=='run')caught(g)}if(o.z>-2)o.z=-2}
  if(g.st=='wake'||g.st=='chase'){chasing=true;best=Math.min(best,Math.hypot(pl.x-o.x,pl.z-o.z))}
  if(g.st=='back'){g.ex.visible=false;g.g.rotation.z=0;const dx=-o.x,dz=home-o.z,d=Math.hypot(dx,dz);if(d<1){g.st='sleep';o.set(0,g.rise,home);g.g.rotation.y=0}else{const v=Math.min(d,30*dt);o.x+=dx/d*v;o.z+=dz/d*v;g.g.rotation.y=Math.atan2(dx,dz)}}
  const sl=g.st=='sleep';g.zz.visible=sl;g.g.scale.y=.95*(sl?.82+Math.sin(time*2)*.035:1);o.y=g.rise*(sl?.75:1)+(sl?0:Math.abs(Math.sin(time*11))*.35);if(sl)g.zz.position.y=7.5+Math.sin(time*2)*.4;
  g.legs.forEach((l,i)=>l.rotation.x=sl?0:Math.sin(time*16+i*PI)*.75);g.flap.forEach((l,i)=>l.rotation.z=(sl?0:Math.sin(time*14)*.6)*(i?1:-1));if(g.jaw)g.jaw.rotation.x=sl?0:.25+Math.sin(time*12)*.25;if(g.tail)g.tail.rotation.y=Math.sin(time*(sl?2:12))*.4;if(g.i==7&&!sl)g.g.rotation.x=.12}
 $('chase').style.display=chasing&&pl.carry.length?'block':'none';$('goal').style.visibility=chasing&&pl.carry.length?'hidden':'';if(chasing){$('chb').style.width=clamp(best/26*100,3,100)+'%';$('cht').textContent=`Run home! ${Math.max(0,Math.ceil(-pl.z))} m left`}$('edge').style.opacity=chasing?clamp(1-best/14,0,.75):0;
 /* golden event and thief */
 evT-=dt;if(evT<0&&!chasing){evT=80+R()*40;const mx=Math.max(0,ZONES.filter(z=>S.s*1.1>=z.rec).length-1),i=Math.max(0,mx-(R()<.3?1:0)),n=nests[i*4+(R()*4|0)];spawnEgg(n,R()<.25?4:3);event={n};msg(RAR[n.egg.r].n+' egg!','It just landed in the '+ZONES[i].n,2.4);sfx.hatch()}
 thT-=dt;if(!thief&&thT<0&&S.pets.length>1){const g=grp(scene,R()*8-4,0,-24);const m=petModel(5);m.children[0].material=M(0x6f6a72);P(m,'b',0x1c1020,0,1.27,.64,1.3,.42,.3);eyes(m,.34,1.27,.78,.28);P(m,'s',0xc9914f,0,1.6,-1,1.3);g.add(m);g.scale.setScalar(1.2);const t=tag([['Coin thief',58,46,'#f4442e']],360,92,1.2);t.position.y=3.6;g.add(t);thief={g,b:0};msg('Coin thief!','Bump into it before it reaches your barn',2.2)}
 if(thief){const o=thief.g.position,d=thief.b?-1:1;o.z+=d*7.5*dt;o.y=Math.abs(Math.sin(time*13))*.5;thief.g.rotation.y=thief.b?PI:0;let end=false;if(Math.hypot(pl.x-o.x,pl.z-o.z)<2.4&&pl.mode!='fly'){const c=income()*15+20;S.cash+=c+thief.b;pop('+'+fmt(c),o.x,4,o.z);burst(o.x,2,o.z,30,['#ffc21a','#fff'],8,1);sfx.win();msg('Got it!','+'+fmt(c)+' coins',1.4);end=true}else if(!thief.b&&o.z>28){thief.b=S.cash*.08+1;S.cash-=thief.b;msg('Coins stolen!','Catch the thief to get them back',2)}else if(thief.b&&o.z<-34)end=true;if(end){scene.remove(thief.g);thief=null;thT=70+R()*50}}
 /* animate */
 pl.ph+=dt*moving*11;const sw=moving?Math.sin(pl.ph)*.95:0;Q.legs[0].rotation.x=sw;Q.legs[1].rotation.x=-sw;if(pl.carry.length){Q.arms[0].rotation.x=Q.arms[1].rotation.x=PI}else{Q.arms[0].rotation.x=-sw;Q.arms[1].rotation.x=sw}Q.body.rotation.x=moving?.13+Math.min(.2,v0*.004):0;Q.body.position.y=1.55+(moving?Math.abs(Math.cos(pl.ph))*.14:Math.sin(time*3)*.03);Q.g.position.set(pl.x,pl.y,pl.z);Q.g.rotation.y=pl.face;if(pl.mode=='fly')Q.g.rotation.x+=dt*9;else Q.g.rotation.x=0;
 if(pl.sprint>0||pl.boost>0)burst(pl.x,1,pl.z,1,['#fff','#ffc21a'],1.5,.4);
 belts.forEach((b,i)=>{b.position.z=9.6+((i*.85+(pl.mode=='tread'?time*5*pl.tap:0))%5.1)});
 slots.forEach((s,i)=>{if(!s.m)return;if(s.hat){s.m.position.y=.2+Math.abs(Math.sin(time*3+i))*.3;s.m.rotation.y=PI+Math.sin(time*.7+i)*.7+PI*(yaw<1.5?1:0)}else s.m.rotation.z=Math.sin(time*22)*.16});
 for(let i=0;i<PN;i++)if(pt.l[i]>0){pt.l[i]-=dt;const v=pt.v[i];v[1]-=18*dt;pt.p[i*3]+=v[0]*dt;pt.p[i*3+1]=Math.max(.1,pt.p[i*3+1]+v[1]*dt);pt.p[i*3+2]+=v[2]*dt;if(pt.l[i]<=0)pt.p[i*3+1]=-99}pgeo.attributes.position.needsUpdate=true;
 if(ZONES.filter(z=>S.s>=z.rec).length!=signOk){if(signOk>=0&&started){const i=ZONES.filter(z=>S.s>=z.rec).length-1;if(i>0&&i>=signOk)msg(ZONES[i].n+' open!','You are fast enough now',2)}drawSigns()}
 if(msgT>0&&(msgT-=dt)<=0)$('msg').className='hud n';if(cardT>0&&(cardT-=dt)<=0)$('card').classList.remove('on');
 music(dt)}

/* ---------- camera and draw ---------- */
const colA=new T.Color(),colB=new T.Color(),camP=new T.Vector3(0,12,42),look=new T.Vector3(0,2,20);let curY=0;
function view(dt){const ty=pl.carry.length?PI:0;yaw+=(ty-yaw)*Math.min(1,dt*10);const por=cam.aspect<1,tr=pl.mode=='tread';let d=por?15:14,h=por?10.5:9;if(tr){d=11;h=7}
 const s=Math.sin(yaw+(tr?.5:0)),c=Math.cos(yaw+(tr?.5:0)),k=1-Math.exp(-dt*(tr||pl.mode=='fly'?6:16));
 if(!started){const a=time*.12;camP.set(Math.sin(a)*4+1,6.5,31);look.set(0,4,0)}
 else{camP.x+=(pl.x*.82+s*d-camP.x)*k;camP.z+=(pl.z+c*d-camP.z)*k;camP.y+=(h-camP.y)*Math.min(1,dt*5);look.x+=(pl.x*.9-s*5-look.x)*k;look.z+=(pl.z-c*5-look.z)*k;look.y=2.2}
 cam.position.copy(camP);if(shake>0){shake-=dt;cam.position.x+=(R()-.5)*shake*1.6;cam.position.y+=(R()-.5)*shake*1.6}cam.lookAt(look);
 const f=(por?66:56)+(pl.sprint>0||pl.boost>0?9:0);if(Math.abs(cam.fov-f)>.1){cam.fov+=(f-cam.fov)*Math.min(1,dt*7);cam.updateProjectionMatrix()}
 const q=clamp(-(pl.z-c*14)/ZL,0,7.99),i=q|0,t=clamp((q-i-.75)/.25,0,1);colA.set(ZONES[i].sky).lerp(colB.set(ZONES[Math.min(7,i+1)].sky),t);scene.fog.color.copy(colA);scene.background.copy(colA);const mo=clamp((q-7)/.25,0,1);stars.visible=planet.visible=mo>.1;hemi.intensity=.72-mo*.1;
 zg.forEach((g,n)=>g.visible=Math.abs(-(n+.5)*ZL-pl.z)<130);base.visible=pl.z>-120;const fw=yaw<1.57?-1:1;if(started)sgM.forEach(m=>m.visible=fw<0&&m.position.z<pl.z-2);
 guards.forEach(g=>{const a=(g.g.position.z-pl.z)*fw;if(a<-8||(g.st=='sleep'&&a<-3))g.g.visible=false});
 sun.position.set(pl.x+16,36,pl.z+14);sun.target.position.set(pl.x,0,pl.z);ren.render(scene,cam)}
let hudT=0;function hud(){$('sp').textContent=fmt(S.s);$('ca').textContent=fmt(S.cash);$('inc').textContent=fmt(income())+' per second';$('sprint').style.setProperty('--p',(1-pl.cd/7)*100+'%');$('train').style.display=pl.carry.length||pl.mode=='tread'?'none':'';$('sprint').textContent=pl.mode=='tread'?'Tap!':'Sprint';
 const can=S.cash>=UPS[0].c(S.tr);$('bShop').classList.toggle('hot',can||S.s>=rbNeed());const i=ZONES.findIndex(z=>S.s<z.rec);let g,p=1;
 if(!S.stolen)g=pl.carry.length?'Take the egg back to your barn':'Run up the path and grab an egg';else if(pl.carry.length)g='Do not stop!';else if(can&&S.tr<3)g='Open Shop and upgrade your treadmill';else if(S.s>=rbNeed())g='Rebirth is ready in the Shop';else if(i<0){g='Train to '+fmt(rbNeed())+' speed to rebirth';p=S.s/rbNeed()}else{g=`Train to ${fmt(ZONES[i].rec)} speed for the ${ZONES[i].n}`;p=S.s/ZONES[i].rec}$('gt').textContent=g;$('gb').style.width=clamp(p*100,2,100)+'%'}
function size(){const w=innerWidth,h=innerHeight;ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}addEventListener('resize',size);
let last=0,slowN=0,saveT=0,frames=0;
function loop(t){requestAnimationFrame(loop);const raw=(t-last)/1000;last=t;const dt=Math.min(.05,raw||.016);if(started)update(dt);else time+=dt;view(dt);if((hudT-=dt)<0){hudT=.1;hud();if(sheetOn&&tab!='pets'&&tab!='save'&&(saveT*10|0)%10==0&&!confirmRb)draw()}if((saveT+=dt)>5&&started){saveT=0;save()}
 if(started&&++frames>60&&raw<.2){slowN=clamp(slowN+(raw>.026?1:-1),0,90);if(slowN>=90){slowN=0;if(pr>1){pr=Math.max(1,pr-.5);ren.setPixelRatio(pr);size()}else if(ren.shadowMap.enabled&&sun.castShadow)sun.castShadow=false}}}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&started)save()});addEventListener('pagehide',()=>started&&save());
function boot(d){const got=load(d&&d.v?d:null);setHero();nests.forEach(n=>spawnEgg(n));spawnEgg(nests[1],1);refreshSlots();drawSigns();sndUI();size();hud();const b=$('go');b.disabled=false;b.textContent=S.stolen?'Continue':'Play';b.onclick=()=>{audio();started=true;pl.z=26;$('start').style.display='none';document.body.className='on';camP.set(0,10,40);if(got>1)card('Welcome back','Your pets earned '+fmt(got)+' coins','#fff');else msg('Steal an egg!','Drag anywhere to run',2.2)};
 if(document.fonts&&document.fonts.ready)document.fonts.load('60px "Lilita One"').then(()=>{drawSigns();treadTag.material.map.draw([['Treadmill',64,50]]);nests.forEach(n=>n.egg&&spawnEgg(n,n.egg.r));guards.forEach(g=>{g.zz.material.map.draw([['Zzz',90,64]]);g.ex.material.map.draw([['!',150,95,'#f4442e']])});slots.forEach(s=>s.p=null);refreshSlots()}).catch(()=>{});requestAnimationFrame(loop)}
const hot=window.claude&&window.claude.hot;if(hot&&hot.snapshot)hot.snapshot(()=>{S.t=Date.now();return S});if(hot&&hot.ready)hot.ready(boot);else boot(hot&&hot.data);
