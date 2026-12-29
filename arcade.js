"use strict";
const $=s=>document.getElementById(s);
const sym=(id)=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)), mix=(a,b,t)=>a+(b-a)*t;
const curve=t=>t*t*(3-2*t);
const pi=Math.PI, turn=pi*2, sin=Math.sin, cos=Math.cos, min=Math.min, max=Math.max;
const cards=[
 ['银河值班员','你再晚来一会儿，我就要把整条银河都数完啦。','#bc94ef'],
 ['星星快递员','laien，你那颗星星送到了。签收的话，眨一下眼。','#ffbc4f'],
 ['草莓大福','说好一人一半的。你那半……我也替你尝过了。','#ff8196'],
 ['雨天呱呱','下雨了，伞往我这边挪一点。嗯，再近一点。','#7aca9c'],
 ['月亮瞌睡虫','我就闭眼三秒。你数慢一点，最好数到明早。','#9086e4'],
 ['生气小橘','哼，谁要你哄了。爪子给你，牵好。','#ffa255'],
 ['捣蛋夜行龙','今晚的恶作剧，是把你梦里的闹钟藏起来。','#af79e4'],
 ['心动垂耳兔','耳朵垂下来，是因为听到了某人的心跳。才不是我的！','#f797bd'],
 ['白金小殿下','本殿下宣布，今天的烦恼一律不准跟你回家。','#efad42'],
 ['反向捕获','抓到了！你以为我把爪子伸过来，是为了让你抓谁呀，laien？','#ef6795']
, 
['包子龙娘','嘘，我还想在这个热乎乎的小窝里赖五分钟。','#ffbe78'],
['奶茶龙娘','三分糖，多加珍珠，还有一只不肯出来的我。','#72cebe'],
['睡衣龙娘','枕头分你一半。打呼噜的话，我可要踹你了。','#72cfe0'],
['草莓龙娘','奶油沾在鼻尖上了？帮我擦一下嘛。','#ff739e'],
['社畜龙娘','抓得好。现在你替我上班，我替你睡觉。','#a494d3'],
['月神龙娘','我把今晚最亮的那一弯月亮，留给你当秋千。','#ffb741'],
['黑化龙娘','怕什么？就算黑化了，我也只抢你最后一口布丁。','#c13b69'],
['小龙娘本体','laien，爱心上绣的是谁的名字，看清楚了吗？','#f66790']
];
const art=new Image(), hug=new Image(), sky=new Image();
const sprites=[[16,0,400,416],[420,0,398,416],[826,0,402,416],[15,416,393,411],[409,416,411,411],[835,416,400,411],[19,829,401,423],[421,829,406,423],[834,829,411,423]];
const storageKey='ke-crane-v1', field=$('field'), pen=field.getContext('2d'), backdrop=document.createElement('canvas'), glass=$('glass'), arcade=$('arcade'), stage=$('stage'), dialog=$('modal'), knob=$('stick'), level=$('joystick');
let reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let noticeTimer;
function say(t){(dialog.open?dialog:document.body).appendChild($('notice'));$('notice').textContent=t;$('notice').classList.add('visible');clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('notice').classList.remove('visible'),2300)}
function shuffled(arr){arr=arr.slice();for(let i=arr.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}return arr}
let skyDot=14;
function rnd(){skyDot=(skyDot*16807)%2147483647;return skyDot/2147483647}
const twinkles=Array.from({length:46},()=>({x:rnd(),y:rnd(),r:rnd()*18+4,d:rnd()*6}));
function path(c,d,col,stroke,w=1){
 let obj=new Path2D(d);if(col){c.fillStyle=col;c.fill(obj)}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.lineJoin='round';c.lineCap='round';c.stroke(obj)}
}
function oval(c,x,y,rx,ry,col,edge,w=1){c.beginPath();c.ellipse(x,y,rx,ry,0,0,turn);if(col){c.fillStyle=col;c.fill()}if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke()}}
function rect(c,x,y,w,h,r,col,edge,lw=1){
 c.beginPath();c.roundRect(x,y,w,h,r);
 if(col){c.fillStyle=col;c.fill()}
 if(edge){c.lineWidth=lw;c.strokeStyle=edge;c.stroke()}
}
function grad(c,x1,y1,x2,y2,...colors){
 let g=c.createLinearGradient(x1,y1,x2,y2);colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g;
}
function soft(c,x,y,r,rgb){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgb);g.addColorStop(1,rgb.slice(0,7)+'00');oval(c,x,y,r,r,g);
}
function spark(c,x,y,r,col){
 c.save();c.translate(x,y);c.scale(r,r);
 path(c,'M0 -1 Q.1 -.08 .79 0 Q.1 .08 0 1 Q-.1 .08 -.79 0 Q-.1 -.08 0 -1',col);c.restore()
}
function star(c,x,y,r,a=0){
 c.save();c.translate(x,y);c.rotate(a);c.scale(r/18,r/18);
 const d='M-3.5 -15 Q0 -21 3.5 -15 L7 -7 15 -6 Q21 -5 16 0 L10 5 11.7 13 Q13 19 7.5 16 L0 12 -7.5 16 Q-13 19 -11.7 13 L-10 5 -16 0 Q-21 -5 -15 -6 L-7 -7Z';
 c.save();c.translate(0,1.8);path(c,d,'#e89863');c.restore();
 path(c,d,grad(c,-7,-15,4,13,'#fffbc6','#ffe366','#ffc15b'),'#fff5c0',1.6);
 oval(c,-.7,-9,1.6,3.2,'#fff');c.restore()
}
function heart(c,x,y,r,glow){
 c.save();c.translate(x,y);c.scale(r/18,r/18);
 if(glow){c.shadowColor='#ffef80';c.shadowBlur=14}
 const d='M0 15 C-3 15 -19 2 -18 -7 C-17 -17 -5 -19 0 -10 C5 -19 17 -17 18 -7 C19 2 3 15 0 15';
 c.save();c.translate(0,2);path(c,d,'#ab3964','#a9356d',3);c.restore();
 path(c,d,grad(c,0,-15,0,16,glow?'#fff893':'#fff5b1',glow?'#ff97bb':'#ffd452',glow?'#ff1551':'#ff9836'),'#fff8d0',2.6);
 oval(c,-10,-8,3.2,2.3,'#fff');c.restore();
}
const ballColors=[['#fff6f9','#ffb1d0','#e773af'],['#edfdff','#86e9fb','#538acc'],['#fffcea','#ffe781','#f5a44a'],['#eaddff','#b9a5f7','#9969c4'],['#fff','#fff1fa','#d8aff0']];
function ball(c,x,y,r,i){
 const g=c.createRadialGradient(x-r*.33,y-r*.49,r*.13,x-r*.1,y-r*.1,r*1.1);
 const col=ballColors[i%ballColors.length];g.addColorStop(0,col[0]);g.addColorStop(.56,col[1]);g.addColorStop(.94,col[2]);g.addColorStop(1,col[1]);
 oval(c,x,y,r,r,g,'#93449333');oval(c,x-r*.32,y-r*.5,r*.25,r*.15,'#fff9')
}
let glints=[],rim=[];
function background(){
 
 const c=backdrop.getContext('2d');c.setTransform(dp,0,0,dp,0,0);
 c.clearRect(0,0,W,H);skyDot=72;
 for(let i=0;i<104;i++){const a=rnd()*W,b=rnd()*H,r=rnd()*1.59+.45;oval(c,a,b,r,r,'#fff9')}
 glints=Array.from({length:29},()=>({x:12+rnd()*426,y:26+rnd()*(H-136),r:2+rnd()*6,ph:rnd()*turn}));
 // Clouds behind the prize shelf
 for(let j=0;j<2;j++)for(let i=0;i<18;i++){
 const X=i*30-30,Y=H-161+j*44+sin(i*.56)*28-(H-400)*.17,R=31+rnd()*36;
 oval(c,X,Y,R*1.17,R,grad(c,X,Y-R,X,Y+R,j?'#fff6fdc2':'#fff2f969','#f9c4eb24'))
 }
 // Hanging ornaments attached to the back of the cabinet
 [[33,101,.62],[80,58,.45],[361,73,.51],[405,126,.81]].forEach(([X,Y,S],idx)=>{
   Y+=(H-400)*(.20+idx%2*.08);
   c.save();c.globalAlpha=.82;
   path(c,'M'+X+' 0V'+Y,null,'#fff3dc',1.4);
   for(let k=17;k<Y-10;k+=16.5)oval(c,X,k,2.3,2.3,'#fff6d6');
   if(idx===3){
    c.save();c.translate(X,Y);c.rotate(-.14);
    soft(c,0,2,49,'#ffd99ba1');
    path(c,'M4 -26 C-35 -27 -37 27 1 27 Q19 26 24 10 C-1 22 -17 -9 4 -26Z',grad(c,-16,-24,8,22,'#fffdce','#ffdf80','#ffc564'),'#fff7c9',2);
    spark(c,7,-6,9,'#fffbd9');c.restore()
   } else {soft(c,X,Y,36,'#ffd5bf91');star(c,X,Y,S*30,idx%2?-.15:.17)}
   c.restore();
 });
 c.fillStyle=grad(c,0,0,0,18,'#512371','#ae7cce','#fff4ff','#cdacea','#7f549d');c.fillRect(0,0,W,18);
 c.fillStyle='#57227387';c.fillRect(0,17,W,3);
 for(let i=0;i<5;i++)for(let j=0;j<17;j++){ball(c,-8+j*30+rnd()*11,H-112+i*26+rnd()*24,14+rnd()*10,Math.floor(rnd()*5))}
 rim=[];for(let i=0;i<21;i++)rim.push([i*23+rnd()*5,H+3+rnd()*10,13+rnd()*10,Math.floor(rnd()*5)]);
}
function cable(c,X,Y){
 c.save();c.translate(X,0);
 const metal=grad(c,-6,0,6,0,'#543369','#9c72a9','#d4a9cd','#7c4e90','#442963');
 rect(c,-5.6,6,11.2,Y-21,3,metal,'#5b336c',1.2);
 for(let i=11;i<Y-19;i+=5.5){
  path(c,'M-5.2 '+i+'l10.4 3',null,'#452858',2.4);
  path(c,'M-4.5 '+(i-1.35)+'l9 2.6',null,'#e4c5ec',.9)
 }
 rect(c,-23,-7,46,25,7,grad(c,0,0,0,18,'#ffe0eb','#ee8ab7','#aa528c'),'#633577',2);
 rect(c,-16,14,32,10,4,grad(c,0,14,0,24,'#ffdcef','#b086c3'),'#613d80',1.9);
 [-14,14].forEach(z=>oval(c,z,8,3,3,'#fff098','#9c5384',1.2));
 c.restore();
}
function arms(c,w,close){
 const reach=w*.5,outer=mix(reach+17,reach-6,close),inner=mix(reach-2,reach-31,close);
 for(let side of [-1,1]){
  c.save();c.scale(side,1);
  let a=outer;
  const d='M14 4 L'+(a-6)+' 28 Q'+(a+5)+' 34 '+a+' 48 L'+inner+' 75';
  path(c,d,null,'#63397f',15);
  path(c,d,null,grad(c,19,5,a-15,75,'#eee2ff','#bea9ed','#fffdff','#c4a9e4','#a783cd'),10.9);
  path(c,'M20 4L'+(a-5)+' 31Q'+(a+3)+' 36 '+(a-2)+' 44L'+inner+' 72',null,'#fffdfb',2.6);
  oval(c,a-2,39,9.4,9.4,'#f5d6f2','#65387d',2);
  oval(c,a-2,39,5.5,5.5,'#ff8cb6','#ae558e',1);
  oval(c,a-4,37,1.8,1.8,'#fff8ea');
  path(c,'M'+inner+' 75l-4 5',null,'#623373',11.2);
  path(c,'M'+inner+' 74l-4 5',null,'#ffc3d8',7.4);
  c.restore()
 }
}
function claw(c,X,Y,angle,close,width,held,isMagic){
 cable(c,X,Y);
 c.save();c.translate(X,Y);c.rotate(angle);
 if(held){
  c.save();c.translate(0,held.off);c.rotate(held.angle);
  toy(c,held.id,0,0,held.size);c.restore()
 }
 arms(c,width,close);
 const m=grad(c,-15,0,15,0,'#af8cca','#fff7fd','#f5d5ff','#825899','#d4b8e9');
 rect(c,-15,-25,30,23,6,m,'#5f3376',2);
 rect(c,-12,-31,24,10,3,m,'#613778',2);
 const dome='M-34 8 Q-34 -18 -10 -19 L10 -19 Q34 -18 34 8 Q34 17 24 18 H-24 Q-34 17 -34 8Z';
 path(c,dome,grad(c,0,-19,0,18,'#fff0e2','#ffa2c8','#fc659c','#dd4081'),'#67346d',2.6);
 rect(c,-35,5,70,12,5,grad(c,0,5,0,17,'#fff6eb','#ffdfdd','#ff91be'),'#853563',2);
 path(c,'M-25 -3Q-23 -12 -10 -13',null,'#fff7f1',3.3);
 for(let side of [-1,1])oval(c,side*27,11,2,2,'#c45990');
 const glow=hiddenReady()||isMagic;
 if(glow){soft(c,0,1,47,'#fffdea');spark(c,23,-22,9+sin(clock*.005)*4,'#fffaac');spark(c,-23,22,5-sin(clock*.005)*3,'white')}
 heart(c,0,1,glow?19+sin(clock*.005):16,glow);
 if(magicProgress){
  c.beginPath();c.arc(0,0,27,-pi/2,turn*magicProgress-pi/2);c.strokeStyle='#fff9ac';c.lineWidth=4.5;c.lineCap='round';c.stroke()
 }
 c.restore()
}
const sheet=$('sheet');
let back=null,posterUrl='';
function clearPicture(){
 if(!posterUrl)return;
 const previous=posterUrl;
 posterUrl='';
 setTimeout(()=>URL.revokeObjectURL(previous),30000);
}
function present(content,prev=null){
  release();clearPicture();back=prev;sheet.innerHTML=content;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
  $('close').setAttribute('aria-label',prev?'返回':'关闭');
  $('close').focus({preventScroll:true})
  $("close").innerHTML=sym(prev?"chev":"x");
}
function iconToy(node,i,shadow=false){
 if(!node)return;
 const drawOne=()=>{
   const c=node.getContext('2d'),w=node.width;c.clearRect(0,0,w,w);
   toy(c,i,w/2,w/2,w*.949,0,shadow)
 };
 let img=i===9?hug:i>=10?felt:art;
 if(img.naturalWidth)drawOne();else img.addEventListener('load',drawOne,{once:true})
}
function party(){
 const el=$('confetti');el.replaceChildren();
 if(reduced)return;
 for(let i=0;i<36;i++){
   const b=document.createElement('i');b.innerHTML=sym(['star','heart','spark'][i%3]);
   b.style.color=['#ffe669','#fd79b0','#ffffff','#91edff','#d6a7ff'][i%5];
   b.style.left=(i*19%101)+'%';
   b.style.animationDelay=(Math.random()*.46)+'s';b.style.fontSize=8+Math.random()*12+'px';el.appendChild(b)
 }
 setTimeout(()=>el.replaceChildren(),2400)
}

