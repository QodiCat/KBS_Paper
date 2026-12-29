const assert=require('assert')
const old=s(341,361).split('\n').filter(x=>x.includes('&')).map(x=>x.match(/\d+\.\d+/g))
const eq=(x,y)=>assert(Math.abs(x-y)<0.0001,[x,y])
for(const [j,p] of [b,a].entries())p.filter(x=>x[1]).forEach((r,i)=>r.slice(1).forEach((v,k)=>eq(parseFloat(v.match(/\d+\.\d+/)[0]),old[i][2*k+j])))
const n=r=>r.map(x=>parseFloat(x.replace('−','-')))
for(const r of bwt.map(n))eq(r.slice(1,5).reduce((a,b)=>a+b)/4,r[5])
for(const [i,r] of joint.map(n).entries()){
const t=n(route[i]);eq(r[1]+r[2]+r[3]+r[4],100);eq(r[1]+r[2],t[1]);eq(r[1]+r[3],t[2]);eq(r[1]+r[5]+r[6]+r[7],t[3]);eq(t[3]-t[1],t[4]);eq(t[6]-t[5],t[7])
const group=rules.slice(i*5,i*5+5).map(n)
for(const [j,u] of group.entries()){eq(t[6]-u[3],u[6]);if(j>1)eq(u[3]-group[j===2?0:j-1][3],u[5])}
eq(group[2][4]+group[3][4]+group[4][4],t[4])
}
for(const r of [...beta,...temp].map(n)){eq(r.slice(1,5).reduce((a,b)=>a+b)/4,r[5]);eq(r[5]-r[6],beta.map(n).some(v=>v[5]===r[5]&&v[6]===r[6])?69.925:71.025)}
mem.map(n).forEach((r,i)=>{eq(r[2]-r[1],r[3]);eq(r[5]-r[4],r[6]);if(i)eq(r[2]-n(mem[i-1])[2],r[7])})
console.log('PASS')
