'use strict';
const icons={
 book:'M12 6Q8 3 2 5V19Q8 17 12 20Q16 17 22 19V5Q16 3 12 6V20',
 map:'M2 6L9 3L15 6L22 3V18L15 21L9 18L2 21ZM9 3V18M15 6V21',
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
const portrait=i=>'img/'+(p.a?'u'+p.a+'-':'c')+i+'.webp';
function build(){
 $('epoch').textContent=ages[p.a][0];$('stage').textContent=(sandbox?'体验 ':'第 ')+p.n+' / 100 关';
 $('rank').textContent='Lv. '+level();
 let multi=1n<<BigInt(p.r);
 $('mult').textContent='重生 ×'+(p.r>13?'2^'+p.r:String(multi));
 $('free').innerHTML=icon('map')+(sandbox?'体验中':'自由选关');$('free').classList.toggle('on',sandbox);
 $('cards').innerHTML=cost.map((v,i)=>`<button data-buy="${i}" title="${nameOf(i)} · ${['自动采集','前排','突击','远程支援'][i]} · 冷却 ${cd[i]} 秒"><img class="portrait ${p.a?'unit':''}" style="${i===3&&p.a===8&&p.ice?'filter:hue-rotate(175deg)':''}" src="${portrait(i)}"><kbd>${i+1}</kbd><b class="${nameOf(i).length>4?'long':''}">${nameOf(i)}</b><span class="price"><img src="img/ic0-1.webp">${format(v)}</span><span class="cool"></span></button>`).join('');
 $('extras').innerHTML=(sandbox?'<button id="back">返回战役</button>':'')+(p.a===5&&sandbox?'<button id="demo">东风-5C 演示</button>':p.a===8?'<button id="element">切换为'+(p.ice?'火':'冰')+'元素</button><button id="counter">元素克制</button>':'');
 if($('back'))$('back').onclick=leaveTrial;
 if($('demo'))$('demo').onclick=()=>{if(!paused)alertStrike();else notice('请先继续战斗')};
 if($('element'))$('element').onclick=()=>{p.ice=!p.ice;build();notice('新招募的远程单位为'+nameOf(3))};
 if($('counter'))$('counter').onclick=()=>show('rules');
 dirty=true;sync()
}
function sync(){
 if(dirty){
  $('game').classList.toggle('huge',format(350).length>7);$('coins').textContent=format(p.g);$('bank').style.fontSize=format(p.g).length>8?'1em':'';
  $('auto').classList.toggle('on',p.auto);$('auto').setAttribute('aria-pressed',p.auto);
  $('speed').innerHTML=icon('speed')+speed+'×';
  $('pause').innerHTML=icon(paused?'play':'pause');$('pause').title=paused?'继续':'暂停';
  $('sound').innerHTML=icon(mute?'mute':'sound');$('sound').title=mute?'开启声音':'关闭声音';
  dirty=false
 }
 for(let i=0;i<4;i++){
  const el=$('cards').children[i];el.classList.toggle('ready',state.cool[i]<=0&&p.g>=cost[i]);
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
let pick=0,stagePick=1,cyclePick=0;
function show(type){
 modal=type;$('mask').hidden=false;$('close').hidden=type==='result';$('notice').className='';
 let title='',html='',last=p.n===100,won=state.result===1;
 switch(type){
 case 'rules':
  title='宇宙数字进化战';
  html=`<h3>${ages[p.a][0]} · 第 ${p.n} 关</h3><p>守住左侧的${ages[p.a][5]}，摧毁右侧敌方基地。采集单位会自动运回金币，每趟 +${format(income())}。先增加采集人手，再搭配前排、突击与远程部队。</p>
  <p>每个时代 100 关，第 6 关起出现突击兵，第 12 关起出现远程兵。每逢第 10 关，敌方基地加固。跨时代后解锁新兵种，重置强化，保留原有金币的十分之一作为新时代的启动资金，至少 300 个新单位。</p>`+
  (p.a===5?'<h3>现代炮手</h3><p>每次攻击有 1% 概率触发东风-5C，清除全部在场敌军并扣除敌方基地最大耐久的 80%。另有 4% 概率产生范围核爆。</p>':'')+
  (p.a===8?'<h3>元素相克 · 2.4 倍伤害</h3><p>土克雷，雷克冰，冰克火，火克土。土巨像减伤 34%，雷行者最多连锁 3 人，火焰持续灼烧，冰霜令敌军减速 3 秒。切换元素仅影响新招募的元素使。</p>':'')+
  '<p>点击顶部时代名称可随时查看说明。数字键 1 至 4 招募，空格暂停。可拖动战场、双指或滚轮缩放，双击复位。进度在当前浏览器自动保存。</p>'+actions(button('继续战斗','resume'));break;
 case 'up':
  title='战场升级';
  html='<p>可用金币　<strong>'+format(p.g)+'</strong>　·　部队战力　<strong>'+format(power())+'</strong>　·　强化上限 12 级</p>'+p.lv.map((v,i)=>{
    let z=stat(i,1),hint=i===0?'每趟 '+format(income())+' · 提高采集速度':i===4?'最大耐久 '+format(state.bases[0].max)+' · 立即恢复 '+format(375):'攻击 '+format(z.atk)+'　生命 '+format(z.max);
    return `<div class="item"><img src="img/u${p.a}-${i}.webp"><div><b>${i===4?ages[p.a][5]:nameOf(i)} · Lv.${v}</b><small>${hint}</small></div>${v<12?button('升级 · '+format(upcost(i)),'boost'+i,p.g>=upcost(i)):'已满级'}</div>`
  }).join('')+actions(button('返回战场','close',false));break;
 case 'evo':
  title='时代进化';
  html=`<p>第 ${p.a+1} / 14 时代 · 已完成 ${p.n-1+(won?1:0)} / 100 关。通过第 100 关后即可${p.a===13?'开启重生':'进化至'+ages[p.a+1][0]}。</p><div class="ages">${ages.map((a,i)=>`<div class="choice ${i===p.a?'chosen':''}" style="background-image:url(img/b${i}.webp)">${i+1}　${a[0]}</div>`).join('')}</div>`+actions(button('自由选关','free',false),button('继续战斗','resume'));break;
 case 'reb':
  title='指数重生';
  html=`<h3>第 ${p.r+1} 周目 · 等级 ${level()} / 1400</h3><p>通关第 14 个时代的最后一关后可以重生。关卡、金币与兵种强化归零，数字图鉴保留历史最高纪录。</p><p>每次重生都会让成长指数翻倍，敌军强度也会提升。当前成长倍率为 2<sup>${p.r}</sup>，下个周目为 2<sup>${p.r+1}</sup>。</p>`+actions(p.done?button('确认重生','again'):button('继续战斗','resume'));break;
 case 'free':
  pick=p.a;stagePick=p.n;cyclePick=p.r;title='自由选关';
  html=`<p>独立试玩，起始资金为本时代的 5,000 金币。随时可返回战役。</p><div class="ages">${ages.map((a,i)=>`<button class="choice ${i===pick?'chosen':''}" data-age="${i}" style="background-image:url(img/b${i}.webp)">${a[0]}</button>`).join('')}</div>
  <div class="item"><label for="step">关卡</label><input id="step" type="range" min="1" max="100" value="${stagePick}"><output id="num">${stagePick} / 100</output></div>
  <div class="item"><label for="cycle">重生次数</label><input id="cycle" type="range" min="0" max="333" value="${Math.min(333,p.r)}"><output id="cycleNum">${p.r} 次</output></div>
  ${actions(sandbox?button('返回战役','back',false):button('取消','close',false),button('进入体验','trial'))}`;break;
 case 'book':{
  title='数字图鉴';let tiers=[];
  for(let i=0;i<units.length;i++)for(let j=0;j<4;j++)tiers.push({e:BigInt(i*4+j),n:((['','十','百','千'][j]+units[i])||'个')});
  tiers.push({n:'古戈尔',e:100n},{n:'古戈尔普勒克斯',e:G});
  let top=tiers.filter(t=>t.e<=seen).at(-1);
  html=`<p>${sandbox?'体验':'战役'}最高量级　<strong>${top.n}</strong>　·　按金币、部队战力与基地耐久记录</p><div class="numbers">${tiers.map(t=>`<div class="${t===top?'chosen ':t.e<=seen?'passed ':''}${t.e>=100n?'big':''}">${t.n}<small>10<sup>${t.e===G?'10<sup>100</sup>':t.e}</sup></small></div>`).join('')}</div><p>全仕祥又称全士详。古戈尔是 1 后面有 100 个零，古戈尔普勒克斯是 1 后面有一个古戈尔个零。</p>`;break}
 case 'result':
  title=won?p.done?'全宇宙征服':last?'时代征服':'战斗胜利':'基地失守';
  html=`<h3>${ages[p.a][0]} · 第 ${p.n} 关</h3><p>击败 ${state.kills} 名敌军　·　战斗用时 ${Math.ceil(state.time)} 秒</p><p>${won?'通关奖励　+'+format(state.reward)+' 金币':'本关金币与强化已保留。可以增加采集人手，优先部署前排保护远程部队。'}</p>`+
  actions(sandbox?button('返回战役','back',false):'',button('自由选关','free',false),won?p.done?button('重生 · 开启下一周目','again'):button(last?'进化至'+ages[p.a+1][0]:'进入第 '+(p.n+1)+' 关','next'):button('再战一次','retry'));break
 }
 document.querySelector('h2').textContent=title;$('content').innerHTML=html;
 if(type==='free'){
   $('step').oninput=e=>{stagePick=+e.target.value;$('num').textContent=stagePick+' / 100'};
   $('cycle').oninput=e=>{cyclePick=+e.target.value;$('cycleNum').textContent=cyclePick+' 次'}
 }
 if(type==='book')$('content').querySelector('.chosen')?.scrollIntoView({block:'center'})
}
function dismiss(){if(state.result)show('result');else closePanel()}
$('content').onclick=e=>{
 let el=e.target.closest('button');if(!el)return;
 if(el.hasAttribute('data-age')){
  pick=+el.dataset.age;document.querySelectorAll('[data-age]').forEach((b,i)=>b.classList.toggle('chosen',i===pick));return
 }
 let act=el.dataset.act;
 if(act.startsWith('boost'))return upgrade(Number(act.slice(-1)));
 if(act==='free')show('free');
 if(act==='close')dismiss();
 if(act==='resume'){paused=false;dismiss()}
 if(act==='trial')trial(pick,stagePick,cyclePick);
 if(act==='back')leaveTrial();
 if(act==='next')advance();
 if(act==='again')rebirth();
 if(act==='retry'){closePanel();reset()}
};
$('close').onclick=dismiss;$('mask').onclick=e=>{if(e.target===$('mask'))dismiss()};
for(let n of ['up','evo','reb','free','book'])$(n).onclick=()=>show(n);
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
setInterval(save,2400);
let lastTime=performance.now(),lastSync=0,lastPaint=0;
function animate(now){
 let dt=clamp((now-lastTime)/1000,0,.1);lastTime=now;
 if(paused||modal||document.hidden||!atlas['b'+p.a]?.naturalWidth)dt=0;
 dt*=speed;
 for(let rem=dt;rem>0;rem-=1/60)turn(Math.min(rem,1/60));
 if(dt||dirty||now-lastPaint>220){render(dt);lastPaint=now}
 if(dirty||now-lastSync>75){sync();lastSync=now}
 requestAnimationFrame(animate)
}
requestAnimationFrame(animate);
