
const cv=document.getElementById('c'),x=cv.getContext('2d'),W=960,H=640;
let keys={},state='menu',score=0,hp=100,wave=1,t=0,shake=0,flash=0;
let player,bullets,ebullets,enemies,parts,stars,pickups,boss;
function reset(){player={x:W/2,y:H-90,cool:0,inv:0,power:1};bullets=[];ebullets=[];enemies=[];parts=[];pickups=[];boss=null;score=0;hp=100;wave=1;t=0}
stars=Array.from({length:180},()=>({x:Math.random()*W,y:Math.random()*H,s:Math.random()*2+.4,v:Math.random()*2+.5}));
reset();
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=1;if([' ','arrowup','arrowdown'].includes(e.key.toLowerCase()))e.preventDefault();
 if(e.key==='Enter'||e.key===' '){if(state!=='play'){reset();state='play'}} if(e.key.toLowerCase()==='p'&&state==='play')state='pause';else if(e.key.toLowerCase()==='p'&&state==='pause')state='play'});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=0);
let mouse={x:W/2,y:H-90,down:0};cv.addEventListener('mousemove',e=>{let r=cv.getBoundingClientRect();mouse.x=(e.clientX-r.left)*W/r.width;mouse.y=(e.clientY-r.top)*H/r.height});
cv.addEventListener('mousedown',()=>{mouse.down=1;if(state!=='play'){reset();state='play'}});addEventListener('mouseup',()=>mouse.down=0);
function boom(px,py,col,n=22){for(let i=0;i<n;i++){let a=Math.random()*6.28,s=Math.random()*4+1;parts.push({x:px,y:py,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:40+Math.random()*30,col})}}
function spawn(){let kind=Math.random();let e={x:60+Math.random()*(W-120),y:-40,t:0,type:kind<.55?0:kind<.85?1:2};
 e.hp=e.type==2?14:e.type==1?5:2;e.r=e.type==2?34:22;e.score=e.type==2?300:e.type==1?150:100;enemies.push(e)}
function spawnBoss(){boss={x:W/2,y:110,t:0,hp:220,max:220,r:70,cool:0}}
function shoot(){let p=player;let offs=p.power==1?[0]:p.power==2?[-12,12]:[-18,0,18];
 offs.forEach(o=>bullets.push({x:p.x+o,y:p.y-24,vx:o*.06,vy:-11}));p.cool=9}
function damage(n){if(player.inv>0)return;hp-=n;shake=10;flash=6;player.inv=35;boom(player.x,player.y,'#ff5533',16);if(hp<=0){hp=0;state='over';boom(player.x,player.y,'#ffcc33',70)}}
function update(){t++;stars.forEach(s=>{s.y+=s.v*(state==='play'?2.2:1);if(s.y>H){s.y=0;s.x=Math.random()*W}});
 if(state!=='play')return;
 let p=player,sp=5.2;
 if(keys.a||keys.arrowleft)p.x-=sp;if(keys.d||keys.arrowright)p.x+=sp;if(keys.w||keys.arrowup)p.y-=sp;if(keys.s||keys.arrowdown)p.y+=sp;
 if(mouse.down){p.x+=(mouse.x-p.x)*.18;p.y+=(mouse.y-p.y)*.18}
 p.x=Math.max(30,Math.min(W-30,p.x));p.y=Math.max(60,Math.min(H-35,p.y));p.cool--;p.inv--;
 if((keys[' ']||keys.z||mouse.down)&&p.cool<=0)shoot();
 if(t%Math.max(28,72-wave*5)===0&&!boss)spawn();
 if(score>=wave*1800&&!boss){if(wave%3===0)spawnBoss();else{wave++;hp=Math.min(100,hp+18)}}
 bullets.forEach(b=>{b.x+=b.vx;b.y+=b.vy});bullets=bullets.filter(b=>b.y>-20);
 ebullets.forEach(b=>{b.x+=b.vx;b.y+=b.vy;if(Math.hypot(b.x-p.x,b.y-p.y)<18){b.y=H+99;damage(9)}});ebullets=ebullets.filter(b=>b.y<H+20);
 enemies.forEach(e=>{e.t++;if(e.type==0){e.y+=2.4+wave*.12;e.x+=Math.sin(e.t*.05)*1.2}
  if(e.type==1){e.y+=1.7;e.x+=Math.sin(e.t*.03)*2.6;if(e.t%85===0){let a=Math.atan2(p.y-e.y,p.x-e.x);ebullets.push({x:e.x,y:e.y+18,vx:Math.cos(a)*3.6,vy:Math.sin(a)*3.6})}}
  if(e.type==2){e.y+=1.05;if(e.t%65===0)for(let k=-1;k<=1;k++)ebullets.push({x:e.x,y:e.y+25,vx:k*1.4,vy:3.8})}
  if(Math.hypot(e.x-p.x,e.y-p.y)<e.r+20){e.hp=0;damage(18)}});
 if(boss){let b=boss;b.t++;b.x=W/2+Math.sin(b.t*.012)*260;b.y=112+Math.sin(b.t*.03)*22;b.cool--;
  if(b.cool<=0){b.cool=b.hp<90?34:52;for(let k=-2;k<=2;k++)ebullets.push({x:b.x+k*22,y:b.y+42,vx:k*1.15,vy:4.1});
   let a=Math.atan2(p.y-b.y,p.x-b.x);ebullets.push({x:b.x,y:b.y+45,vx:Math.cos(a)*4.6,vy:Math.sin(a)*4.6})}}
 bullets.forEach(b=>{enemies.forEach(e=>{if(e.hp>0&&Math.hypot(b.x-e.x,b.y-e.y)<e.r+5){e.hp--;b.y=-99;boom(b.x,b.y,'#ffee88',4);
   if(e.hp<=0){score+=e.score;boom(e.x,e.y,e.type==2?'#ff66ff':'#ffaa22',30);shake=Math.max(shake,4);
    if(Math.random()<.22)pickups.push({x:e.x,y:e.y,kind:Math.random()<.55?'P':'H'})}}});
  if(boss&&Math.hypot(b.x-boss.x,b.y-boss.y)<boss.r){boss.hp--;b.y=-99;boom(b.x,b.y,'#ffee88',3);
   if(boss.hp<=0){score+=2500;boom(boss.x,boss.y,'#ffffff',90);boom(boss.x,boss.y,'#ff66ff',70);shake=18;boss=null;wave++;hp=Math.min(100,hp+35);player.power=Math.min(3,player.power+1)}}});
 enemies=enemies.filter(e=>e.hp>0&&e.y<H+60);
 pickups.forEach(u=>{u.y+=2.4;if(Math.hypot(u.x-p.x,u.y-p.y)<34){u.y=H+99;if(u.kind==='P')player.power=Math.min(3,player.power+1);else hp=Math.min(100,hp+28);score+=50}});
 pickups=pickups.filter(u=>u.y<H+30);
 parts.forEach(q=>{q.x+=q.vx;q.y+=q.vy;q.vy+=.04;q.l--});parts=parts.filter(q=>q.l>0);shake*=.86;flash=Math.max(0,flash-1)}