// Local player profile and cabinet inventory
const felt=new Image(), song=$('music'), KEY='laien-crane-v2';
const flock=[[4,0,405,414],[427,0,394,414],[830,0,424,414],[6,414,410,416],[424,415,405,416],[829,415,425,416],[6,833,410,416],[420,833,410,416],[835,836,419,418]];
const ranges=[[0,1,2,3,4,5,6,7,8],[10,11,12,13,14,15,16]];
const ranks=['R','N','R','N','SR','R','SSR','SR','UR','隐藏','N','R','R','SR','SR','SSR','UR','隐藏'];
const bands={N:'#4c958d',R:'#4579b8',SR:'#9962c3',SSR:'#c07617',UR:'#c5376c',隐藏:'#884581'};
const badge=i=>'<b class="grade" style="--badge:'+bands[ranks[i]]+'">'+ranks[i]+'</b>';
const series=['经典系列','绒绒系列'],secretId=b=>b?17:9,needed=b=>b?5:3;
const inv=b=>ranges[b].concat(secretId(b)), amount=b=>inv(b).filter(i=>album[i]).length;
let profile={},canSave=true;
try{profile=JSON.parse(localStorage.getItem(KEY))||JSON.parse(localStorage.getItem(storageKey))||{}}catch{canSave=false}
const album=cards.map((_,i)=>clamp(parseInt(profile.album?.[i])||0,0,99999));
let mode=profile.mode===0?0:1,coins=Number.isInteger(profile.coins)?clamp(profile.coins,0,99999):10,
claimed=String(profile.day||''),best=Number(profile.best)||0,streak=0,bookMode=mode;
let prefs={music:!!profile.musicOn,fx:true,rumble:true,still:reduced,assist:true};
for(const k of Object.keys(prefs))if(typeof profile.prefs?.[k]==='boolean')prefs[k]=profile.prefs[k];
reduced=prefs.still;
let lineup=mode?[12,11,15,14,13,10,16]:[3,4,1,5,2,0,7], race=null, ready=false;
const total=()=>album.filter(Boolean).length;
const today=()=>new Date().toDateString();
const hiddenReady=()=>!race&&!album[secretId(mode)]&&amount(mode)>=needed(mode);
function save(){
 try{localStorage.setItem(KEY,JSON.stringify({mode,album,prefs,day:claimed,coins,best}));canSave=true}catch{canSave=false}
}
function ui(){
 document.body.dataset.mode=mode;
 document.body.classList.toggle('playing',!!race);
 document.body.classList.toggle('still',reduced);
 $('count').textContent=total()+'/18';
 $('book').setAttribute('aria-label','玩偶图鉴，已收集 '+total()+' 款，共 18 款');
 $('coins').textContent=coins;
 $('wallet').setAttribute('aria-label','星币 '+coins+(claimed===today()?'，查看奖励':'，领取今日奖励'));
 $('sound').setAttribute('aria-pressed',prefs.music||prefs.fx);
 for(let b=0;b<2;b++)$('b'+b).setAttribute('aria-pressed',mode===b);
 $('racebar').hidden=$('pause').hidden=!race;
 $('mix').hidden=!!race;
 $('help').setAttribute('aria-label',race?'暂停挑战':'玩法说明');
 $('price').innerHTML=race?'免费':'<i class="coin"></i>× 1';
 $('grab').setAttribute('aria-label',race?'挑战抓取':'抓取，消耗一枚星币');
 $('combo').hidden=!!race||streak<2;
 $('combo').textContent=streak+' 连抓';
 lock();
}
function lock(){
 for(const id of ['b0','b1','race','wallet','mix','book'])$(id).disabled=!!action||!ready||!!race;
 for(const id of ['help','sound'])$(id).disabled=!!action||!ready;
 $('grab').disabled=!!action||!ready;
}
function toy(c,id,X,Y,s,angle=0,shadow=true){
 const source=id===9?hug:id>=10?felt:art;
 if(!source.naturalWidth)return;
 c.save();c.translate(X,Y);c.rotate(angle);
 if(shadow){c.shadowColor='#48205a79';c.shadowBlur=5*dp;c.shadowOffsetY=3*dp}
 let box=id===9?[0,0,hug.width,hug.height]:id>=10?flock[id-10]:sprites[id];
 const w=s*min(1,box[2]/box[3]),h=s*min(1,box[3]/box[2]);
 c.drawImage(source,...box,-w/2,-h/2,w,h);c.restore()
}
function cue(msg='',hot=false){
 if(!msg){
  if(race)msg='抓到指定款 · '+race.hits+' / 6';
  else if(hiddenReady()){msg=sym('heart')+'长按爪心，接住隐藏款';hot=true}
  else msg=sym('hand')+(prefs.assist?'点选玩偶，按「抓！」':'左右滑动，金色时下爪')
 }
 if($('cue').innerHTML!==msg)$('cue').innerHTML=msg;
 $('cue').classList.toggle('hint',hot)
}
let audio;
song.volume=.32;
function wake(){
 if(prefs.music&&song.paused&&!document.hidden)song.play().catch(()=>{});
 if(!prefs.fx)return;
 try{audio??=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{})}catch{}
}
function sound(f,end,len=.09,gain=.05,wave='sine',delay=0){
 if(!audio||!prefs.fx||document.hidden)return;
 const t=audio.currentTime+delay,v=audio.createGain(),o=audio.createOscillator();
 o.type=wave;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+len);
 v.gain.setValueAtTime(.00001,t);v.gain.exponentialRampToValueAtTime(gain,t+.008);v.gain.exponentialRampToValueAtTime(.00001,t+len);
 o.connect(v);v.connect(audio.destination);o.start(t);o.stop(t+len+.01);
}
function pulse(length=10){if(prefs.rumble&&navigator.vibrate)try{navigator.vibrate(length)}catch{}}
function sparkleSound(){sound(1200,1930,.28,.07);sound(1880,3020,.25,.027,'sine',.08)}
document.addEventListener('pointerdown',wake,{passive:true,capture:true});
document.addEventListener('pointerdown',e=>{if(e.target.closest('button:not(:disabled)')&&!e.target.closest('#grab,#magic'))sound(470,690,.07,.03)});
const W=450;let H=430,dp=1,slots=[],action=null,x=225,goal=225,clock=0,last=0,stickAngle=0,tilt=0,swing=0,drag=0,down=null,key=0,magicProgress=0,selected=-1,shake=0,showAim=false;
const resting=()=>clamp((H-295)*.74,54,68);
const safeX=u=>clamp(u,47,403);
const near=u=>slots.reduce((k,s,j)=>Math.abs(s.x-u)<Math.abs(slots[k].x-u)?j:k,0);
const tolerance=()=>race?15:21;
const aligned=u=>Math.abs(slots[near(u)].x-u)<=tolerance();
function resize(){
 const w=stage.clientWidth,h=stage.clientHeight,wide=w>710&&w>h*.76+464,land=h<=550&&w>h,
 head=wide||land?7:69,nav=document.querySelector('nav'),room=h-head-nav.offsetHeight-parseFloat(getComputedStyle(stage).gap)-11;
 const width=min(w*.964,room/(land?1.42:1.405),780);
 const height=min(width*1.82,room);
 const strip=clamp(width*.086,land?21:29,52);
 stage.style.paddingTop=head+'px';arcade.style.width=width+'px';arcade.style.height=height+'px';arcade.style.setProperty('--strip',strip+'px');
 const box=glass.getBoundingClientRect();if(!box.width)return;
 H=box.height/box.width*W;dp=clamp(devicePixelRatio*box.width/W,1.25,3);
 field.width=backdrop.width=Math.round(W*dp);field.height=backdrop.height=Math.round(H*dp);
 pen.setTransform(dp,0,0,dp,0,0);
 const gap=clamp((H-375)*.16,0,24);
 slots=[57,168,282,393,109,225,341].map((pos,i)=>{
   const y=H-(i>=4?70:155+gap)-(i===1||i===2?7:0)-(i===5?6:0);
   return {x:pos,y,hx:pos,hy:y,a:[-.11,.08,-.08,.11,-.11,0,.12][i],size:i>=4?139:121,vx:0,vy:0,spin:0,rot:0};
 });
 background();if(ready)render(0)
}
function available(){return ready&&!action&&!dialog.open}
// Toy rows are separated in depth. Projected radii let the two layers overlap.
function physics(dt,skip){
 for(let j=0;j<slots.length;j++){
  if(j===skip)continue;
  let s=slots[j];
  s.vx+=((s.hx-s.x)*88-s.vx*10)*dt;
  s.vy+=((s.hy-s.y)*93-s.vy*9)*dt;
  s.spin+=(-s.rot*76-s.spin*8)*dt;
  s.rot+=s.spin*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;
  if(s.y>s.hy+6){s.y=s.hy+6;s.vy=-Math.abs(s.vy)*.54}
  if(s.x<44||s.x>406){s.x=clamp(s.x,44,406);s.vx*=-.64}
 }
 for(let j=0;j<7;j++)for(let k=j+1;k<7;k++){
   if(j===skip||k===skip)continue;
   const a=slots[j],b=slots[k],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1;
   const dist=j<4&&k>=4?95:j>=4?114:110;
   if(d>=dist)continue;
   let nx=dx/d,ny=dy/d,correction=(dist-d)*.5;
   a.x-=nx*correction;a.y-=ny*correction;b.x+=nx*correction;b.y+=ny*correction;
   let momentum=min(0,(b.vx-a.vx)*nx+(b.vy-a.vy)*ny)*.79;
   a.vx+=nx*momentum;a.vy+=ny*momentum;b.vx-=nx*momentum;b.vy-=ny*momentum;
   a.spin+=momentum*.006;b.spin-=momentum*.006
 }
}
function knock(j,power){
 if(reduced)return;
 const s=slots[j];
 for(const v of slots){
   let dx=v.x-s.x,dy=v.y-s.y,d=Math.hypot(dx,dy);
   if(d>183)continue;
   const weight=power*max(0,1-d/235);
   v.vy+=weight*(v===s?1.45:dy/(d||1)-.43);
   v.vx+=weight*dx/(d||1);v.spin+=(dx>0?1:-1)*weight*.021
 }
 shake=power/80
}
function aim(X,assist=false){
 const j=near(X);goal=assist?slots[j].hx:safeX(X);showAim=true;
 if(race){
  const match=race.target===lineup[j];
  cue(aligned(goal)?(match?'对准了，按「抓！」':'这只是'+cards[lineup[j]][0]):'瞄准'+cards[race.target][0],match&&aligned(goal));
 }else if(!hiddenReady())cue(aligned(goal)?badge(lineup[j])+' '+cards[lineup[j]][0]+' · 按「抓！」':'再挪一点，等箭头变金色',aligned(goal))
}
function guide(c,X,Y,idx){
 const s=slots[idx],ok=aligned(X),dy=s.y-s.size*.47;
 const color=ok?'#fff4a2':'#ffd8eb';
 c.save();
 c.lineWidth=2.6;c.strokeStyle=color;c.lineCap='round';c.setLineDash([4,7]);c.lineDashOffset=reduced?0:-clock/64;
 c.beginPath();c.moveTo(X,Y+29);c.lineTo(X,dy-17);c.stroke();c.setLineDash([]);
 c.translate(X,dy-10+(reduced?0:sin(clock*.006)*2));
 c.shadowColor='#b24865';c.shadowBlur=3;c.shadowOffsetY=2;
 path(c,'M-10 -6Q-13 -10 -8 -10H8Q13 -10 10 -6L2 4Q0 6 -2 4Z',ok?'#ffbf24':'#f78ebe','white',2.4);
 c.restore()
}
function mixLine(b){
 let a=shuffled(ranges[b]).sort((i,j)=>(!!album[i])-(!!album[j]));
 if(b===mode&&lineup.length&&b===0){
   a=shuffled([...a.filter(i=>!lineup.includes(i)),...a.filter(i=>lineup.includes(i)).slice(0,5)])
 }
 return shuffled(a.slice(0,7))
}
function play(a){
 release();action={...a,start:clock,x:goal,from:x};lock();showAim=false;
}
function change(b){
 if(!available()||race)return;
 let next=mixLine(b);if(next.every((id,j)=>id===lineup[j]))next.push(next.shift());
 play({type:'mix',next,b});$('mix').classList.add('turning');
 cue(b===mode?'小龙娘们换座位啦':'切换到'+series[b]);sound(330,970,.32,.045);pulse()
}
function secret(){
 if(!available()||!hiddenReady())return;
 play({type:'secret',id:secretId(mode)});cue(mode?'你的专属来信到了':'轮到小龙娘抓你了',true);pulse(32);sparkleSound()
}
function grab(){
 if(!available())return;
 wake();if(!race){if(coins<=0){wallet();return}coins--;save();$('coins').textContent=coins}
 const j=near(goal);
 play({type:'grab',idx:j,id:lineup[j],drift:tilt});
 sound(240,85,.13,.13,'triangle');pulse(18);cue('爪子出发啦…')
}
function actionFrame(c,A){
 const t=(clock-A.start)*(reduced?1.6:1)*(race?1.28:1);
 const tween=(start,d)=>curve(clamp((t-start)/d,0,1));
 let X=x,Y=resting(),closed=0,size=111,ang=tilt,held=null,free=null,out=-1,flip=1,burst=0;
 if(A.type==='mix'){
   X=mix(A.from,225,tween(0,440));flip=reduced?1:clamp(Math.abs(t-235)/228,.01,1);
   if(t>=235&&!A.done){
    A.done=true;mode=A.b;lineup=A.next;ui();save();
    for(let s of slots)if(!reduced){s.y=s.hy-30-Math.random()*20;s.vy=65;s.spin=Math.random()*4-2}
   }
   if(t>=540)return null
 }else if(A.type==='secret'){
   X=mix(A.from,225,tween(0,430));Y=mix(Y,H*.45,tween(70,650));closed=tween(570,220);size=111-36*closed;ang=0;
   burst=tween(0,650);if(t>1070)return null
 }else{
   const s=slots[A.idx],reach=s.hy-s.size*.43;
   const lower=tween(110,485),pinch=tween(595,216),lift=tween(820,526),move=tween(1346,410);
   X=mix(A.from,A.x,tween(0,175));size=mix(111,s.size,lower);
   Y=mix(mix(resting(),reach,lower),resting(),lift);
   ang=A.drift*(1-lower)+(s.hx-225)*.00082*sin(move*turn);
   if(t>=600&&!A.contact){
    A.contact=true;
    // Both arms must wrap the plush. The smaller the overlap, the earlier a miss slips.
    A.error=A.x-s.x;A.good=Math.abs(A.error)<=tolerance();A.quality=clamp(1-Math.abs(A.error)/(s.size*.28),0,1);
    knock(A.idx,88);sound(220,86,.13,.14,'triangle');pulse(13);cue('夹紧啦，稳住…')
   }
   X=mix(X,s.hx,(A.good?1:.22)*pinch);
   closed=pinch*(1-tween(A.good?1705:1070,160));
   if(t>817){
    out=A.idx;
    if(A.good){
      X=mix(X,225,move);
      held={id:A.id,size:s.size,off:s.size*.43,angle:s.a*(1-lift)+.13*sin(lift*turn)*(1-A.quality)};
      if(t>1710){
       const catchTime=clamp((t-1710)/258,0,1);
       free={id:A.id,x:X,y:Y+held.off+catchTime*catchTime*(H-Y),size:s.size*(1-.42*catchTime),a:.14*catchTime};
       held=null
      }
    }else{
      const dt=max(0,(t-820)/1000),v=138+340*A.quality;
      const rise=v*dt-830*dt*dt;
      free={id:A.id,x:s.hx+A.error*.25*sin(pi*clamp(dt/.4,0,1)),y:s.hy-max(0,rise),size:s.size,a:s.a+Math.sign(A.error)*.3*sin(clamp(dt/.45,0,1)*pi)};
      if(rise<0&&!A.bounced){A.bounced=true;knock(A.idx,138);sound(370,105,.22,.08,'triangle')}
    }
   }
   if(t>=(A.good?1970:1405))return null
 }
 return {X,Y,ang,closed,size,held,free,out,flip,burst}
}
function render(dt){
 const c=pen,ph=reduced?0:clock*.002,rest=resting();
 if(!action){
   if(down?.kind==='heart'){
    magicProgress=clamp((clock-down.start)/950,0,1);if(magicProgress>=1){secret();return}
   }
   if(key||drag)aim(safeX(goal+(key||drag)*dt*.26));
   const old=x;x=mix(x,goal,1-Math.exp(-dt/48));if(Math.abs(goal-x)<.06)x=goal;
   const aimTilt=clamp((old-x)/max(1,dt)*.32,-.17,.17);
   let target=(key||drag||clamp((goal-x)/42,-1,1))*27;
   stickAngle=mix(stickAngle,target,1-Math.exp(-dt/48));knob.style.transform='rotate('+stickAngle.toFixed(2)+'deg)';
   for(let ms=dt;ms>0;ms-=8){
     const z=min(8,ms)/1000;swing+=((aimTilt-tilt)*175-swing*14)*z;tilt+=swing*z
   }
   if(reduced)tilt=0;
 }
 const f=action?actionFrame(c,action):{X:x,Y:rest+sin(ph)*1.4,ang:tilt,closed:0,size:111,out:-1,flip:1};
 if(!f){finish(action);return}
 for(let ms=dt;ms>0;ms-=8)physics(min(8,ms)/1000,f.out);
 let {X,Y,ang,closed,size,held,free,out,flip,burst}=f;
 c.clearRect(0,0,W,H);c.drawImage(backdrop,0,0,W,H);
 for(let s of glints){c.globalAlpha=.72+sin(ph+s.ph)*.25;spark(c,s.x,s.y,s.r,'#fff8fa')}c.globalAlpha=1;
 const idx=near(X),focus=!action&&aligned(X)?idx:-1;
 if(selected!==focus){
   if(selected===-1&&focus>=0&&showAim){sound(790,840,.045,.025);pulse(6)}
   selected=focus;
    }
 const v=Math.round((X-47)/356*100);
 if(!action&&(field.getAttribute('aria-valuenow')!==String(v)||!field.getAttribute('aria-valuetext')?.startsWith(cards[lineup[idx]][0]))){
   for(let el of [field,level]){el.setAttribute('aria-valuenow',v);el.setAttribute('aria-valuetext',cards[lineup[idx]][0]+'，'+v+'%')}
 }
 for(let j=0;j<7;j++){
  if(j===out)continue;
  const s=slots[j],hot=j===focus;
  if(hot){soft(c,s.x,s.y-10,s.size*.74,'#ffed80ef');spark(c,s.x-43,s.y-36,7+sin(ph*2)*2,'#fff9a9');spark(c,s.x+42,s.y-40,8-sin(ph*2)*2,'#fff8a8')}
  toy(c,lineup[j],s.x,s.y-(hot?5:0),s.size*flip*(hot?1.035:1),s.a+s.rot+(1-flip)*.37,false)
 }
 shake*=Math.exp(-dt/250);
 for(const [a,b,r,k] of rim)ball(c,a,b-shake*(5+sin(a+clock*.024)*5),r,k);
 if(free)toy(c,free.id,free.x,free.y,free.size,free.a);
 if(!action)guide(c,X,Y,idx);
 if(burst){
  c.fillStyle='rgba(77,21,101,'+burst*.38+')';c.fillRect(0,0,W,H);
  soft(c,X,Y+40,burst*219,'#ffe2c8');
  for(let j=0;j<12;j++){let angle=j*turn/12+burst/2,r=burst*(87+sin(j*2.8)*20);heart(c,X+cos(angle)*r,Y+52+sin(angle)*r,6+4*sin(j),true)}
 }
 claw(c,X,Y,ang,closed,size,held,burst);
 const magic=$('magic'),hot=hiddenReady()&&!action;
 magic.classList.toggle('active',hot);magic.tabIndex=hot?0:-1;
 if(hot){magic.style.left=100*X/W+'%';magic.style.top=100*Y/H+'%'}
}
function tick(now){
 const dt=last?now-last:16;
 const moving=action||down||key||race||shake>.01||Math.abs(x-goal)>.1||Math.abs(tilt)>.002||Math.abs(stickAngle)>.05;
 if(ready&&!document.hidden&&!dialog.open&&dt>=(moving?6:35)){
  last=now;clock+=min(dt,80);
  if(race){race.left=max(0,race.left-dt);raceUI();if(!race.left&&!action)endRace()}
  if(!dialog.open)render(min(dt,70))
 }
 requestAnimationFrame(tick)
}

