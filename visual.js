'use strict';
const $=id=>document.getElementById(id),canvas=$('world'),ctx=canvas.getContext('2d'),atlas={},red={},world=1600;
let W,H,S,V,dpr,zoom=1,center=800,fx=[],shake=0,flash=0,ac,noise,master;
function preload(n){
 if(atlas[n])return atlas[n];
 let img=atlas[n]=new Image();img.src='img/'+n+'.webp';return img
}
const masks={};
function transparentFx(k){
 if(masks[k])return masks[k];
 const im=atlas['f'+k];if(!im?.naturalWidth)return;
 const c=document.createElement('canvas');c.width=im.width;c.height=im.height;
 const cx=c.getContext('2d');cx.drawImage(im,0,0);
 const pixels=cx.getImageData(0,0,c.width,c.height),d=pixels.data;
 for(let j=0;j<d.length;j+=4){
  let l=Math.max(d[j],d[j+1],d[j+2]);
  d[j+3]=Math.min(255,Math.max(0,l-7)*(k===2?2.8:3.8));
  let a=k===2?.24:.64;
  d[j]*=a;d[j+1]*=a;d[j+2]*=a
 }
 cx.putImageData(pixels,0,0);return masks[k]=c
}
function enemy(img){
 if(red[img.src])return red[img.src];
 const c=document.createElement('canvas');c.width=img.width;c.height=img.height;
 const cx=c.getContext('2d');cx.drawImage(img,0,0);
 const id=cx.getImageData(0,0,c.width,c.height),d=id.data;
 for(let k=0;k<d.length;k+=4){
  let [r,g,b]=[d[k],d[k+1],d[k+2]];
  if(b>r*1.22&&b>g*1.08){d[k]=b*1.3;d[k+1]=r*.74;d[k+2]=g*.67}
  else{d[k]=r*1.08;d[k+1]=g*.86;d[k+2]=b*.79}
 }
 cx.putImageData(id,0,0);red[img.src]=c;return c
}
function resize(){
 W=canvas.clientWidth;H=canvas.clientHeight;dpr=Math.min(devicePixelRatio||1,2);
 canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);
 S=W/world;V=clamp(H/640,S*.72,S*1.55);
 ctx.imageSmoothingQuality='high'
}
new ResizeObserver(resize).observe(canvas);
function setupScene(){
 resize();zoom=1;center=800;fx=[];shake=flash=0;
 preload('b'+art(p.a));$('field').style.backgroundImage='url(img/b'+art(p.a)+'.webp)';
 preload('ore');for(let i=0;i<6;i++)preload('f'+i);
 for(const a of new Set([art(p.a),art(p.enemy)])){
  for(let i=0;i<5;i++)preload('u'+a+'-'+i);
  if(a)for(let j=0;j<4;j++)preload('walk'+a+'-'+j);
  else for(let i=0;i<8;i++)for(let j=0;j<4;j++)preload('a'+i+'-'+j)
 }
}
function initSound(){
 if(mute||ac?.state==='running')return;
 try{
  if(ac)return void ac.resume();
  ac=new (window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=.36;master.connect(ac.destination);
  noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);let data=noise.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=rnd()*2-1
 }catch{}
}
const recent={};
function sfx(kind){
 if(mute||!ac||!master)return;
 let now=ac.currentTime;if(now-(recent[kind]??-2)<.065)return;recent[kind]=now;
 function voice(f,end,d,v,type='sine',delay=0){
  let t=now+delay,g=ac.createGain(),node;
  if(type==='noise'){
    node=ac.createBufferSource();node.buffer=noise;
    let l=ac.createBiquadFilter();l.type='lowpass';l.frequency.setValueAtTime(f,t);l.frequency.exponentialRampToValueAtTime(end,t+d);node.connect(l);l.connect(g)
  }else{
   node=ac.createOscillator();node.type=type;node.frequency.setValueAtTime(f,t);node.frequency.exponentialRampToValueAtTime(end,t+d);node.connect(g)
  }
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.007);g.gain.exponentialRampToValueAtTime(.0001,t+d);g.connect(master);node.start(t);node.stop(t+d+.01)
 }
 switch(kind){
 case 'gold':case 'buy':voice(810,830,.25,.24);voice(1210,1240,.3,.18,'sine',.075);break;
 case 'mine':case 'clash':voice(4800,280,.16,.54,'noise');voice(1320,1290,.32,.12);voice(2190,2200,.21,.1);break;
 case 'hit':voice(160,48,.28,.7,'triangle');voice(1800,250,.19,.64,'noise');break;
 case 'roar':voice(430,170,1.32,1.3,'noise');voice(1550,270,.85,.37,'noise',.2);voice(84,39,1.55,.26,'sawtooth');voice(137,57,1.22,.35,'triangle',.11);break;
 case 'rifle':for(let j=0;j<3;j++){voice(4700,185,.25,.68,'noise',j*.09);voice(144,52,.16,.3,'sine',j*.09)}break;
 case 'cannon':case 'blast':voice(2900,51,kind==='blast'?1.92:.65,1.6,'noise');voice(95,24,kind==='blast'?1.95:.6,1.06);break;
 case 'alarm':for(let j=0;j<3;j++)voice(420,890,.68,.22,'sawtooth',j*.56/speed);break;
 case 'zap':voice(1350,80,.32,.17,'sawtooth');break;
 default:voice(420,220,.09,.15,'triangle')
 }
}
function particle(type,x,y,ttl,props={}){
 if(fx.length<460)fx.push({type,x,y,t:ttl,ttl,...props})
}
function floating(x,y,text,color){particle('text',x,y,.92,{text,color})}
function spray(x,y,color,n){for(let i=0;i<n;i++)particle('spark',x,y,.2+rnd()*.42,{color,vx:rnd()*250-125,vy:-rnd()*220})}
function muzzle(u){particle('flash',u.x+u.s*(u.i===1?41:78),u.y-53,.15,{s:u.s});particle('shell',u.x,u.y-49,.61,{vx:-u.s*58,vy:-135})}
function ray(u,v,color){particle('ray',u.x,u.y-55,.24,{ex:v.x,ey:v.y-54,color})}
function boom(x,y,w,nuke=false){
 particle(nuke?'nuke':'boom',x,y,nuke?2.22:.82,{w});
 particle('wave',x,y,.52,{w});shake=Math.max(shake,nuke?20:w>150?10:4);flash=nuke?.83:.12;
 spray(x,y,'#ffb44a',nuke?65:20);sfx('cannon');
 state.marks.push({x,y,w:Math.min(210,w*.64)});if(state.marks.length>22)state.marks.shift()
}
function draw(n,x,y,w,h,flip=1,rival=false){
 const a=atlas[n];if(!a?.naturalWidth)return;
 const img=rival?enemy(a):a;
 if(!h)h=w*img.height/img.width;if(!w)w=h*img.width/img.height;
 if(flip<0){ctx.save();ctx.translate(x,y);ctx.scale(-1,1);ctx.drawImage(img,-w/2,-h,w,h);ctx.restore()}
 else ctx.drawImage(img,x-w/2,y-h,w,h)
}
function shade(x,y,w,h=13,opacity=.8){
 ctx.save();ctx.translate(x,y);ctx.scale(w,h);
 const g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(15,7,3,'+opacity+')');g.addColorStop(1,'transparent');
 ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()
}
function glow(x,y,r,color){
 const g=ctx.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)
}
function effect(n,x,y,w,h=w,dir=1){ctx.save();ctx.globalCompositeOperation='screen';draw('f'+n,x,y,w,h,dir);ctx.restore()}
function castle(b){
 let s=b.s,x=s>0?132:1468,y=-7,ratio=b.h/b.max,t=state.time;
 const w=W/H<1?319:Math.min(300,270*S/V+30),h=Math.min(280,w*.89);
 shade(x,y,w*.64,25);
 ctx.save();ctx.translate(x,y);ctx.scale(1,!ratio?Math.max(.14,1-(1.65-state.ending)*1.4):1);
 if(b.flash>0)ctx.filter='brightness(1.7)';
 if(!ratio)ctx.filter='brightness(.31)';
 draw('u'+art(ageOf(s))+'-4',0,0,w,h,s,s<0);ctx.filter='none';
 if(ratio<.78){
  ctx.lineWidth=3;ctx.strokeStyle='#261610e0';
  for(let a=0;a<(ratio<.48?4:2);a++){
   let cx=(a%2?1:-1)*(46+a*8),cy=-h*(.58-.06*a);
   ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+9,cy+18);ctx.lineTo(cx-3,cy+24);ctx.lineTo(cx+17,cy+58);ctx.stroke()
  }
 }
 ctx.restore();
 if(ratio<.57){
  const smoke=transparentFx(2);
  if(smoke){ctx.save();ctx.globalAlpha=.9;let height=235+21*Math.sin(t*2);
    ctx.drawImage(smoke,x-85+14*Math.sin(t*1.2),y-60-height,175,height);ctx.restore()}
 }
 if(ratio<.32&&ratio>0)for(let j=-1;j<=1;j++)effect(0,x+j*62,y,105,140+Math.sin(14*t+j)*30)
}
function soldier(u){
 const {x,y,i,s}=u,active=u.attack>0||!i&&u.mode===1,phase=u.phase,t=state.time;
 const era=art(ageOf(s));
 const hover=era>=7&&(i===0||i===2&&era!==8||era===7);
 const dead=u.h<=0,progress=dead?1-u.dead/.85:0;
 let height=[94,119,143,109][i],width=0,rot=0,lift=hover?18+6*Math.cos(phase*.32):0;
 let sprite='u'+era+'-'+i,dir=u.face||s;
 if(!era){
  let step=active?i?clamp(Math.floor((.5-u.attack)*9),0,3):Math.floor((u.work%.74)/.185):Math.floor(phase)%4;
  let frame='a'+(i*2+(active?1:0))+'-'+step;
  if((active||u.walk)&&atlas[frame]?.naturalWidth){
   sprite=frame;
   if(i===0&&active)height=[92,110,91,84][step];
   if(i===1&&active)height=[114,124,105,92][step];
   if(i===2){width=196;height=active?[137,143,129,115][step]:140}
   if(i===3&&active)height=[101,117,95,88][step]
  }
 }else{
  if(i===1){
    const seq=[0,1,2,1],frame='walk'+era+'-'+(active?3:seq[Math.floor(phase)%4]);
    if((u.walk||active)&&atlas[frame]?.naturalWidth)sprite=frame
  }
  if(i===2||i===3&&era>=3&&era!==8||!i&&era>=6){
   let im=atlas[sprite];if(im?.naturalWidth){width=Math.min(i===0?107:183,height*im.width/im.height);height=Math.min(height,width*im.height/im.width)}
  }
  if(u.walk&&!hover){lift=Math.abs(Math.sin(phase))*4;rot=.034*Math.sin(phase)}
  if(active&&range(i,era)<150)rot=i?.28*Math.sin(u.attack*7):.35*Math.sin(u.work*9)
 }
 let kick=active&&i!==0&&era?Math.sin(Math.max(0,u.attack)*Math.PI*2)*(range(i,era)>150?-9:12):0;
 const factor=clamp(V/S,.82,1.4);
 shade(x,y+1,(i===2?111:62)*factor,12);
 ctx.save();ctx.translate(x+dir*kick,y-lift+(u.walk?Math.sin(phase*1.54)*1.8:0));ctx.scale(dir*factor,factor);
 if(dead){ctx.globalAlpha=1-progress;ctx.rotate(-Math.min(progress*3,1)*1.54)}
 else ctx.rotate(rot);
 if(u.flash>0&&!dead){ctx.translate(-6,0);ctx.filter='brightness(1.8) saturate(.58)'}
 else if(u.slow>0||u.ice)ctx.filter='hue-rotate(172deg) brightness(1.32)';
 if(era>=8&&!dead){
  ctx.shadowBlur=13;ctx.shadowColor=u.ice?'#3ecfff':era===8?['#83fdfd','#e7a844','#b066ff','#ff7830'][i]:'#91caff'
 }
 if(era===5&&i>=2&&active){
   let im=atlas[sprite],top=height*.48;
   if(im?.naturalWidth){
    ctx.drawImage(im,0,0,im.width,im.height*.48,-width*.5+kick,-height,width,top);
    ctx.drawImage(im,0,im.height*.48,im.width,im.height*.52,-width*.5,-height+top,width,height-top)
   }
 }else draw(sprite,0,0,width,height,1,s<0);
 ctx.restore();
 if(dead)return;
 if(u.burn>0)effect(0,x,y+4,83,103);
 if(!i&&u.mode===2)glow(x+14,y-70,19,'#ffb826ad');
 const yy=y-(i===2?151:i?130:114)*factor-lift;
 let bw=(i===2?69:53)*factor;
 ctx.fillStyle='#130f0eef';ctx.fillRect(x-bw/2-2,yy-2,bw+4,9);
 ctx.fillStyle=s===1?'#49bfff':'#ff5440';ctx.fillRect(x-bw/2,yy,bw*Math.max(0,u.h/u.max),5);
 ctx.fillStyle='#ffffff66';ctx.fillRect(x-bw/2,yy,bw*u.h/u.max,1.5)
}
function line(x,y,xx,yy,color,w){
 ctx.strokeStyle=color;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(xx,yy);ctx.stroke()
}
function projectiles(){
 for(let q of state.shots){
  if(q.life>q.fly||q.kind==='melee'||q.kind==='laser')continue;
  let t=1-q.life/q.fly,k=q.kind;
  let x=q.x+(q.end-q.x)*t,y=q.y+(q.ey-q.y)*t-4*t*(1-t)*(k==='bullet'?0:k==='nuke'?230:k==='arrow'?41:109);
  if(k==='rock'){shade(x,y,11,11,1);ctx.fillStyle='#524638';ctx.beginPath();ctx.arc(x,y,7,0,7);ctx.fill();line(x-4,y-5,x+3,y-5,'#cab78e',2)}
  else if(k==='arrow'||k==='bullet')line(x,y,x-q.s*39,y-(t-.5)*13,k==='arrow'?'#432310':'#ffeb8c',3);
  else{let color=k==='ice'?'#66faff':'#ff832a';glow(x,y,28,color);line(x,y,x-q.s*13,y, '#fff5ad',5)}
 }
}
function particles(dt){
 for(let f of fx){
   let q=f.t/f.ttl,age=f.ttl-f.t,{x,y,w,type}=f;ctx.save();
   ctx.globalAlpha=Math.min(1,q*2);
   switch(type){
   case 'text':{
    ctx.font='bold '+Math.round(clamp(21/S*.8,20,36))+'px system-ui';ctx.lineWidth=4;ctx.strokeStyle='#261405aa';ctx.fillStyle=f.color;ctx.textAlign='center';
    ctx.strokeText(f.text,x,y-age*57);ctx.fillText(f.text,x,y-age*57);break
   }
   case 'spark':case 'shell':
     x+=age*f.vx;y+=age*f.vy+age*age*335;
     line(x,y,x+f.vx*.041,y+(f.vy+670*age)*.042,f.color||'#ffd577',f.color?2.6:4);break;
   case 'flash':effect(4,x+f.s*36,y+47,102,96,f.s);break;
   case 'ray':{
    ctx.shadowColor=f.color;ctx.shadowBlur=10;
    let px=x,py=y;for(let i=1;i<=9;i++){
      let nx=x+(f.ex-x)*i/9,ny=y+(f.ey-y)*i/9+(rnd()-.5)*21;
      line(px,py,nx,ny,f.color,8*q);line(px,py,nx,ny,'white',2*q);px=nx;py=ny
    }break
   }
   case 'boom':case 'nuke':{
     let size=w*(.5+Math.min(.6,age*1.6));effect(type==='boom'?1:3,x,y+size*.1,size,size);break
   }
   case 'wave':ctx.beginPath();ctx.ellipse(x,y,Math.max(1,(1-q)*w),Math.max(1,(1-q)*w*.21),0,0,7);ctx.strokeStyle='#ffe3a7aa';ctx.lineWidth=q*5;ctx.stroke();break
   }
   ctx.restore();f.t-=dt
 }
 fx=fx.filter(f=>f.t>0)
}
function render(dt){
 if(!W||!H)return;
 const b=state,t=b.time,sky=atlas['b'+art(p.a)];
 let dx=shake*(rnd()-.5),dy=shake*(rnd()-.5);
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
 const baseline=H*(W/H<1?.725:.772);
 if(sky?.naturalWidth){
  let width=Math.max(W,H*1.33),h=H*1.04,pan=(800-center)*S*.34;
  if(p.a===8)ctx.filter="hue-rotate(75deg)";
  ctx.drawImage(sky,(W-width)*.5+pan-(zoom-1)*W*.19+dx,-.032*H-(zoom-1)*H*.14+dy,width+(zoom-1)*W*.38,h+(zoom-1)*H*.24);ctx.filter="none"
 }
 if(p.a===12||p.a===9||p.a===13){
   let cx=W*(p.a===12?.535:.595)+(800-center)*S*.34,cy=H*(p.a===12?.334:.36);
   ctx.save();ctx.globalCompositeOperation='lighter';
   for(let j=0;j<96;j++){
    let r=W*(.108+(j*0.0673)%.285),phase=j*2.4+t*(.16+.33*(j%5)/5);
    const x=Math.cos(phase)*r,y=Math.sin(phase)*r*.15-x*.12;
    if(Math.sin(phase)<0&&Math.abs(x)<W*.115)continue;
    ctx.fillStyle='rgba(255,190,82,'+(.29+.17*Math.sin(t+j))+')';
    ctx.fillRect(cx+x,cy+y,1.8+j%6,1.2)
   }
   ctx.restore()
 }
 ctx.save();ctx.translate(W/2+dx,baseline+dy);ctx.scale(S*zoom,S*zoom);ctx.translate(-center,0);
 if(p.a>=8)for(let i=0;i<100;i++){
  let x=(i*203.4+t*9)%1600,y=-(i*113.57%600);
  ctx.fillStyle='rgba(235,244,255,'+(.48+.45*Math.cos(t*2.3+i))+')';ctx.fillRect(x,y,2,2)
 }
 for(let m of b.marks){shade(m.x,m.y,m.w/2,m.w/6,1);let rock=transparentFx(5);if(rock)ctx.drawImage(rock,m.x-m.w*.5,m.y-m.w*.14,m.w,m.w*.28)}
 for(let base of b.bases)castle(base);
 shade(430,70,104,19);draw('ore',430,73,155,88);
 for(let i=0;i<4;i++){
   let x=400+((i*32)%80),y=23-(t*26+i*34)%73;
   glow(x,y,3+2*Math.sin(i+5*t),'#fff29b')
 }
 if(p.a===3){
  for(let i=0;i<115;i++){
    let x=(i*2334.75-t*217)%1800,y=(i*126.33+t*650)%850-730;
    line(x<0?x+1800:x,y,x<0?x+1796:x-4,y+16,'#cee9ff55',1.3)
  }
 }
 for(let u of [...b.army].sort((a,b)=>a.y-b.y))soldier(u);
 projectiles();particles(dt);ctx.restore();
 if(flash>0){ctx.fillStyle='rgba(255,229,170,'+flash+')';ctx.fillRect(0,0,W,H)}
 if(b.warning>0){ctx.fillStyle='rgba(205,7,1,'+(.19+.09*Math.sin(t*13))+')';ctx.fillRect(0,0,W,H);
 let v=1-b.warning/2.5;
 if(v>.5){let x=W*.56+W*.29*(1-v),y=H*(v-.5)*1.55;glow(x,y,40,'#fff0b0');line(x,y,x+W*.09,y-H*.36,'#ffda88',5)}
 }
 shake=Math.max(0,shake-dt*23);flash=Math.max(0,flash-dt*1.5)
}
function changeZoom(z,offset=0){
 let last=zoom;zoom=clamp(z,1,2.7);center=clamp(center+offset/S*(1/last-1/zoom),800/zoom,1600-800/zoom)
}
const points=new Map();
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);points.set(e.pointerId,[e.clientX,e.clientY])};
const span=()=>{const [a,b]=points.values();return Math.hypot(a[0]-b[0],a[1]-b[1])};
canvas.onpointermove=e=>{
 const last=points.get(e.pointerId);if(!last)return;
 const d=points.size===2?span():0;points.set(e.pointerId,[e.clientX,e.clientY]);
 if(d)changeZoom(zoom*span()/d);
 else{let delta=e.clientX-last[0];if(zoom===1&&Math.abs(delta)>2)changeZoom(1.25);center=clamp(center-delta/S/zoom,800/zoom,1600-800/zoom)}
};
canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>points.delete(e.pointerId);
canvas.onwheel=e=>{e.preventDefault();changeZoom(zoom*Math.exp(-e.deltaY*.0016),e.clientX-W*.5)};
canvas.ondblclick=()=>changeZoom(1);
