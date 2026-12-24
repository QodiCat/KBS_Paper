const fs=require('fs'),score=require('../oracle_metrics.cjs')
const write=(name,s)=>fs.writeFileSync(name,s+'\n')
const M=[[85,84,82,81,80,79,78],[83,81,80,78,77,76],[81,80,77,76,75],[80,79,77,76],[78,76,74],[79,76],[77]]
const O=[85,85,84,84,82,83,81]
const rows=[],pool={}
for(const [sem,lat,n,o,f,a] of [[1,1,538,452,538,452],[1,0,65,54,58,48],[0,1,44,36,36,28],[0,0,53,42,5,4]]){
 for(const [ok,hit,num] of [[1,1,a],[1,0,o-a],[0,1,f-a],[0,0,n-o-f+a]])for(let i=0;i<num;i++)(pool[ok+'_'+hit]??=[]).push([sem,lat])
}
for(let s=1;s<=7;s++)for(let k=1;k<=s;k++)for(let i=0;i<100;i++){
 const ok=i<O[k-1],hit=i<M[k-1][s-k]||(!ok&&i<O[k-1]+(s===1?100:s===7?100-O[k-1]-(k<=4?2:1):100-O[k-1]-1))
 const p=hit?k:k%s+1,y=k+'_'+i%11,o=ok?y:k+'_'+(i+1)%11
 const r={run_id:'SYNTHETIC_ONLY',router:'fusion_demo',stage:s,sample_id:'demo_'+k+'_'+i,true_task:k,pred_task:p,true_class:y,pred_class:hit?o:p+'_0',oracle_class:o}
 if(s===7){const [a,b]=pool[+ok+'_'+(+hit)].pop();r.semantic_task=a?k:k%7+1;r.latent_task=b?k:(k+1)%7+1}
 rows.push(r)
}
const metrics=score(rows,7)
write('DEMO_predictions.jsonl',rows.map(x=>JSON.stringify(x)).join('\n'))
write('DEMO_stages.csv','source,task,S1,S2,S3,S4,S5,S6,S7\n'+M.map((m,i)=>['SYNTHETIC_ONLY',i+1,...Array(i).fill(''),...m].join(',')).join('\n'))
write('DEMO_metrics.json',JSON.stringify(metrics,null,2))
console.log(metrics.byStage,metrics.transfer)
for(const key of ['semantic_task','latent_task','pred_task']){
 const data=rows.filter(x=>x.stage===7&&x[key]===x.true_task)
 console.log(key,data.length,data.filter(x=>x.oracle_class===x.true_class).length)
}

