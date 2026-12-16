'use strict';
const ages=[
'远古时代 挖矿兵 棍棒手 恐龙骑兵 投掷兵 木石营寨',
'古代早期 采石工 青铜剑盾兵 战车 弓箭手 夯土城寨',
'唐朝 采矿工 陌刀步兵 玄甲重骑兵 神臂连弩手 雄关城楼',
'宋朝 石工 长枪步兵 铁浮屠重骑兵 霹雳火炮手 青砖城防',
'红军时代 工兵 步枪战士 机枪突击手 迫击炮手 战壕堡垒',
'现代时代 工程兵 普通枪手 主战坦克 现代炮手 军事要塞',
'科技时代 采矿机 动力步兵 重型激光机甲 电磁轨道炮 护盾基地',
'外星人时代 采矿飞碟 异星利刃战士 反重力战碟 等离子毁灭炮 母舰要塞',
'星云时代 采晶者 星岩卫 星云行者 星火使 星辰祭坛',
'宇宙时代 采星机 恒星守卫 歼星战舰 伽马射线炮 戴森球要塞',
'全宇宙时代 维度采集机 维度骑士 曲率吞噬舰 超新星投射器 维度堡垒',
'外太空深空 暗能矿机 暗物质行者 虚空利维坦 空间坍缩炮 暗物质枢纽',
'黑洞时代 引力采集机 引力撕裂者 视界巨兽 奇点轰炸器 奇点核心',
'所有宇宙 创世采集机 全知守卫 终极概念体 创世湮灭炮 万象神殿',
'元素宇宙 晶灵 土元素巨像 雷元素行者 火元素使 元素圣殿'
].map(x=>x.split(' '));
const units=['','万','亿','兆','京','垓','秭','穰','沟','涧','正','载','极','恒河沙','阿僧祇','那由他','不可思议','无量','大数','全仕祥'];
const G=10n**100n,clamp=(n,min,max)=>Math.max(min,Math.min(max,n)),rnd=Math.random;
const key='cosmos-war-7',art=a=>a===14?8:a;
const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
const fresh=(r=0)=>({a:0,n:1,r,g:0,lv:[0,0,0,0,0],best:'0',auto:false,ice:false,done:false,owned:[true,true,false,false,true],deposit:0,enemy:0,nextEnemy:6+Math.floor(rnd()*11),victories:0});
function migrate(old){
 if(!old?.p)return null;
 const q=old.p, prior=q.a*100+q.n-1;
 const n=q.done?300:1+Math.floor(prior*300/1400);
 const m={...fresh(),...q,n,enemy:Math.min(14,Math.floor((n-1)/12)),nextEnemy:n+8,owned:[true,true,...[2,3].map(i=>q.lv[i]>0||!!old.state?.army?.some(u=>u.s===1&&u.i===i)),true],legacy:true};
 if(m.done)m.a=14;
 return {p:m,speed:old.speed,mute:old.mute}
}
const stored=read(key)||migrate(read('cosmos-war-6'));
let p=stored?.p||fresh(),state,speed=stored?.speed||1,mute=stored?.mute??false,paused=false,modal='',scale=0n,seen=BigInt(p.best),dirty=true;
function save(){
 try{localStorage.setItem(key,JSON.stringify({p,state,speed,mute}))}catch{}
}
const fees=[1500,2700,3500,3900,3900,9700,15000,17000,17500,11100,17555,18175,17585,107500,1700000];
const extra=a=>[10000,7000,150000][a-12]||0;
const coins=n=>n.toLocaleString('en-US');
const ageOf=s=>s===1?p.a:p.enemy;
const unlockCost=[0,0,600,100,0];
function unlock(i){
 if(p.owned[i]||!unlockCost[i])return;
 const cost=unlockCost[i];
 if(p.g<cost)return notice('还差 '+coins(cost-p.g)+' 金币');
 p.g-=cost;p.owned[i]=true;build();save();sfx('gold');show('up');
 notice('已解锁'+nameOf(i))
}
function price(){return p.deposit?extra(p.a+1):fees[p.a+1]}
function evolve(){
 if(p.a>=14)return;
 const bill=price();
 if(p.g<bill)return notice('还差 '+coins(bill-p.g)+' 金币');
 p.g-=bill;
 if(!p.deposit&&extra(p.a+1)){
  p.deposit=bill;save();dirty=true;sfx('gold');show('evo');return
 }
 p.a++;p.deposit=0;scale=exponent();
 for(const u of state.army)if(u.s===1&&u.h>0){
  const z=stat(u.i,1);u.h=Math.ceil(u.h*z.max/u.max);Object.assign(u,z);u.ice=p.a===14&&u.i===3&&p.ice
 }
 record(Math.max(power(),state.bases[0].max));setupScene();build();save();sfx('gold');show('evo');notice('进化成功 · '+ages[p.a][0])
}
function makeBox(stars){return {stars,rolls:[],claimed:false}}
function starsFor(b){return b.h>=b.max?3:b.h*2>=b.max?2:1}
function total(box){
 if(!box.rolls.length)return 0;
 const x=box.rolls.at(-1);
 return box.stars===3?100+x:box.stars===2?60*x:x
}
function mustRoll(box){return box.rolls.length===1&&total(box)>190}
function openBox(box,random=rnd){
 if(box.claimed||box.rolls.length&&!mustRoll(box))return false;
 box.rolls.push(box.stars===3?10*Math.floor(random()*11):1+Math.floor(random()*(box.stars===2?4:16)));
 return true
}
function claim(){
 let box=state.box;
 if(state.result!==1||!box||box.claimed||!box.rolls.length||mustRoll(box))return false;
 box.claimed=true;state.reward=total(box)*10000;earn(state.reward);p.victories++;save();sfx('gold');return true
}
function power(){
 return state.army.reduce((v,u)=>v+(u.s===1&&u.h>0&&u.i?u.atk*5+u.h:0),0)
}
function level(){return p.a+1}
// Scale combat numbers by era. Shop prices, awards and the wallet use ordinary whole coins.
function exponent(){
 const e=(((p.a>=13?100n:8n*BigInt(p.a))+1n)<<BigInt(p.r))-1n;
 return e>G?G:e
}
function difficulty(){return .22*Math.log2(1+p.r)}
function format(v,e=scale){
  if(v<=0)return '0';
  let i=String(Math.max(1,Math.round(v))),order=e+BigInt(i.length-1);
  if(e>9999999n&&e<G){const ds=String(e);return v+'×10^('+ds[0]+'.'+ds.slice(1,4)+'e'+(ds.length-1)+')'}
  if(order<4n)return i+'0'.repeat(Number(e));
  if(e===G)return Number(v).toLocaleString('en-US')+'古戈尔普勒克斯';
  let d=order<80n?order/4n*4n:order>=G&&order<G+4n?G:order>=100n&&order<104n?100n:order;
  const m=Number((Number(i[0]+'.'+i.slice(1))*10**Number(order-d)).toFixed(d===order?2:1));
  if(d===G)return m+'古戈尔普勒克斯';
  if(d===100n)return m+'古戈尔';
  if(d<80n)return m+units[Number(d/4n)];
  let s=String(order);return m+'×10^'+(s.length>7?'('+s[0]+'.'+s.slice(1,4)+'e'+(s.length-1)+')':s);
}
function record(v){
  let now=scale+BigInt(String(Math.max(1,Math.floor(v))).length-1);
  if(now>seen){seen=now;p.best=String(now)}
}
function earn(n){p.g+=n;dirty=true}
const cost=[150,100,350,200],cd=[3,1.35,4.6,2.35],hp=[65,130,355,84],dmg=[0,24,53,34];
function upcost(i){if(unlockCost[i])return unlockCost[i]*3**(1+p.lv[i]);return Math.floor([180,160,350,240,250][i]*(1+p.lv[i]*.7+.12*p.lv[i]**2))}
function income(){return 100+25*p.lv[0]}
function nameOf(i){return i===3&&p.a===14&&p.ice?'冰元素使':ages[p.a][i+1]}
function stat(i,s){
 const boost=s===1?(1+.165*p.lv[i])*(1+.11*p.a):.84+.004*p.n+.09*p.enemy+.26*difficulty();
 return {max:Math.round(hp[i]*boost*(ageOf(s)===14&&i===1?1.6:1)),atk:Math.round(dmg[i]*boost)}
}
function unit(i,s,x){
 const z=stat(i,s);
 const u={i,s,x:x??(s===1?198:1402),id:state.serial++,...z,h:z.max,y:i?rnd()*38-14:62,phase:rnd()*6,cool:0,flash:0,walk:true,burn:0,slow:0,attack:0,mode:0,work:0,ice:ageOf(s)===14&&i===3&&(s===1?p.ice:rnd()<.5)};
 state.army.push(u);
 return u
}
function reset(snapshot){
 scale=exponent();seen=BigInt(p.best);
 if(snapshot)state=snapshot;
 else{
   let home=1500+375*p.lv[4],foe=Math.round((950+p.n*12+.032*p.n*p.n+120*p.enemy)*(p.n%10?1:1.4)*(1+difficulty()));
   state={time:0,serial:2,wave:0,delay:9,army:[],cool:[0,0,0,0],bases:[{x:195,y:-12,s:1,id:0,h:home,max:home,base:true,flash:0},{x:1405,y:-12,s:-1,id:1,h:foe,max:foe,base:true,flash:0}],shots:[],marks:[],kills:0,warning:0,result:0,ending:0,autoStep:0,spawnList:[],gap:0};
   unit(0,1,236);unit(1,1,440);unit(1,-1,1160);
   if(p.done){state.result=1;state.box={stars:3,rolls:[],claimed:true,legacy:true};state.reward=0}
 }
 record(Math.max(state.bases[0].max,power()));
 dirty=true;setupScene();build();save()
}
function count(i){return state.army.filter(u=>u.s===1&&u.h>0&&(i<0||u.i===i)).length}
function buy(i,silent=false){
 if(state.result||paused||modal)return false;
 const msg=t=>{if(!silent)notice(t);return false};
 if(!p.owned[i]){if(!silent)show('up');return false}
 if(state.cool[i]>.001)return msg('招募冷却中');
 if(!i&&count(0)>=6)return msg('最多派遣 6 名采集单位');
 if(count(-1)>=40)return msg('部队已满 · 上限 40 名');
 if(p.g<cost[i])return msg('还需 '+coins(cost[i]-p.g)+' 金币');
 p.g-=cost[i];state.cool[i]=cd[i];unit(i,1);record(power());dirty=true;
 if(!silent)sfx(i===2&&p.a===0?'roar':'buy');
 return true
}
function upgrade(i){
 const price=upcost(i);
 if(!p.owned[i])return;
 if(p.g<price)return notice('还需 '+coins(price-p.g)+' 金币');
 p.g-=price;p.lv[i]++;dirty=true;
 if(i===4){const b=state.bases[0];b.h+=375;b.max+=375;record(b.max)}
 else if(i)for(let u of state.army)if(u.s===1&&u.i===i&&u.h>0){let z=stat(i,1);u.h+=z.max-u.max;Object.assign(u,z)}
 record(power());sfx('buy');save();show('up')
}
function mine(u,dt){
 let target=u.mode===2?202:346,dir=u.mode===2?-1:1;
 u.face=dir;u.walk=u.mode!==1;
 if(u.walk){
  u.x+=dir*94*dt;
  if(dir*(u.x-target)>=0){
    u.x=target;
    if(u.mode===2){u.mode=0;earn(income());floating(u.x,20,'+'+coins(income()),'#ffe06d');sfx('gold')}
    else{u.mode=1;u.work=0}
  }
 }else{
  let prev=u.work;u.work+=dt*(1+.05*p.lv[0]);
  if(Math.floor((prev+.08)/.74)!==Math.floor((u.work+.08)/.74)){
    spray(u.x+54,42,'#ffc34b',14);sfx('mine')
  }
  if(u.work>1.48)u.mode=2
 }
}
function hurt(v,n,effect){
 if(!v||v.h<=0||state.result)return;
 if(ageOf(v.s)===14&&v.i===1)n*=.66;
 n=Math.max(1,Math.round(n));v.h=Math.max(0,v.h-n);v.flash=.14;
 if(effect==='fire'&&!v.base){v.burn=2.4;v.dot=n*.28}
 if(effect==='ice'&&!v.base)v.slow=3;
 if(effect!=='dot')floating(v.x,v.y-(v.base?146:104),'-'+format(n),v.s===1?'#ff9b79':'#ffe8b4');
 if(!v.h){
   if(v.base){
     state.result=-v.s;state.ending=1.65;state.warning=0;
     boom(v.x,v.y,255);sfx('blast');
     if(v.s===-1){state.box=makeBox(starsFor(state.bases[0]));if(p.n===300)p.done=true}
     save()
   }else{
     v.dead=.85;v.walk=false;
     if(v.s===-1){state.kills++;earn(15)}
     if(v.i===2&&p.a>=5)boom(v.x,v.y,82)
   }
 }
}
function wave(dt){
 let b=state;b.delay-=dt;b.gap-=dt;
 if(b.delay<=0){
  b.wave++;b.delay=Math.max(3.4,8.5-.012*p.n-.11*b.wave);
  const list=[1];
  if(p.n>=6&&b.wave%2===0)list.unshift(2);
  if(p.n>=12&&b.wave%3!==1)list.push(3);
  if(p.n>=40||b.wave%5===0)list.push(1);
  if(p.n%10===0&&b.wave%3===1)list.unshift(2);
  if(p.n>135)list.push(b.wave%2?3:2);
  b.spawnList.push(...list)
 }
 if(b.spawnList.length&&b.gap<=0&&b.army.length<80){
  unit(b.spawnList.shift(),-1);b.gap=.55
 }
}
// Rejection sampling gives 100 equally likely outcomes.
const rollBuffer=new Uint8Array(1);
function draw100(){do{crypto.getRandomValues(rollBuffer)}while(rollBuffer[0]>=200);return rollBuffer[0]%100}
function special(r){return r===0?'ultimate':r<5?'nuke':'shell'}
function alertStrike(){
 if(!state.result){if(state.warning>0)state.queued=(state.queued||0)+1;else{state.warning=2.5;sfx('alarm')}}
}
function clearField(){
 const b=state.bases[1];
 for(let u of state.army)if(u.s===-1&&u.h>0)hurt(u,u.h*2);
 state.shots=state.shots.filter(a=>a.s===1);
 boom(840,20,630,true);boom(1330,25,400,true);
 hurt(b,b.max*.8);sfx('blast')
}
function range(i,a=p.a){
 if(i===3)return a<3?370:470;
 if(i===2)return [4,5,6,7,9,10].includes(a)?275:108;
 return [4,5,6].includes(a)?235:73
}
function strike(u,v){
 const i=u.i,a=ageOf(u.s);
 u.attack=.5;u.cool=([0,1.08,1.28,1.57][i])*(a===5&&i===3?.65:1)*(u.slow>0?1.7:1);
 let damage=u.atk;
 if(a===14){
  const elem=t=>t.i===1?'earth':t.i===2?'thunder':t.ice?'ice':'fire';
  const k=elem(u);
  if(!v.base&&({earth:'thunder',thunder:'ice',ice:'fire',fire:'earth'})[k]===elem(v))damage*=2.4;
  if(i===2){
   let prev=u;
   for(const t of [v,...state.army.filter(t=>t.s!==u.s&&t!==v&&t.h>0&&Math.abs(t.x-v.x)<245).slice(0,2)]){
     ray(prev,t,'#cd82ff');hurt(t,damage*(prev===u?1:.65));prev=t
   }
   sfx('zap');return
  }
 }
 let kind='melee';
 if(i===3){
   kind=a===0?'rock':a<=2?'arrow':a===14?(u.ice?'ice':'fire'):a>=6?'laser':'shell';
   if(a===5&&u.s===1)kind=special(draw100());
   if(kind==='ultimate'){alertStrike();return}
 }else if(range(i,a)>160)kind=a<5||a===5&&i===1?'bullet':a===5?'shell':'laser';
 const fly={melee:.235,rock:.65,arrow:.4,bullet:.09,shell:.45,laser:.12,ice:.43,fire:.43,nuke:.8}[kind];
 const delay=kind==='melee'?.01:a===0?.26:0;
 state.shots.push({kind,s:u.s,x:u.x+u.s*(i===2?54:26),y:u.y-54,end:v.x,ey:v.y-34,target:v.id,life:fly+delay,fly,damage});
 if(['shell','nuke','bullet'].includes(kind)){
  muzzle(u);sfx(kind==='bullet'?'rifle':'cannon')
 }else if(kind==='laser'){ray(u,v,'#5cdeff');sfx('zap')}
}
function impact(q,v){
 const k=q.kind;
 if(['shell','nuke','fire','ice','laser'].includes(k)){
  let r=k==='nuke'?355:k==='shell'?105:82;
  if(k==='shell'||k==='nuke')boom(q.end,q.ey+28,r*1.15,k==='nuke');
  else spray(q.end,q.ey,k==='fire'?'#ff7231':'#89eaff',22);
  for(const t of [...state.army,...state.bases]){
   if(t.s!==q.s&&t.h>0&&(t===v||Math.abs(t.x-q.end)<r))
     hurt(t,q.damage*(k==='nuke'?9:t===v?1:.64),k)
  }
 }else if(v&&v.h>0){
   hurt(v,q.damage);spray(v.x,q.ey,'#f7c276',8);if(k==='melee')sfx(p.a?'clash':'hit')
 }
}
function turn(dt){
 const b=state;b.time+=dt;
 for(const u of b.army)if(u.dead)u.dead-=dt;
 b.army=b.army.filter(u=>u.h>0||u.dead>0);
 if(b.result){b.ending-=dt;if(b.ending<=0&&!modal)show('result');return}
 for(let x of b.bases)x.flash-=dt;
 for(let i=0;i<4;i++)b.cool[i]=Math.max(0,b.cool[i]-dt);
 if(b.warning>0){b.warning-=dt;if(b.warning<=0){clearField();if(b.queued){b.queued--;alertStrike()}}}
 if(b.result)return;
 wave(dt);
 if(p.auto){
  const order=[1,0,3,2,1,3,2,1],i=order[b.autoStep%order.length];
  if(!p.owned[i]||(!i&&count(0)>=3)||buy(i,true))b.autoStep++
 }
 for(const u of b.army){
  if(u.h<=0||b.result)continue;
  u.flash-=dt;u.attack-=dt;u.cool-=dt;u.slow-=dt;u.phase+=dt*(u.slow>0?5:10);
  if(!u.i){mine(u,dt);continue}
  if(u.burn>0){const before=u.burn;u.burn-=dt;if(Math.floor(before)!==Math.floor(u.burn))hurt(u,u.dot,'dot');if(!u.h)continue}
  let v=b.bases[u.s===1?1:0],dist=Math.abs(v.x-u.x);
  for(let t of b.army)if(t.s!==u.s&&t.h>0&&t.i&&Math.abs(t.x-u.x)<dist){v=t;dist=Math.abs(t.x-u.x)}
  const reach=range(u.i,ageOf(u.s))+(v.base?18:0);
  u.walk=dist>reach&&u.attack<.13;
  if(u.walk){
    let step=[0,55,82,45][u.i]*(u.slow>0?.38:1)*dt;
    for(let t of b.army)if(t!==u&&t.h>0&&u.s===t.s&&t.i&&t.walk&&Math.abs(t.y-u.y)<15&&(t.x-u.x)*u.s>0&&(t.x-u.x)*u.s<40)step*=.68;
    u.x+=u.s*Math.min(step,dist-reach)
  }else if(u.cool<=0&&dist<=reach)strike(u,v)
 }
 for(let q of b.shots){
   const v=q.target<2?b.bases[q.target]:b.army.find(u=>u.id===q.target);
   if(v?.h>0){q.end=v.x;q.ey=v.y-36}
   q.life-=dt;if(q.life<=0)impact(q,v)
 }
 b.shots=b.shots.filter(q=>q.life>0);
}
function advance(){
 if(state.result!==1||p.done||!state.box?.claimed)return;
 p.n++;
 if(p.n>=p.nextEnemy&&p.enemy<14){
  p.enemy++;p.nextEnemy=p.n+5+Math.floor(rnd()*11)
 }
 closePanel();reset()
}
function rebirth(){
 if(!p.done||!state.box?.claimed||p.a!==14)return;
 let {best,r,auto}=p;p={...fresh(r+1),auto,best};closePanel();reset();notice('重生成功 · 成长倍率 ×'+(1n<<BigInt(p.r)))
}
