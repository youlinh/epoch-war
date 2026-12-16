'use strict';
const icons={
 book:'M12 6Q8 3 2 5V19Q8 17 12 20Q16 17 22 19V5Q16 3 12 6V20',
 box:'M2 7H22V11H2ZM4 11V21H20V11M12 7C0 7 8-4 12 7C16-4 24 7 12 7V21',
 sound:'M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 5Q25 12 19 19',
 mute:'M3 9H7L12 5V19L7 15H3ZM16 9L22 15M22 9L16 15',
 pause:'M6 4H9V20H6ZM15 4H18V20H15Z',play:'M6 4L20 12L6 20Z',
 full:'M3 9V3H9M15 3H21V9M3 15V21H9M15 21H21V15',
 fit:'M4 9H9V4M15 4V9H20M4 15H9V20M20 15H15V20',
 plus:'M4 12H20M12 4V20',minus:'M4 12H20',speed:'M3 5L12 12L3 19ZM12 5L21 12L12 19Z',close:'M5 5L19 19M5 19L19 5'
};
const icon=n=>'<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="'+(['speed','pause','play'].includes(n)?'currentColor':'none')+'"><path d="'+icons[n]+'"/></svg>';
document.querySelectorAll('[data-i]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.i)));
$('meters').innerHTML=[0,1].map(i=>`<div class="meter"><img src="img/ic0-${i*2}.webp"><div><label>${i?'敌方':'我方'}基地<small id="h${i}"></small></label><div class="bar"><i id="life${i}"></i></div></div></div>`).join('');
let toast;
function notice(t){$('notice').textContent=t;$('notice').className='show';clearTimeout(toast);toast=setTimeout(()=>$('notice').className='',2000)}
const portrait=i=>'img/'+(p.a?'u'+art(p.a)+'-':'c')+i+'.webp';
function build(){
 $('epoch').textContent=ages[p.a][0];$('stage').textContent='第 '+p.n+' / 300 关';
 $('rank').textContent='时代 '+level();
 $('mult').textContent='重生 ×'+(p.r>13?'2^'+p.r:String(1n<<BigInt(p.r)));
 $('meters').children[1].querySelector('label').firstChild.nodeValue='敌方 · '+ages[p.enemy][0];
 $('meters').children[1].querySelector('label').dataset.enemy='敌方 '+(p.enemy+1)+' 级';
 $('meters').children[1].title='敌方 · 第 '+(p.enemy+1)+' 时代 · '+ages[p.enemy][0];
 $('cards').innerHTML=cost.map((v,i)=>`<button data-buy="${i}" class="${p.owned[i]?'':'locked'}" title="${nameOf(i)} · ${['自动采集','前排','突击','远程支援'][i]} · 冷却 ${cd[i]} 秒"><img class="portrait ${p.a?'unit':''}" style="${i===3&&p.a===14&&p.ice?'filter:hue-rotate(175deg)':''}" src="${portrait(i)}"><kbd>${i+1}</kbd><b class="${nameOf(i).length>4?'long':''}">${nameOf(i)}</b><span class="price"><img src="img/ic0-1.webp">${p.owned[i]?v:'解锁 '+unlockCost[i]}</span><span class="cool"></span></button>`).join('');
 $('extras').innerHTML=p.a===14?'<button id="element">切换为'+(p.ice?'火':'冰')+'元素</button><button id="counter">元素克制</button>':'';
 if($('element'))$('element').onclick=()=>{p.ice=!p.ice;build();notice('新招募的远程单位为'+nameOf(3))};
 if($('counter'))$('counter').onclick=()=>show('rules');
 dirty=true;sync()
}
function sync(){
 if(dirty){
  $('coins').textContent=p.g>=100000?Math.floor(p.g/100)/100+'万':coins(p.g);$('bank').title=coins(p.g)+' 金币';
  $('bank').style.fontSize=$('coins').textContent.length>8?'1em':'';
  $('auto').classList.toggle('on',p.auto);$('auto').setAttribute('aria-pressed',p.auto);
  $('speed').innerHTML=icon('speed')+speed+'×';
  $('pause').innerHTML=icon(paused?'play':'pause');$('pause').title=paused?'继续':'暂停';
  $('sound').innerHTML=icon(mute?'mute':'sound');$('sound').title=mute?'开启声音':'关闭声音';
  dirty=false
 }
 for(let i=0;i<4;i++){
  const el=$('cards').children[i];el.classList.toggle('ready',p.owned[i]&&state.cool[i]<=0&&p.g>=cost[i]);
  el.lastChild.style.height=state.cool[i]/cd[i]*100+'%';
  if(i<2){
   let base=state.bases[i],label=format(base.h)+' / '+format(base.max);
   $('h'+i).textContent=label.length>(W<600?10:19)?(base.h/base.max*100).toFixed(1)+'%':label;
   $('h'+i).title=label;$('life'+i).style.width=base.h/base.max*100+'%'
  }
 }
 $('alarm').hidden=!(state.warning>0);if(state.warning>0)$('alarm').textContent='防空警报 · 东风-5C';
}
function closePanel(){modal='';$('mask').hidden=true;dirty=true;save()}
const button=(label,act,primary=true)=>`<button class="${primary?'primary':'minor'}" data-act="${act}">${label}</button>`;
const actions=(...args)=>'<div class="actions">'+args.join('')+'</div>';
let practice=makeBox(3);
function rewardView(box,demo){
 if(box.legacy)return '<h3>已通关 · 旧存档已保留</h3>'+actions(button('开启重生','reb'));
 const n=box.stars,x=box.rolls.at(-1),sum=total(box),again=mustRoll(box),has=!!box.rolls.length;
 const base=[0,1,60,100][n];
 const stars=[1,2,3].map(i=>'<span class="'+(i<=n?'lit':'')+'">★</span>').join('');
 const result=has?base+'万 '+(n===3?'+ '+x+'万':'× '+x)+' = '+sum+'万':'基础奖励 '+base+'万金币';
 const hint=again?'超过 190 万，重抽一次。下次抽到多少都能领。':box.rolls.length===2?'第二次结果直接领取，不再重抽。':has?'没超过 190 万，直接领取。':['','开出 1 到 16 倍','开出 1 到 4 倍','加 0 到 100 万，每次相差 10 万'][n];
 const picks=demo?'<div class="tabs">'+[1,2,3].map(i=>button(i+' 星','star'+i,i===n)).join('')+'</div>':'';
 const next=demo?button('再试一次','star'+n):p.done?(p.a===14?button('开启重生','reb'):button('再战第 300 关','retry')):button('第 '+(p.n+1)+' 关','next');
 const click=again?'重抽一次':has?'领取 '+sum+' 万':'打开盲盒';
 const cta=box.claimed?actions(demo?'':button('升级商店','up',false)+button('时代进化','evo',false),next):actions(button(click,has&&!again?'take':'roll'));
 return picks+'<section class="loot"><div class="stars">'+stars+'</div><button class="chest '+(has?'opened':'')+'" data-act="'+(box.claimed?'':has&&!again?'take':'roll')+'" aria-label="'+(box.claimed?'已领取':click)+'" '+(box.claimed?'disabled':'')+'><i></i><b>✦</b></button><div class="sum">'+result+'</div><div class="hint">'+(box.claimed?(demo?'试玩结束，金币不计入战役。':'已领取 · 现在有 '+coins(p.g)+' 金币'):hint)+'</div></section>'+cta+
 (demo?'<p class="sub">试玩不花金币，也不增加余额。第一次超过 190 万才重抽，第二次都能领。</p>':'')
}
function show(type){
 const switched=type!==modal;modal=type;$('mask').hidden=false;$('close').hidden=type==='result';$('notice').className='';
 let title='',html='',won=state.result===1;
 switch(type){
 case 'rules':
  title='宇宙数字进化战';
  html=`<h3>${ages[p.a][0]} · 第 ${p.n} 关</h3><p>守住左边的基地，打败右边的敌人。矿工每趟运回 ${coins(income())} 金币。点「自动招兵」可以让小兵自己出发。</p>
  <p>一共 300 关。点「升级商店」解锁兵种或强化，点「时代进化」花金币升到下一个时代。敌方现在是${ages[p.enemy][0]}，每过 5 到 15 关进化一次，最高 15 级。</p>
  <h3>过关开盲盒</h3><p>基地完好得三星，剩一半或更多得两星，不到一半得一星。第一次超过 190 万才重抽，第二次都能领。</p>`+
  (p.a===5?'<h3>现代炮手</h3><p>每次攻击有 1% 概率触发东风-5C，清除全部在场敌军并扣除敌方基地最大耐久的 80%。另有 4% 概率产生范围核爆。</p>':'')+
  (p.a===14?'<h3>元素相克 · 2.4 倍伤害</h3><p>土克雷，雷克冰，冰克火，火克土。土巨像减伤 34%，雷行者最多连锁 3 人，火焰持续灼烧，冰霜令敌军减速 3 秒。切换元素仅影响新招募的元素使。</p>':'')+
  '<p>点击顶部时代名称可随时查看说明。数字键 1 至 4 招募，空格暂停。可拖动战场、双指或滚轮缩放，双击复位。进度在当前浏览器自动保存。</p>'+actions(button('继续战斗','resume'));break;
 case 'up':
  title='升级商店';
  html='<div class="balance">可用金币 <strong>'+coins(p.g)+'</strong></div><p class="sub">先解锁，再回战场花金币招兵。换时代也保留强化。</p>'+[1,3,2,0,4].map(i=>{
    const v=p.lv[i],z=stat(i,1),owned=p.owned[i],bill=owned?upcost(i):unlockCost[i];
    const hint=i===0?'每趟 '+coins(income())+' 金币':i===4?'基地耐久 '+format(state.bases[0].max):['','前排','突击','远程'][i]+' · 攻击 '+format(z.atk)+' · 生命 '+format(z.max);
    return `<div class="item"><img src="img/u${art(p.a)}-${i}.webp"><div><b>${i===4?ages[p.a][5]:nameOf(i)} ${owned?'· '+(v+1)+' 级':''}</b><small>${hint}</small></div>${button((owned?'升级 ':'解锁 ')+coins(bill),(owned?'boost':'unlock')+i,p.g>=bill)}</div>`
  }).join('')+actions(button(state.result?'返回结算':'返回战场','close',false),button('时代进化','evo'));break;
 case 'evo':{
  title='时代进化 · '+(p.a+1)+' / 15';
  const a=p.a+1,added=extra(a);
  const action=p.a===14?'<h3>元素宇宙 · 已到最高时代</h3>':`<h3>第 ${a+1} 级 · ${ages[a][0]}</h3><p>${added?(p.deposit?'已交 '+coins(p.deposit)+'，再交 '+coins(added)+' 就能进化。':'分两次交 '+coins(fees[a])+' 和 '+coins(added)+'，交齐才进化。'):'花 '+coins(price())+' 金币，保留你的兵种和等级。'}</p>${button((p.deposit?'补交并进化 ':added?'先交 ':'进化 ')+coins(price()),'pay',p.g>=price())}`;
  html='<div class="balance">可用金币 <strong>'+coins(p.g)+'</strong></div><div class="evolution">'+action+'</div>'+actions(button(state.result?'返回结算':'返回战场','close',false),button('升级商店','up',false))+'<div class="ages">'+ages.map((v,i)=>`<div class="choice ${i===p.a?'chosen':''}" style="background-image:url(img/b${art(i)}.webp)"><b>${i+1} · ${v[0]}</b><small>${i===0?'开局赠送 · 价值 1,500':i===p.a?'当前时代':i<p.a?'已完成':coins(fees[i]+extra(i))+' 金币'}</small></div>`).join('')+'</div>';break}
 case 'reb':
  title='指数重生';
  html=`<h3>第 ${p.r+1} 周目 · 第 ${p.n} / 300 关</h3><p>进化到第 15 级元素宇宙并通过第 300 关后，可以重生。重生会重置金币、兵种和关卡，保留数字图鉴，成长指数翻倍。</p>`+actions(p.done&&p.a===14&&state.box?.claimed?button('确认重生','again'):button('返回','close'));break;
 case 'box':
  title='盲盒试玩';html=rewardView(practice,true);break;
 case 'book':{
  title='数字图鉴';let tiers=[];
  for(let i=0;i<units.length;i++)for(let j=0;j<4;j++)tiers.push({e:BigInt(i*4+j),n:((['','十','百','千'][j]+units[i])||'个')});
  tiers.push({n:'古戈尔',e:100n},{n:'古戈尔普勒克斯',e:G});
  let top=tiers.filter(t=>t.e<=seen).at(-1);
  html=`<p>战役最高量级　<strong>${top.n}</strong>　·　记录部队战力与基地耐久的量级</p><div class="numbers">${tiers.map(t=>`<div class="${t===top?'chosen ':t.e<=seen?'passed ':''}${t.e>=100n?'big':''}">${t.n}<small>10<sup>${t.e===G?'10<sup>100</sup>':t.e}</sup></small></div>`).join('')}</div><p>全仕祥又称全士详。古戈尔是 1 后面有 100 个零，古戈尔普勒克斯是 1 后面有一个古戈尔个零。</p>`;break}
 case 'result':
  title='第 '+p.n+' 关 · '+(won?(state.box.claimed?'胜利':'通关盲盒'):'基地失守');
  html=won?rewardView(state.box,false):'<p>金币和升级都保留了。可以先升级小兵，或者打开自动招兵再试一次。</p>'+actions(button('升级商店','up',false),button('再战一次','retry'));break
 }
 document.querySelector('h2').textContent=title;$('content').innerHTML=html;
 if(switched||type==='evo')$('content').scrollTop=0;
 if(type==='book')$('content').querySelector('.chosen')?.scrollIntoView({block:'center'})
}
function dismiss(){if(state.result)show('result');else closePanel()}
$('content').onclick=e=>{
 let el=e.target.closest('button');if(!el)return;
 let act=el.dataset.act;if(!act)return;
 if(act.startsWith('boost'))return upgrade(Number(act.slice(-1)));
 if(act.startsWith('unlock'))return unlock(Number(act.slice(-1)));
 if(act.startsWith('star')){practice=makeBox(+act.slice(-1));return show('box')}
 if(act==='roll'||act==='take'){
   const demo=modal==='box',box=demo?practice:state.box;
   if(act==='roll'){if(openBox(box))sfx('gold')}
   else if(demo){box.claimed=true;sfx('gold')}else claim();
   save();show(modal);return
 }
 if(act==='pay')return evolve();
 if(['up','evo','reb'].includes(act))return show(act);
 if(act==='close')dismiss();
 if(act==='resume'){paused=false;dismiss()}
 if(act==='next')advance();
 if(act==='again')rebirth();
 if(act==='retry'){p.done=false;closePanel();reset()}
};
$('close').onclick=dismiss;$('mask').onclick=e=>{if(e.target===$('mask'))dismiss()};
for(let n of ['up','evo','reb','box','book'])$(n).onclick=()=>show(n);
$('title').onclick=()=>show('rules');
$('auto').onclick=()=>{p.auto=!p.auto;dirty=true;save()};
$('pause').onclick=()=>{if(!state.result){paused=!paused;dirty=true;notice(paused?'已暂停 · 点击播放继续':'战斗继续')}};
$('sound').onclick=()=>{mute=!mute;initSound();if(master)master.gain.value=mute?0:.36;dirty=true;save();if(!mute)sfx('gold')};
$('speed').onclick=()=>{speed=speed===4?1:speed*2;dirty=true;save()};
$('plus').onclick=()=>changeZoom(zoom+.25);$('minus').onclick=()=>changeZoom(zoom-.25);$('fit').onclick=()=>changeZoom(1);
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await $('game').requestFullscreen()}catch{notice('当前浏览器不支持全屏，可横屏游玩')}};
$('cards').onclick=e=>{const el=e.target.closest('button');if(el){if(paused)return notice('请先继续战斗');buy(+el.dataset.buy)}};
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&modal)return dismiss();
 if(modal||e.repeat)return;
 initSound();
 if(e.code==='Space'){e.preventDefault();$('pause').click()}
 if(['1','2','3','4'].includes(e.key))buy(+e.key-1);
});
window.addEventListener('pointerdown',e=>{initSound();if(e.target.closest('button'))sfx('click')},true);
window.addEventListener('pagehide',save);
document.addEventListener('visibilitychange',()=>{if(document.hidden)save();lastTime=performance.now()});
reset(stored?.state);
if(state.result)show('result');
else if(p.legacy){notice('旧进度已按比例换到 300 关，金币和强化保留');p.legacy=false;save()}
else if(!stored)notice('矿工会自动挖矿，点「自动招兵」开始进攻');
setInterval(save,2400);
let lastTime=performance.now(),lastSync=0,lastPaint=0;
function animate(now){
 let dt=clamp((now-lastTime)/1000,0,.1);lastTime=now;
 if(paused||modal||document.hidden||!atlas['b'+art(p.a)]?.naturalWidth)dt=0;
 dt*=speed;
 for(let rem=dt;rem>0;rem-=1/60)turn(Math.min(rem,1/60));
 if(dt||dirty||now-lastPaint>220){render(dt);lastPaint=now}
 if(dirty||now-lastSync>75){sync();lastSync=now}
 requestAnimationFrame(animate)
}
requestAnimationFrame(animate);
