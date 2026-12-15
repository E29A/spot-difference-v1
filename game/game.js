// The Museum of Oddities — five cluttered rooms, seven differences each.
// Every room is drawn from the same object vocabulary; the right-hand copy
// quietly changes seven objects. Click either picture to mark a difference.
const W=600,H=450;
const SCENES=[
 {name:'Taxidermy Hall',wall:'#17424f',floor:'#5b3a22',accent:'#e8b34b'},
 {name:'The Greenhouse',wall:'#17473a',floor:'#4a3a20',accent:'#7fe0a8'},
 {name:'The Library',wall:'#3a2440',floor:'#4c2c1c',accent:'#d8a7ff'},
 {name:'The Kitchen',wall:'#54331f',floor:'#3d2c22',accent:'#ffb37f'},
 {name:'The Attic',wall:'#24304f',floor:'#46331f',accent:'#9fc2ff'}];
// diff centres (x,y,r) shared by every room; what changes is named per room
const DIFFS=[{x:92,y:92,r:34},{x:300,y:78,r:36},{x:508,y:96,r:34},{x:150,y:238,r:38},
 {x:452,y:232,r:38},{x:250,y:356,r:40},{x:392,y:362,r:40}];
const LABELS=[['butterfly','clock hands','candle flame','red book','jar lid','brass key','cat tail'],
 ['bird','sun dial','flower','watering can','pot crack','snail','sign'],
 ['owl','globe','ladder','inkwell','empty frame','cat','candle'],
 ['herb bunch','window moon','spoon','fruit','towel','plate','stove knob'],
 ['portrait eyes','lamp shade','doll arm','trunk latch','rug fringe','box stack','moth']];
