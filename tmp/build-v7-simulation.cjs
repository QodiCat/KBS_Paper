const fs=require('fs'),assert=require('assert')
const lines=file=>fs.readFileSync(file+'.tex','utf8').split(/\r?\n/)
const a=lines('main'),b=lines('simulation-preview'),s=String.raw
const eq=(x,y)=>assert(Math.abs(x-y)<1e-6,[x,y])
const nums=l=>l.match(/-?\d+\.\d+/g).map(Number)
const edit=(n,v)=>a[n-1]=v
const add=(n,v)=>edit(n,a[n-1]+'\n\n'+v)
const sub=(n,x,y)=>{assert(a[n-1].includes(x),n);edit(n,a[n-1].replace(x,()=>y))}
assert(a.filter(l=>l.includes('Pending')).length===17)
add(17,b.find(l=>l.includes('shipout/foreground')))
sub(356,'Pending entries require new measurements or recovery of the original records.',s`Tables~\ref{tab:transfer-results}--\ref{tab:ablation} mark simulated columns or rows with a dagger. Table~\ref{tab:old} is entirely simulated. These examples illustrate what matched measurements could reveal. They provide no additional evidence for the method.`)
edit(453,s`\caption{Backward transfer on Llama-3-8B (pp). The four dataset columns ($\dagger$) are simulated to match each reported summary under equal weighting.}\label{tab:transfer-results}`)
for(const x of ['Banking77','FewRel','Few-NERD','CLINC150'])sub(458,x,x+'$^\\dagger$')
let B=[]
for(let i=0;i<7;i++){
 const row=b[453+i+(i===6?1:0)],v=nums(row)
 eq(v[4],nums(a[458+i])[0]);eq(v[4],v.slice(0,4).reduce((x,y)=>x+y)/4)
 sub(459+i,'Pending & Pending & Pending & Pending',row.split(' & ').slice(1,5).join(' & '))
 B.push(v)
}
add(471,s`\paragraph{Simulated breakdown.}
The four CSLF entries average to $-2.74$ points. Relative to InfLoRA, the simulated differences are $+0.39$, $+0.34$, $+0.72$ and $+0.59$ points in table order. Their average is $+0.51$. This pattern is one possible allocation of the reported difference. For example, reducing the CSLF value on FewRel by 0.50 points and increasing its Banking77 value by the same amount would reverse the FewRel comparison while preserving the macro average.`)
sub(479,'Gap equals Oracle minus CSLF.',s`Oracle and Gap ($\dagger$) are simulated. Gap equals Oracle minus CSLF.`)
sub(485,'Oracle (\\%) & Gap (pp)',s`Oracle$^\dagger$ (\%) & Gap$^\dagger$ (pp)`)
const old=[81.69,79.72,81.51,82.02],last=[80.50,80.84,79.97,82.92],N=[7,8,11,15]
for(let i=0;i<4;i++){
 const row=b[481+i],v=nums(row),[,,,,f,,d,c,o,g]=v
 assert.deepEqual(nums(a[485+i]),v.slice(0,8));eq(o-c,g);assert(g>=0&&g<=100-f&&c<=f)
 sub(486+i,'Pending & Pending',row.split(' & ').slice(-2).join(' & ').split(' \\')[0])
 const loss=-B[6][i],k=N[i]-1
 eq(k*old[i]+last[i],N[i]*o)
 sub(793+i,'Pending & Pending & Pending & Pending & Pending',[old[i],old[i],0,loss,-loss].map(x=>'$'+x.toFixed(2)+'$').join(' & '))
 console.log('Oracle conditional among routing misses',i,(100*g/(100-f)).toFixed(1))
}
add(497,s`\paragraph{Simulated oracle comparison.}
The example assigns the correct expert a success rate of roughly 79--82\% on misrouted records. On Banking77, 9.20\% of records are misrouted. Of these, $7.51/9.20\approx81.6\%$ would receive the right label from the intended expert, giving $74.01+7.51=81.52\%$ oracle accuracy. The remaining 1.69 points are errors even under correct routing. Few-NERD has the largest simulated gap (11.82 points) and CLINC150 the smallest (6.34). The true conditional success rates require predictions on the misrouted records.`)
sub(507,'Policy labels describe the intended controls.',s`The fixed 20\% row ($\dagger$) is simulated.`)
edit(522,b.find(l=>l.startsWith('Attention + correction & Fixed')).replace('Fixed (20\\%)','Fixed 20\\%$^\\dagger$'))
let [x,y]=nums(a[520]),[z,w,u,v]=nums(a[521]),[p,q]=nums(a[523])
eq(z-x,u);eq(w-y,v);eq(p-z,1.18);eq(q-w,.47)
add(537,s`\paragraph{Simulated fixed quota.}
The example places the fixed quota near the midpoint of the two reported configurations. Reserving 20\% of slots for mistakes gives $S_6=73.94\%$ and $\mathrm{BWT}_6=-3.21$ points in this scenario. The differences from random admission are $+1.16$ and $+0.46$ points. Moving from the fixed quota to adaptive admission adds a further $1.18$ and $0.47$ points, respectively. The near-even split is an assumption. Actual training could place the fixed quota outside this interval.`)
edit(789,s`\caption{Simulated old-task decomposition for Llama-3-8B. Oracle accuracies (\%) assume invariant expert predictions. Changes are final minus acquisition in percentage points.}\label{tab:old}`)
add(799,s`\paragraph{Construction of the simulated values.}
The oracle in Table~\ref{tab:routing-accuracy-fair} includes the newest task. To obtain the old-task means in Table~\ref{tab:old}, assume oracle accuracies of 80.50\%, 80.84\%, 79.97\% and 82.92\% on the newest task in dataset order. Subtracting that task from the total gives $(N O_{\rm all}-O_{\rm new})/(N-1)$. On Banking77 this yields $(7\times81.52-80.50)/6=81.69\%$. Holding each expert's predictions fixed sets $\Delta O=0$ by construction. Equation~\eqref{eq:bwt-gap} then gives $\Delta G=2.98$ points from the simulated Banking77 BWT. The same calculation gives 2.72, 3.09 and 2.17 points for the other datasets.

A second check connects the two Banking77 stages under matched runs. The six acquisition scores average $75.12+(5/6)\times2.74\approx77.40\%$. With a simulated final BWT of $-2.98$ points, the same six tasks average 74.42\% at stage seven. Their routing gap therefore grows from about 4.29 to 7.27 points. The final overall mean of 74.01\% implies 71.53\% accuracy on the newest task using unrounded intermediate values. Its gap of $80.50-71.53=8.97$ points brings the all-task gap to 7.51 points. This consistency check illustrates why gap growth on old tasks differs from the final gap over all tasks.`)
const D=p-5*q/6,A=D+B[6][0],newScore=7*74.01-6*A
eq(newScore,71.53);eq((6*(old[0]-A)+last[0]-newScore)/7,7.51)
assert(!a.join('\n').includes('Pending'))
fs.writeFileSync('main-simulation.tex',a.join('\n'))
console.log('PASS 60 cells, macro BWT, oracle bounds, quota differences, old-task decomposition and stage bridge')
