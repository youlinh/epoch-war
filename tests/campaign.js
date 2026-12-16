const sim=secs=>{for(let j=0;j<secs*30&&!state.result;j++)turn(1/30)};
reset();assert.equal(p.g,0);assert(!p.owned[2]&&!p.owned[3]);sim(5);assert.equal(p.g,100);assert(!buy(3));
unlock(3);assert.equal(p.g,0);assert(p.owned[3]);assert(!p.owned[2]);
p={...fresh(),g:600};reset();unlock(2);assert(p.owned[2]);assert(!p.owned[3]);assert.equal(p.g,0);
assert.equal(upcost(2),1800);p.g=1800;upgrade(2);assert.equal(p.g,0);assert.equal(upcost(2),5400);
p.g=700;unlock(2);assert.equal(p.g,700);unlock(3);assert.equal(p.g,600);
p.g=1e7;for(let j=0;j<18;j++)upgrade(1);assert.equal(p.lv[1],18);
assert.equal(ages.length,15);assert.equal(ages[13][0],'所有宇宙');assert.equal(ages[14][0],'元素宇宙');
p=fresh();reset();evolve();assert.equal(level(),1);
for(let k=1;k<15;k++){
 p.g=fees[k];evolve();assert.equal(p.g,0);
 if(extra(k)){assert.equal(level(),k);assert.equal(p.deposit,fees[k]);p.g=extra(k)-1;evolve();assert.equal(level(),k);p.g++;evolve();assert.equal(p.g,0)}
 assert.equal(level(),k+1);assert.equal(p.n,1);assert.equal(p.deposit,0)
}
assert.deepEqual([100,99,50,49].map(h=>starsFor({h,max:100})),[3,2,2,1]);
for(const [stars,start,end] of [[1,1,16],[2,60,240],[3,100,200]]){
 const low=makeBox(stars);openBox(low,()=>0);assert.equal(total(low),start);assert(!openBox(low));
 const high=makeBox(stars);openBox(high,()=>.999);assert.equal(total(high),end);assert.equal(mustRoll(high),end>190)
}
for(const [first,second,expect] of [[.85,null,190],[.999,.999,200],[.999,0,100],[.95,.21,120]]){
 p=fresh();reset();hurt(state.bases[1],1000000);assert(!claim());openBox(state.box,()=>first);
 if(second!==null){assert(!claim());assert(mustRoll(state.box));state=JSON.parse(JSON.stringify(state));openBox(state.box,()=>second)}
 assert(!mustRoll(state.box));assert(!openBox(state.box));assert(claim());assert(!claim());assert.equal(p.g,expect*10000);
 advance();assert.equal(p.n,2)
}
const old={p:{...fresh(),n:1,a:7,g:7600,lv:[1,2,1,0,0]}};
const mapped=migrate(old).p;assert.equal(mapped.g,7600);assert.equal(mapped.n,151);assert.equal(mapped.a,7);
p={...fresh(),auto:true};reset();sim(400);console.log("Start",state.result,state.time,p.g);assert.equal(state.result,1);
for(let a=0;a<15;a++){
 p={...fresh(),a,auto:true,g:5000,enemy:14-a,lv:[2,9,4,4,2],owned:Array(5).fill(true)};reset();sim(220);assert.equal(state.result,1);
}
console.log("Campaign");
p={...fresh(),auto:true};reset();
for(let j=1;j<=300;j++){
 assert.equal(p.n,j);sim(200);
 if(state.result!==1)throw new Error('Failed at '+j+' '+JSON.stringify(p));
 openBox(state.box,()=>.55);claim();
 if(j===1){unlock(3);unlock(2)}
 if(j%9===0&&p.a<14){evolve();if(p.deposit)evolve()}
 for(let i of [0,1,3,2,4])if(p.lv[i]<Math.min(12,1+Math.floor(j/8))&&p.g>upcost(i)+50000)upgrade(i);
 if(j!==300)advance()
}
assert.equal(p.a,14);assert.equal(p.enemy,14);assert(p.done);assert.equal(p.victories,300);
rebirth();assert.equal(p.r,1);assert.equal(p.n,1);assert.equal(p.g,0);assert(!p.owned[2]);console.log("All OK");