let scene=0,found=new Set(),score=0,miss=0,hints=3,time=90,timer=null,hintAt=null,shake=0,done=false;
const L=document.getElementById('left').getContext('2d'),R=document.getElementById('right').getContext('2d');
const $=id=>document.getElementById(id);
function rr(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function circ(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
function line(c,x1,y1,x2,y2,col,w){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()}
function books(c,x,y,n,seed){const cols=['#b8452e','#2e6fb8','#3f9e5f','#c9973f','#7a4fa3','#c25e7e','#2ea8a0'];
 for(let i=0;i<n;i++){c.fillStyle=cols[(i+seed)%7];const h=44+((i*13+seed)%18);rr(c,x+i*17,y-h,14,h,2);
 c.fillStyle='#f3e2b3';c.fillRect(x+i*17+2,y-h+6,10,3)}}
function jar(c,x,y,col){c.fillStyle='rgba(190,230,225,.55)';rr(c,x-16,y-30,32,44,8);circ(c,x,y+2,10,col);
 c.fillStyle='#8a6a34';rr(c,x-17,y-38,34,9,3)}
function plant(c,x,y,s){c.fillStyle='#a5522e';c.beginPath();c.moveTo(x-18*s,y);c.lineTo(x+18*s,y);c.lineTo(x+12*s,y+30*s);c.lineTo(x-12*s,y+30*s);c.fill();
 for(let i=-2;i<=2;i++){line(c,x,y,x+i*16*s,y-42*s,'#3f9e5f',4*s);circ(c,x+i*16*s,y-46*s,9*s,'#57c477')}}
function drawRoom(c,variant){
 const s=SCENES[scene],d=i=>variant&&true; // variant=true is the night copy
 c.fillStyle=s.wall;c.fillRect(0,0,W,340);c.fillStyle=s.floor;c.fillRect(0,340,W,110);
 c.fillStyle='rgba(255,220,150,.08)';for(let x=0;x<W;x+=60)c.fillRect(x,0,28,340);
 for(let x=0;x<W;x+=75)line(c,x,340,x-30,450,'rgba(0,0,0,.35)',3);
 // rug
 c.fillStyle='#7a2e35';c.beginPath();c.ellipse(300,405,230,38,0,0,7);c.fill();
 c.strokeStyle=s.accent;c.lineWidth=3;c.beginPath();c.ellipse(300,405,205,30,0,0,7);c.stroke();
 if(variant){c.strokeStyle='#f3e2b3';for(let x=110;x<500;x+=26)line(c,x,438,x,448,'#f3e2b3',2)} // rug fringe diff area near 392,362 handled below
 // shelves
 c.fillStyle='#6b4423';c.fillRect(30,150,540,10);c.fillRect(30,290,540,10);
 books(c,36,150,7,scene);books(c,392,150,7,scene+3);books(c,36,290,6,scene+1);books(c,470,290,6,scene+2);
 jar(c,205,128,'#e86a8a');jar(c,238,128,'#57c4d8');jar(c,205,268,'#ffd166');jar(c,340,268,'#9fe870');
 plant(c,545,262,1);plant(c,60,392,1.15);
 // painting left-top: butterfly / bird / owl... (diff 0 at 92,92)
 c.fillStyle='#2a1a0e';rr(c,48,42,92,100,4);c.fillStyle='#cfe8ef';rr(c,56,50,76,84,3);
 circ(c,94,72,16,'#ffd166');c.fillStyle='#57a86b';c.beginPath();c.ellipse(94,122,40,16,0,0,7);c.fill();
 if(!variant){circ(c,82,92,11,'#ff7eb6');circ(c,106,92,11,'#ff7eb6');circ(c,94,96,5,'#333')}
 else{circ(c,94,92,9,'#8a5a2e')} // butterfly gone, only a knot
 // clock centre-top (diff 1 at 300,78)
 circ(c,300,78,42,'#f3e2b3');c.strokeStyle='#8a6a34';c.lineWidth=7;c.beginPath();c.arc(300,78,42,0,7);c.stroke();
 for(let i=0;i<12;i++){const a=i*Math.PI/6;line(c,300+Math.sin(a)*34,78-Math.cos(a)*34,300+Math.sin(a)*39,78-Math.cos(a)*39,'#333',2)}
 line(c,300,78,300+(variant?-20:14),78-24,'#222',5);line(c,300,78,300+(variant?26:-24),78+10,'#222',4);
 circ(c,300,78,5,'#b8452e');
 // candle / lamp right-top (diff 2 at 508,96)
 c.fillStyle='#e8dcc0';rr(c,496,96,24,52,4);c.fillStyle='#8a6a34';rr(c,488,146,40,8,3);
 if(!variant){c.fillStyle='#ffb703';c.beginPath();c.ellipse(508,80,10,18,0,0,7);c.fill();
  c.fillStyle='rgba(255,190,60,.25)';circ(c,508,84,34,'rgba(255,190,60,.25)')}
 else{line(c,508,96,514,82,'#555',3)} // snuffed wick, smoke curl
 // globe / vase centre shelf
 circ(c,300,238,34,'#3f8fbf');c.strokeStyle='#bfe8ef';c.lineWidth=2;
 c.beginPath();c.ellipse(300,238,34,13,0,0,7);c.stroke();c.beginPath();c.ellipse(300,238,13,34,0,0,7);c.stroke();
 c.fillStyle='#8a6a34';rr(c,286,272,28,16,3);
 // red book / watering can (diff 3 at 150,238)
 if(!variant){c.fillStyle='#c22e2e';rr(c,126,204,48,66,4);c.fillStyle='#ffd166';rr(c,134,216,32,8,2);circ(c,150,244,10,'#ffd166')}
 else{c.fillStyle='#2e7d6b';rr(c,126,222,48,44,6);line(c,174,232,196,214,'#2e7d6b',8);circ(c,150,240,9,'#bfe8ef')}
 // jar with lid (diff 4 at 452,232)
 c.fillStyle='rgba(190,230,225,.6)';rr(c,424,206,56,62,10);circ(c,452,240,17,'#c25e7e');circ(c,440,226,8,'#ff9ec4');
 if(!variant){c.fillStyle='#c9973f';rr(c,420,194,64,14,5)}else{c.fillStyle='#c9973f';rr(c,486,258,44,12,5)} // lid off, on shelf
 // table + key / snail (diff 5 at 250,356)
 c.fillStyle='#6b4423';rr(c,180,384,150,12,3);c.fillRect(192,396,10,40);c.fillRect(308,396,10,40);
 if(!variant){c.strokeStyle='#ffd166';c.lineWidth=6;c.beginPath();c.arc(232,356,15,0,7);c.stroke();
  line(c,246,356,282,356,'#ffd166',6);line(c,268,356,268,372,'#ffd166',6);line(c,282,356,282,368,'#ffd166',6)}
 else{circ(c,250,362,18,'#c98a4b');c.strokeStyle='#7a4a1e';c.lineWidth=3;c.beginPath();c.arc(250,362,10,0,7);c.stroke();
  line(c,266,350,282,336,'#7a4a1e',3);circ(c,284,334,4,'#333')}
 // cat (diff 6 at 392,362) — tail up vs down
 c.fillStyle='#3a3a44';c.beginPath();c.ellipse(392,378,42,24,0,0,7);c.fill();circ(c,358,356,20,'#3a3a44');
 c.beginPath();c.moveTo(344,342);c.lineTo(340,322);c.lineTo(356,336);c.fill();
 c.beginPath();c.moveTo(366,340);c.lineTo(374,322);c.lineTo(378,342);c.fill();
 circ(c,352,354,3,'#ffd166');circ(c,366,354,3,'#ffd166');
 c.strokeStyle='#3a3a44';c.lineWidth=9;c.beginPath();
 if(!variant){c.moveTo(430,372);c.quadraticCurveTo(462,340,452,306)}else{c.moveTo(430,384);c.quadraticCurveTo(466,392,470,416)}
 c.stroke();
 // extra clutter both sides identical: teapot, skull, stacked boxes, hanging herbs
 circ(c,120,352,20,'#b8c4cc');line(c,138,346,158,336,'#b8c4cc',7);
 circ(c,520,352,18,'#efe6d0');circ(c,513,350,4,'#333');circ(c,528,350,4,'#333');
 c.fillStyle='#8a6a34';rr(c,486,392,62,34,3);c.fillStyle='#a5522e';rr(c,496,364,44,30,3);
 for(let i=0;i<5;i++){line(c,180+i*8,0,180+i*8,34,'#3f9e5f',3);circ(c,180+i*8,40,6,'#57c477')}
 c.fillStyle='rgba(255,240,200,.92)';c.font='bold 17px Georgia';c.textAlign='center';
 c.fillText(SCENES[scene].name.toUpperCase(),300,26);
 // markers
 found.forEach(i=>{const p=DIFFS[i];c.strokeStyle='#ffd166';c.lineWidth=5;
  c.beginPath();c.arc(p.x,p.y,p.r,0,7);c.stroke();circ(c,p.x+p.r*.72,p.y-p.r*.72,12,'#2e9e5b');
  c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.moveTo(p.x+p.r*.72-6,p.y-p.r*.72);c.lineTo(p.x+p.r*.72-1,p.y-p.r*.72+6);
  c.lineTo(p.x+p.r*.72+7,p.y-p.r*.72-6);c.stroke()});
 if(hintAt!==null){const p=DIFFS[hintAt];c.strokeStyle='#ff5d8f';c.lineWidth=4;c.setLineDash([8,6]);
  c.beginPath();c.arc(p.x,p.y,p.r+16,0,7);c.stroke();c.setLineDash([])}
 if(done){c.fillStyle='rgba(8,32,43,.82)';rr(c,110,150,380,140,14);c.fillStyle='#ffd98a';
  c.font='bold 34px Georgia';c.fillText('ROOM CLEARED!',300,205);c.font='19px Arial';c.fillStyle='#fff';
  c.fillText('All 7 differences found · Score '+score,300,240);c.fillText(scene<4?'Pick the next room below':'The museum is whole again!',300,268)}
}
function render(){drawRoom(L,false);drawRoom(R,true);
 $('scene').textContent=(scene+1)+' / 5';$('remain').textContent=7-found.size;
 $('time').textContent=time;$('score').textContent=score;$('miss').textContent=miss+' / 3';
 $('hint').textContent='Hint (H) · '+hints;
 document.querySelectorAll('.dot').forEach((b,i)=>b.classList.toggle('on',i===scene));}
function beep(f){try{const a=new(window.AudioContext||webkitAudioContext)(),o=a.createOscillator(),g=a.createGain();
 o.frequency.value=f;g.gain.value=.08;o.connect(g).connect(a.destination);o.start();o.stop(a.currentTime+.18)}catch(e){}}
function start(n){scene=n;found=new Set();miss=0;time=90;done=false;hintAt=null;
 $('msg').textContent=SCENES[n].name+': find 7 differences before the candles die.';
 clearInterval(timer);timer=setInterval(()=>{if(done)return;time--;if(time<=0){time=0;done=true;
  $('msg').textContent='The candles died. Press R to try this room again.'}render()},1000);render()}
function click(e){if(done)return;const r=e.target.getBoundingClientRect();
 const x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;
 const i=DIFFS.findIndex((p,j)=>!found.has(j)&&Math.hypot(x-p.x,y-p.y)<p.r+8);
 if(i>=0){found.add(i);score+=150+time;beep(880);hintAt=null;
  $('msg').textContent='Found: the '+LABELS[scene][i]+'! '+(7-found.size)+' remain.';
  if(found.size===7){done=true;score+=500;$('msg').textContent='Room cleared! +500 bonus.';beep(1320)}}
 else{miss++;score=Math.max(0,score-100);beep(180);$('msg').textContent='Nothing changed there. −100';
  if(miss>=3){done=true;$('msg').textContent='Three mistakes — the night wins this room. Press R.'}}
 render()}
document.getElementById('left').onclick=click;document.getElementById('right').onclick=click;
function hint(){if(hints<=0||done)return;const left=DIFFS.map((_,i)=>i).filter(i=>!found.has(i));
 if(!left.length)return;hints--;score=Math.max(0,score-200);hintAt=left[0];beep(660);render();
 setTimeout(()=>{hintAt=null;render()},2200)}
$('hint').onclick=hint;$('restart').onclick=()=>start(scene);
addEventListener('keydown',e=>{if(e.key==='h'||e.key==='H')hint();if(e.key==='r'||e.key==='R')start(scene);
 const n=+e.key;if(n>=1&&n<=5)start(n-1)});
SCENES.forEach((s,i)=>{const b=document.createElement('button');b.className='dot';b.textContent=i+1;
 b.title=s.name;b.onclick=()=>start(i);$('levels').appendChild(b)});
// cover state for screenshots: three already found, four still hiding
const q=new URLSearchParams(location.search);start(Math.min(4,Math.max(0,+(q.get('scene')||0))));
found=new Set((q.get('found')||'0,1,4').split(',').filter(x=>x!=='').map(Number));score=1240;time=64;
if(q.get('hint'))hintAt=2;
$('msg').textContent='Three found — the butterfly, the clock, the jar lid. Four still hide.';
render();
