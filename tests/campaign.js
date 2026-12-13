let sim=(secs)=>{for(let j=0;j<secs*30&&!state.result;j++)turn(1/30)};
reset();assert.equal(p.g,0);assert.equal(state.army.length,3);sim(5);assert.equal(p.g,100);
assert(buy(1));assert(!buy(1));sim(5);assert(p.g>=100);
for(let a=0;a<14;a++){
 p={...fresh(),a,auto:true};reset();sim(200);
 console.log('first',a,state.result,~~state.time,p.g,state.kills);assert.equal(state.result,1);
 const gain=state.reward;assert.equal(gain,50);advance();assert.equal(p.n,2);
 p={...fresh(),a,n:100,auto:true,g:2000,lv:[10,10,10,10,10]};reset();sim(250);
 console.log('last',a,state.result,~~state.time,p.g,state.kills);assert.equal(state.result,1);
 if(a===13){assert(p.done);rebirth();assert.equal(p.r,1);assert.equal(p.n,1)}
 else{advance();assert.equal(p.a,a+1);assert.equal(p.n,1)}
}
p=fresh();reset();sim(240);assert.equal(state.result,-1);
const b=state;trial(5,35,0);for(let i=0;i<42;i++)unit(1,-1);clearField();assert.equal(state.army.filter(x=>x.s<0&&x.h>0).length,0);assert(Math.abs(state.bases[1].h/state.bases[1].max-.2)<.001);leaveTrial();assert.equal(state,b);
assert.equal(Array.from({length:100},(_,i)=>special(i)).filter(x=>x==='ultimate').length,1);
for(let a=0;a<14;a++)for(let n=1;n<=100;n++){
 p={...fresh(),a,n};reset();assert.equal(level(),a*100+n);assert(Number.isFinite(state.bases[1].h));
}
console.log('All OK');
for(let r of [0,1,5,110,325,333]){
 for(let a of [0,8,12,13]){p={...fresh(r),a};reset();assert(!format(1500).includes('Infinity'))}
}
assert.equal(scale,G);
assert(format(1500).includes('古戈尔普勒克斯'));
assert.equal(format(1,100n),'1古戈尔');
assert.equal(format(1,4n),'1万');
assert.equal(format(150,0n),'150');
p={...fresh(),a:8};reset();
let first=state.army[1];
hurt(first,100,'ice');assert.equal(first.slow,3);assert.equal(first.max-first.h,66);
hurt(first,20,'fire');assert(first.burn>0);
console.log("Full campaign test with purchases");
p=fresh();p.auto=true;reset();
let elapsed=0,loss=0;
for(let j=1;j<=1400;j++){
 let attempts=0;
 while(++attempts<=6){
  if(attempts>1)reset();
  for(let k=0;k<2700&&!state.result;k++){
    if(k%30===0&&p.g>300){
     for(let i of [0,1,3,2,4])if(p.lv[i]<12&&p.g>upcost(i)+200)upgrade(i)
    }
    turn(1/15);
  }
  elapsed+=state.time;
  if(state.result===1)break;
  loss++;
 }
 if(state.result!==1)throw new Error('blocked at '+j);
 if(!(j%100))console.log(j,~~elapsed,loss,p.lv,p.g);
 if(j!==1400)advance();
}
if(!p.done)throw new Error('Not done');
rebirth();console.log('rebirth',p.r,p.g,level(),p.best)
assert.equal(p.r,1);
assert.equal(p.g,0);
assert.equal(level(),1);
assert(BigInt(p.best)>=100n)