function finish(a){
 action=null;
 x=goal=a.type==='grab'&&!a.good?a.x:225;tilt=swing=stickAngle=0;knob.style.transform='';lock();
 if(a.type==='mix'){$('mix').classList.remove('turning');cue();render(0);return}
 if(race){
  const hit=a.good&&race.target===a.id;
  if(hit){race.hits++;sparkleSound();pulse(15)}
  if(!race.left||race.hits>=6){endRace();return}
  if(hit)order();
  cue((hit?'抓对啦！':a.good?'抓错啦，再试试':'滑掉了，再靠近一点')+' · '+race.hits+'/6',hit);render(0);return
 }
 if(a.type==='grab'&&!a.good){
  streak=0;ui();cue(a.error>0?'滑掉啦，向左挪一点':'滑掉啦，向右挪一点');render(0);return
 }
 const i=a.id;let bonus=0;
 if(a.type==='grab'){
  const spare=shuffled(ranges[mode].filter(k=>!lineup.includes(k))).sort((u,v)=>!!album[u]-!!album[v]);
  const j=a.idx;
  if(spare.length)lineup[j]=spare[0];
  else{const k=(j+1+Math.floor(Math.random()*6))%7;[lineup[k],lineup[j]]=[lineup[j],lineup[k]]}
  const s=slots[j];if(!reduced){s.y=s.hy-54;s.vy=150;s.spin=1.7}
  streak++;bonus=(album[i]?1:0)+(streak%3===0?2:0);coins+=bonus
 }
 album[i]++;save();ui();cue();render(0);sparkleSound();pulse([20,50,18]);showCard(i,true,false,bonus)
}
const fieldX=e=>safeX((e.clientX-field.getBoundingClientRect().left)*W/field.getBoundingClientRect().width);
function update(e){
 if(!down||e.pointerId!==down.pid)return;
 if(down.kind==='field'){
  let X=fieldX(e);
  if(Math.abs(e.clientX-down.client)>6)down.moved=true;
  if(down.tap!==undefined&&!down.moved)return;
  aim(X,!down.moved&&!race&&prefs.assist)
 }else if(down.kind==='stick'){
  const b=level.getBoundingClientRect(),dx=(e.clientX-b.left)/b.width-.5;
  drag=Math.abs(dx)<.055?0:clamp(dx*2.85,-1,1);
  if(Math.abs(e.clientX-down.client)>7)down.moved=true
 }
}
function start(e,kind){
 if(!available()||down||e.button!==0||!e.isPrimary)return;
 e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);
 if(kind!=='heart')e.currentTarget.focus({preventScroll:true});
 down={kind,pid:e.pointerId,start:clock,client:e.clientX,origin:goal};
 if(kind==='heart'){goal=x;cue('按住别松手…',true);return}
 if(kind==='field'&&prefs.assist&&!race){
   const box=field.getBoundingClientRect(),X=fieldX(e),Y=(e.clientY-box.top)*H/box.height;
   const j=slots.reduce((k,s,n)=>Math.hypot(s.x-X,s.y-Y)<Math.hypot(slots[k].x-X,slots[k].y-Y)?n:k,0);
   if(Y>slots[1].hy-59){aim(slots[j].hx);down.tap=j;return}
 }
 update(e)
}
function release(e){
 if(e&&(!down||e.pointerId!==down.pid))return;
 if(down?.kind==='heart'&&!action)cue();
 if(e?.type==='pointerup'){
   if(down.kind==='stick'&&!down.moved&&clock-down.start<165&&drag)aim(safeX(down.origin+Math.sign(drag)*8));
   if(down.kind==='field'&&down.tap!==undefined&&!down.moved)aim(slots[down.tap].hx);
   if(down.kind==='field'&&prefs.assist&&!race&&Math.abs(goal-slots[near(goal)].hx)<10)aim(goal,true)
 }
 down=null;key=drag=magicProgress=0;
}
for(const [el,kind] of [[field,'field'],[level,'stick'],[$('magic'),'heart']]){
 el.addEventListener('pointerdown',e=>start(e,kind));el.addEventListener('pointermove',update);
 for(const ev of ['pointerup','lostpointercapture','pointercancel'])el.addEventListener(ev,release);
 el.addEventListener('contextmenu',e=>e.preventDefault())
}
window.addEventListener('blur',()=>release());
window.addEventListener('keydown',e=>{
 if(dialog.open||e.altKey||e.metaKey||e.ctrlKey)return;
 if(e.code==='Escape'&&race){e.preventDefault();pauseRace();return}
 if(!available())return;
 if(['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code)){
  e.preventDefault();if(e.repeat)return;key=['ArrowLeft','KeyA'].includes(e.code)?-1:1;
  aim(safeX(goal+key*5));wake();field.focus({preventScroll:true})
 }else if(e.code==='Space'&&e.target.tagName!=='BUTTON'||e.code==='Enter'&&e.target.tagName!=='BUTTON'){
  e.preventDefault();if(!e.repeat)grab()
 }
});
window.addEventListener('keyup',e=>{if(['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code))key=0});
document.addEventListener('visibilitychange',()=>{last=0;release();if(document.hidden){song.pause();if(race&&!dialog.open)pauseRace()}else if(prefs.music)wake()});
$('grab').onclick=grab;$('magic').onclick=e=>{if(!e.detail)secret()};$('mix').onclick=()=>change(mode);
for(let b=0;b<2;b++)$('b'+b).onclick=()=>{if(mode!==b)change(b);else say('正在玩'+series[b])};
function dismiss(){
 clearPicture();dialog.close();back=null;last=0;cue()
}
function goBack(){if(back)back();else dismiss()}
$('close').onclick=goBack;
dialog.addEventListener('cancel',e=>{e.preventDefault();goBack()});
dialog.addEventListener('click',e=>{if(e.target===dialog){
 const r=dialog.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss()
}});
function wallet(){
 const fresh=claimed!==today(),bail=!coins&&!fresh;
 present('<div class="wallet"><h2 id="title">星币口袋</h2><canvas class="sticker" width="368" height="368"></canvas><div class="badgeCount">拥有 '+coins+' 枚星币</div><p>每抓一次花 1 枚，重复款返还 1 枚。<br>每连抓 3 次，额外送 2 枚。</p><button id="daily" class="mainbtn">'+(fresh?'领取今日星币 +12':bail?'免费补给 +5':'今日已领 · 继续玩')+'</button><p class="footnote">每天本地零点更新，星币用完可以免费补领。<br>连抓记录仅保留到本次游戏结束。</p></div>');
 iconToy(sheet.querySelector('canvas'),18);
 $('daily').onclick=()=>{
  if(fresh||bail){const award=fresh?12:5;if(fresh)claimed=today();coins+=award;save();ui();sparkleSound()}
  dismiss();if(fresh||bail)say('星币到账 +'+(fresh?12:5))
 }
}
$('wallet').onclick=wallet;
function settings(){
 const opts={music:'背景音乐',fx:'抓取音效',rumble:'触感反馈',assist:'点选辅助瞄准',still:'减少动态效果'};
 present('<div><h2 id="title">声音与手感</h2><div class="options">'+Object.entries(opts).map(([k,t])=>'<button data-opt="'+k+'" aria-pressed="'+prefs[k]+'">'+t+'<i></i></button>').join('')+'</div><p class="footnote">振动需设备支持。挑战模式始终使用手动瞄准。</p><button id="ok" class="mainbtn">完成</button></div>');
 for(const el of sheet.querySelectorAll('[data-opt]'))el.onclick=()=>{
  const k=el.dataset.opt;prefs[k]=!prefs[k];el.setAttribute('aria-pressed',prefs[k]);
  reduced=prefs.still;
  if(!prefs.music)song.pause();wake();if(k==='rumble')pulse(24);if(k==='fx')sound(500,830,.1);
  ui();save()
 };
 $('ok').onclick=dismiss
}
$('sound').onclick=settings;
function help(tab=0){
 const pages=[
 '<p><b>瞄准</b>点一下想要的玩偶，爪子会移到它上方。也能在玻璃上左右滑动。</p><p><b>微调</b>轻点摇杆两侧移动一小步，按住越靠外，移动越快。</p><p><b>下爪</b>箭头变金色就按「抓！」。抓偏了，看提示往左或往右调整。</p><p class="keys">电脑可用 ← → 或 A / D 移动，空格下爪。</p>',
 '<p><b>换机台</b>下方切换绒绒和经典系列。「换一批」免费调整位置，经典机还会补上没入场的款式。</p><p><b>图鉴</b>点未收集的玩偶可找它，点已收集的可存壁纸。集齐一个系列能保存全家福。</p><p><b>彩蛋</b>经典集齐 3 款、绒绒集齐 5 款后，回到对应机台，按住发光的爪心 1 秒。</p>',
 '<p><b>补给</b>点左上角星币，每天免费领 12 枚。用完还能补 5 枚。每次下爪扣 1 枚，抓到重复款退 1 枚。</p><p><b>挑战</b>45 秒内按顺序抓对 6 次，通关得 5 枚星币。挑战免费，玩偶不计入图鉴。</p><p><b>存档</b>进度保存在当前浏览器。可以导出存档，在其他设备的图鉴里导入。</p>'];
 present('<div class="how"><h2 id="title">怎么玩？</h2><div class="tabbar">'+['抓取','收集','奖励'].map((n,k)=>'<button data-tab="'+k+'" class="'+(k===tab?'on':'')+'">'+n+'</button>').join('')+'</div><canvas class="sticker" width="288" height="288"></canvas>'+pages[tab]+'<button class="mainbtn" id="ok">知道了</button></div>');
 iconToy(sheet.querySelector('canvas'),[11,1,18][tab]);$('ok').onclick=dismiss;
 for(const b of sheet.querySelectorAll('[data-tab]'))b.onclick=()=>help(+b.dataset.tab)
}
$('help').onclick=()=>race?pauseRace():help();
function showCard(i,won=false,fromBook=false,bonus=0){
 const [name,quote,color]=cards[i],first=won&&album[i]===1;
 const complete=first&&amount(mode)===inv(mode).length;
 const caption=won?(complete?'这个系列集齐啦！':i===9?'被小龙娘抓到了！':i===17?'藏不住的心意':first?'抓到新朋友啦！':'又见面啦！'):'已抓到 '+album[i]+' 次';
 present('<div class="prize" style="--tone:'+color+'"><div class="eyebrow">'+sym('star')+caption+sym('star')+'</div>'+
 '<div class="prize-image"><canvas aria-hidden="true" id="wonToy" width="570" height="570"></canvas>'+sym('spark')+sym('star')+sym('spark')+'</div>'+
 '<h2 id="title">'+badge(i)+name+'</h2><p class="quote">'+quote+'</p>'+
 (bonus?'<p class="tagline">星币 +'+bonus+' · '+(first?'连抓奖励':bonus>1?'重复返币与连抓奖励':'重复款返币')+'</p>':'')+
 '<div class="row"><button id="makePicture" class="soft">'+sym('photo')+'存壁纸</button><button id="again" class="mainbtn">'+(fromBook?'回图鉴':complete?'看全家福':'再抓一只')+'</button></div>'+
 (fromBook?'':'<button id="openAll" class="textbtn">'+sym('album')+'我的图鉴 · '+total()+'/18</button>')+'</div>',fromBook?showBook:null);
 iconToy($('wonToy'),i,true);
 $('again').onclick=fromBook?showBook:complete?()=>poster(total()===18?-3:-1-mode,showBook):dismiss;
 if(!fromBook)$('openAll').onclick=()=>{bookMode=mode;showBook()};
 $('makePicture').onclick=()=>poster(i,()=>showCard(i,false,fromBook));
 if(won){dialog.appendChild($('confetti'));party()}
}
function showBook(){
 const b=bookMode,secret=secretId(b),n=amount(b),num=inv(b).length;
 const one=i=>'<button class="tile '+(!album[i]?'unseen':'')+'" style="--tone:'+cards[i][2]+'" data-id="'+i+'"><canvas width="228" height="228"></canvas>'+badge(i)+'<span>'+cards[i][0]+'</span>'+(album[i]?'<em>×'+album[i]+'</em>':'')+'</button>';
 const unlock=album[secret];
 const hint=unlock?'查看隐藏款':n<needed(b)?'再抓 '+(needed(b)-n)+' 款不同玩偶解锁线索':'回到'+series[b]+'，长按爪心 1 秒';
 const hiddenTile='<button class="secret" data-id="'+secret+'"><canvas width="152" height="152"></canvas><span><b>'+(unlock?cards[secret][0]:'神秘隐藏款')+'</b>'+hint+'</span>'+sym('heart')+'</button>';
 present('<div class="bookpage"><h2 id="title">玩偶图鉴 <small>'+total()+'/18</small></h2>'+
 '<div class="tabbar">'+[1,0].map(k=>'<button data-bank="'+k+'" class="'+(b===k?'on':'')+'">'+series[k]+' '+amount(k)+'/'+inv(k).length+'</button>').join('')+'</div>'+
 '<p class="tagline">点未收集的玩偶去瞄准，点已有的存壁纸</p>'+
 '<div class="tiles">'+ranges[b].map(one).join('')+(b?hiddenTile:'')+'</div>'+(b?'':hiddenTile)+
 '<button class="mainbtn" id="leave">'+(n===num?'保存系列全家福':b===mode?'继续抓':'切换到'+series[b])+'</button>'+
 (total()===18?'<button class="textbtn" id="family">保存 18 款大合照</button>':'')+
 '<p class="footnote">'+(canSave?'进度保存在当前浏览器':'暂时无法本地保存，请导出存档')+'</p><button class="textbtn" id="backup">管理存档</button></div>');
 for(const el of sheet.querySelectorAll('[data-bank]'))el.onclick=()=>{bookMode=+el.dataset.bank;showBook()};
 for(const el of sheet.querySelectorAll('[data-id]')){
  let i=+el.dataset.id;iconToy(el.querySelector('canvas'),i===secret&&!unlock?18:i);
  el.onclick=()=>{
    if(album[i])return showCard(i,false,true);
    if(i===secret){dismiss();if(b!==mode)change(b);say(hint);return}
    let pos=lineup.indexOf(i);
    if(pos<0){
     const next=shuffled(ranges[b].filter(j=>j!==i)).slice(0,6);next.splice(5,0,i);
     dismiss();play({type:'mix',next,b});cue('正在找'+cards[i][0]+'…');return
    }
    dismiss();aim(slots[pos].hx)
  }
 }
 $('leave').onclick=()=>{if(n===num)return poster(-1-b,showBook);dismiss();if(b!==mode)change(b)};
 if($('family'))$('family').onclick=()=>poster(-3,showBook);
 $('backup').onclick=backup
}
$('book').onclick=()=>{bookMode=mode;showBook()};
function backup(){
 present('<div class="how"><h2 id="title">管理存档</h2><p>换手机或切换在线版和离线版时，请先保存存档文件。导入时两边同款取较大的数量，星币与挑战纪录也取较高值。</p><button class="mainbtn" id="export">导出存档</button><br><br><button class="soft" id="import">导入存档</button><input id="pick" type="file" accept=".json,application/json" hidden><p class="footnote">导入只在本机读取，不会上传文件。</p><button id="albumBack" class="textbtn">返回图鉴</button></div>',showBook);
 $('albumBack').onclick=showBook;
 $('export').onclick=()=>{
  const a=document.createElement('a');a.download='小龙娘存档.json';a.href=URL.createObjectURL(new Blob([JSON.stringify({game:KEY,album,coins,day:claimed,best})],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 };
 $('import').onclick=()=>$('pick').click();
 $('pick').onchange=async e=>{
  const f=e.target.files[0];if(!f)return;
  try{if(f.size>16384)throw Error();
   const s=JSON.parse(await f.text());
   if(!Array.isArray(s.album)||!(s.game===KEY&&s.album.length===18||s.album.length===10)||!s.album.every(n=>Number.isSafeInteger(n)&&n>=0&&n<=99999))throw Error();
   s.album.forEach((n,i)=>album[i]=max(album[i],n));if(Number.isInteger(s.coins))coins=max(coins,min(99999,s.coins));if(s.day===today())claimed=s.day;if(Number.isFinite(s.best)&&s.best<=45)best=max(best,s.best);
   save();ui();showBook();say('已合并存档')
  }catch{say('这份存档无法读取，请检查文件')}
 }
}

// Speed round. A released claw always finishes the last attempt.
function intro(){
 present('<div class="compete"><h2 id="title">45 秒精准挑战</h2><svg class="raceIcon"><use href="#trophy"/></svg><p>看下方目标，依次抓对 6 次。<br>滑动玻璃或拨摇杆，箭头变金色就下爪。</p><p class="statline">免费挑战 · 通关奖励 5 枚星币</p><p class="tagline">'+(best?'最快纪录 '+(45-best).toFixed(1)+' 秒':'挑战中的玩偶不会计入图鉴')+'</p><button class="mainbtn" id="go">开始挑战</button></div>');
 $('go').onclick=startRace
}
function startRace(){
 dismiss();race={left:45000,hits:0,target:-1,queue:shuffled(lineup)};x=goal=225;ui();order();cue();sound(520,1150,.16,.07);last=0
}
function order(){$('hits').textContent=race.hits+' / 6';race.target=race.queue.shift();iconToy($('tiny'),race.target);$('order').textContent=cards[race.target][0];raceUI()}
function raceUI(){
 const sec=Math.ceil(race.left/1000);
 if(race.sec!==sec){
  race.sec=sec;
  $('time').textContent=sec+' 秒';
  $('time').style.color=sec<=10?'#ffcf62':'white'
 }
 $('racebar').style.setProperty('--t',(race.left/45000).toFixed(4));
}
function pauseRace(){
 if(!race)return;
 present('<div class="compete"><h2 id="title">挑战暂停</h2><p>已抓对 '+race.hits+' / 6 · 剩余 '+Math.ceil(race.left/1000)+' 秒</p><div class="row"><button id="quit" class="soft">退出挑战</button><button id="resume" class="mainbtn">继续挑战</button></div></div>');
 $('resume').onclick=dismiss;$('quit').onclick=()=>{race=null;action=null;x=goal=225;dismiss();ui();render(0)}
}
function endRace(){
 const success=race.hits>=6,t=race.left/1000,hits=race.hits;
 if(success){best=max(best,t);coins+=5;save()}
 race=null;ui();cue();render(0);
 present('<div class="compete"><h2 id="title">'+(success?'精准通关！':'时间到啦')+'</h2><svg class="raceIcon"><use href="#trophy"/></svg><div class="heroScore">'+hits+' / 6</div><p>'+(success?'用时 '+(45-t).toFixed(1)+' 秒，星币 +5':'差 '+(6-hits)+' 次，试试轻点摇杆微调')+'</p><div class="row"><button id="quit" class="soft">回机台</button><button id="go" class="mainbtn">再来一次</button></div></div>');
 $('go').onclick=startRace;$('quit').onclick=dismiss;if(success){dialog.appendChild($('confetti'));party()}
}
$('pause').onclick=pauseRace;$('race').onclick=intro;
function wallpaper(id){
 const out=document.createElement('canvas');out.width=1080;out.height=1920;
 const c=out.getContext('2d'),all=id<0;
 c.drawImage(sky,136,0,530,941,0,0,1080,1920);soft(c,540,890,600,'#fff8f3');
 c.textAlign='center';c.textBaseline='middle';
 for(let j=0;j<25;j++)spark(c,(j*193+53)%1040,(j*367+45)%1740,10+13*(1+sin(j*.76)),'#fff8f0');
 c.save();c.shadowColor='#4b266a45';c.shadowBlur=26;c.shadowOffsetY=17;
 if(all){
   const ids=id===-3?cards.map((_,j)=>j):inv(-1-id);
   const rows=id===-3?[4,5,5,4]:id===-1?[3,4,3]:[3,2,3];
   const base=id===-3?540:605;
   rows.forEach((n,k)=>{
    for(let j=0;j<n;j++){
     const s=id===-3?219:n===4?270:331;
     toy(c,ids.shift(),540+(j-(n-1)/2)*s*.949,base+k*(id===-3?206:265),s,(j-(n-1)/2)*.074,false)
    }
   });
 }else{
   oval(c,540,897,399,399,'#fff5f844','#fffce9ca',4);toy(c,id,540,900,795,0,false)
 }
 c.restore();star(c,113,all?422:551,57,-.23);star(c,all?1000:946,all?1309:1196,47,.22);
 c.save();c.shadowColor='#98437866';c.shadowOffsetY=16;c.shadowBlur=16;rect(c,82,1397,916,230,66,'#fff9f3f5','#fff',6);c.restore();
 c.fillStyle='#713967';c.font='900 62px sans-serif';
 c.fillText(all?(id===-3?'小龙娘全家福':series[-1-id]+'全家福'):cards[id][0],540,1487);
 c.fillStyle='#ac5984';c.font='bold 35px sans-serif';c.fillText(all?'laien 的玩偶收藏':cards[id][1],540,1563,820);
 heart(c,540,1398,38,true);
 return new Promise((resolve,reject)=>out.toBlob(blob=>blob?resolve(blob):reject(new Error('export')),'image/png'))
}
async function poster(id,prev){
 present('<div class="wall"><h2 id="title">'+(id<0?'小龙娘全家福':'你的专属壁纸')+'</h2><div id="print">正在冲印……</div><a class="mainbtn" id="savepic" hidden>保存图片</a><p class="footnote">也可以长按图片保存</p></div>',prev);
 const area=$('print'),btn=$('savepic');
 try{
   await Promise.all([sky,art,hug,felt].map(p=>p.decode()));
   if(!$('print')||$('print')!==area)return;
   const blob=await wallpaper(id);
   if($('print')!==area||!dialog.open)return;
   posterUrl=URL.createObjectURL(blob);
   const img=new Image();
   img.src=posterUrl;
   img.alt='laien 和'+(id<0?'小龙娘全家福':cards[id][0]);
   area.replaceChildren(img);
   btn.download='laien-'+(id<0?'小龙娘全家福':cards[id][0])+'.png';
   btn.href=posterUrl;
   btn.hidden=false;
 }catch{area.textContent='图片还没加载好。请稍后再试。'}
}
for(const t of twinkles){
 const starEl=document.createElement('i');starEl.innerHTML=sym('spark');let el=starEl.firstChild;
 el.style.cssText='left:'+t.x*100+'%;top:'+t.y*100+'%;width:'+t.r+'px;height:'+t.r+'px;animation-delay:-'+t.d+'s';$('sky').appendChild(el)
}
document.querySelector('.lights').innerHTML='<i></i>'.repeat(23);
ui();cue('正在叫醒小龙娘…');resize();
window.addEventListener('resize',resize);
art.src='classic.webp';hug.src='hug.webp';sky.src='sky.webp';felt.src='felt.webp';
Promise.all([art,hug,sky,felt].map(el=>el.decode())).then(()=>{
 ready=true;ui();cue();iconToy($('b1').querySelector('canvas'),10);iconToy($('b0').querySelector('canvas'),3);
 resize();requestAnimationFrame(tick)
}).catch(e=>{console.error(e);cue('加载失败，点此重试');$('info').style.pointerEvents='auto';$('info').onclick=()=>location.reload()})