function jet(px,py,scale,col,flip){x.save();x.translate(px,py);x.scale(scale,scale*(flip?-1:1));
 let g=x.createLinearGradient(0,-34,0,34);g.addColorStop(0,'#fff');g.addColorStop(.35,col);g.addColorStop(1,'#102040');x.fillStyle=g;
 x.beginPath();x.moveTo(0,-36);x.lineTo(9,-8);x.lineTo(34,22);x.lineTo(18,24);x.lineTo(10,13);x.lineTo(7,30);x.lineTo(-7,30);x.lineTo(-10,13);x.lineTo(-18,24);x.lineTo(-34,22);x.lineTo(-9,-8);x.closePath();x.fill();
 x.strokeStyle='rgba(255,255,255,.75)';x.lineWidth=1.4;x.stroke();
 x.fillStyle='#8ee9ff';x.beginPath();x.ellipse(0,-13,5.5,13,0,0,6.29);x.fill();
 x.fillStyle='#ffd23f';x.beginPath();x.arc(-7,31,3.5+Math.sin(t*.7)*1.2,0,6.29);x.arc(7,31,3.5+Math.cos(t*.7)*1.2,0,6.29);x.fill();x.restore()}
function draw(){let g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#07122e');g.addColorStop(.55,'#0a2a55');g.addColorStop(1,'#160b33');x.fillStyle=g;x.fillRect(0,0,W,H);
 [[170,130,190,'rgba(80,40,180,.28)'],[790,470,230,'rgba(0,140,200,.22)'],[650,100,140,'rgba(255,60,140,.16)']].forEach(n=>{let rg=x.createRadialGradient(n[0],n[1],0,n[0],n[1],n[2]);rg.addColorStop(0,n[3]);rg.addColorStop(1,'transparent');x.fillStyle=rg;x.fillRect(n[0]-n[2],n[1]-n[2],n[2]*2,n[2]*2)});
 let pg=x.createRadialGradient(822,92,5,850,120,72);pg.addColorStop(0,'#ffe9b0');pg.addColorStop(.55,'#e8834f');pg.addColorStop(1,'#5b2450');x.fillStyle=pg;x.beginPath();x.arc(850,120,66,0,6.29);x.fill();
 x.strokeStyle='rgba(255,220,170,.55)';x.lineWidth=7;x.beginPath();x.ellipse(850,128,105,24,-.28,0,6.29);x.stroke();
 stars.forEach(s=>{x.globalAlpha=.45+Math.sin(t*.05+s.x)*.3;x.fillStyle='#fff';x.fillRect(s.x,s.y,s.s,s.s*3)});x.globalAlpha=1;
 x.fillStyle='rgba(255,255,255,.07)';for(let i=0;i<7;i++){let cy=((i*137+t*1.1)%(H+120))-60,cx=(i*211)%W;x.beginPath();x.ellipse(cx,cy,110,24,0,0,6.29);x.ellipse(cx+55,cy+8,80,18,0,0,6.29);x.fill()}
 x.save();if(shake>.4)x.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
 pickups.forEach(u=>{x.fillStyle=u.kind==='P'?'#ffcf3f':'#3dff8e';x.shadowColor=x.fillStyle;x.shadowBlur=18;x.beginPath();x.arc(u.x,u.y,15,0,6.29);x.fill();x.shadowBlur=0;x.fillStyle='#07122e';x.font='bold 17px Arial';x.textAlign='center';x.fillText(u.kind,u.x,u.y+6)});
 enemies.forEach(e=>jet(e.x,e.y,e.type==2?1.25:.9,e.type==0?'#ff5577':e.type==1?'#b45cff':'#ff8830',true));
 if(boss){let b=boss;jet(b.x,b.y,2.35,'#ff2255',true);x.fillStyle='rgba(0,0,0,.55)';x.fillRect(W/2-220,24,440,16);x.fillStyle='#ff3355';x.fillRect(W/2-218,26,436*b.hp/b.max,12);x.strokeStyle='#fff';x.strokeRect(W/2-220,24,440,16);x.fillStyle='#fff';x.font='bold 13px Arial';x.textAlign='center';x.fillText('⚠ DREADNOUGHT ⚠',W/2,19)}
 bullets.forEach(b=>{x.fillStyle='#ffe95e';x.shadowColor='#ffaa00';x.shadowBlur=12;x.beginPath();x.ellipse(b.x,b.y,3.5,11,0,0,6.29);x.fill()});x.shadowBlur=0;
 ebullets.forEach(b=>{x.fillStyle='#ff4477';x.shadowColor='#ff2255';x.shadowBlur=13;x.beginPath();x.arc(b.x,b.y,5.5,0,6.29);x.fill()});x.shadowBlur=0;
 if(state!=='over'&&!(player.inv>0&&Math.floor(t/4)%2))jet(player.x,player.y,1.05,'#19b7ff',false);
 parts.forEach(q=>{x.globalAlpha=Math.min(1,q.l/35);x.fillStyle=q.col;x.beginPath();x.arc(q.x,q.y,3,0,6.29);x.fill()});x.globalAlpha=1;x.restore();
 if(flash){x.fillStyle='rgba(255,60,40,'+(flash*.045)+')';x.fillRect(0,0,W,H)}
 x.textAlign='left';x.fillStyle='#fff';x.font='bold 24px Arial';x.fillText('SCORE '+score,24,36);
 x.font='bold 18px Arial';x.fillStyle='#9fe8ff';x.fillText('WAVE '+wave+'   POWER '+'◆'.repeat(player.power),24,64);
 x.fillStyle='rgba(0,0,0,.55)';x.fillRect(W-264,18,240,20);let hg=x.createLinearGradient(W-264,0,W-24,0);hg.addColorStop(0,'#ff3355');hg.addColorStop(1,'#3dff8e');x.fillStyle=hg;x.fillRect(W-262,20,236*hp/100,16);x.strokeStyle='#fff';x.strokeRect(W-264,18,240,20);
 x.fillStyle='#fff';x.font='bold 14px Arial';x.textAlign='right';x.fillText('HULL '+hp,W-24,58);
 if(state!=='play'){x.fillStyle='rgba(3,6,20,.68)';x.fillRect(0,0,W,H);x.textAlign='center';
  x.shadowColor='#00ccff';x.shadowBlur=28;x.fillStyle='#fff';x.font='900 82px Arial';x.fillText(state==='over'?'GAME OVER':state==='pause'?'PAUSED':'SKYFIRE',W/2,238);x.shadowBlur=0;
  x.fillStyle='#ffd23f';x.font='bold 25px Arial';x.fillText(state==='over'?'FINAL SCORE  '+score:'WASD / Arrows / Mouse — SPACE or Click to fire',W/2,300);
  x.fillStyle='#cfefff';x.font='20px Arial';x.fillText('Collect P for firepower · H repairs hull · Boss every 3 waves',W/2,342);
  let pulse=1+Math.sin(t*.08)*.04;x.save();x.translate(W/2,430);x.scale(pulse,pulse);x.fillStyle='#ffcf3f';x.beginPath();x.roundRect(-150,-34,300,68,34);x.fill();x.fillStyle='#07122e';x.font='900 27px Arial';x.fillText(state==='over'?'↻  PLAY AGAIN':'▶  LAUNCH',0,10);x.restore();
  x.fillStyle='#8fb8d8';x.font='16px Arial';x.fillText('Press ENTER / SPACE or click · P pauses',W/2,505)}}
function loop(){update();draw();requestAnimationFrame(loop)}loop();
