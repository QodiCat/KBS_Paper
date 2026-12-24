// Node.js 18+. Single run and router per JSONL. See 01_Oracle路由实验.md.
'use strict';
const fs = require('node:fs');
const assert = require('node:assert/strict');
function score(rows,T,closed=true) {
  assert(Number.isInteger(T) && T>0,'T 必须是实际任务总数');
  assert(rows.length,'空数据');
  const groups=new Map(), seen=new Set(), test=new Map(), labels=new Map();
  const run=rows[0].run_id, router=rows[0].router;
  for(const [i,r] of rows.entries()){
    const check=(ok,msg)=>assert(ok,'记录 '+(i+1)+' / '+msg);
    const {stage:s,true_task:k,pred_task:p,sample_id:id,true_class:y,pred_class:a,oracle_class:o}=r;
    for(const field of ['stage','true_task','pred_task','sample_id','true_class','pred_class','oracle_class','run_id','router']){
      const v=r[field];
      check((typeof v==='string'&&v.trim().length>0)||Number.isSafeInteger(v),'缺少或无效字段 '+field);
    }
    check(run===r.run_id&&router===r.router,'不同运行或路由器请分文件');
    check(Number.isInteger(s)&&s>=1&&s<=T&&[k,p].every(x=>Number.isInteger(x)&&x>=1&&x<=s),'任务编号按学习顺序从 1 开始，不能使用未来任务');
    const key=JSON.stringify([k,id]), index=JSON.stringify([s,k,id]);
    check(!seen.has(index),'阶段内重复样本'); seen.add(index);
    check(!test.has(key)||test.get(key)===y,'同一样本的真实标签改变');test.set(key,y);
    check(typeof y===typeof o&&typeof y===typeof a,'类别 ID 类型须一致');
    if(k===p)check(a===o,'同一专家的输出不一致，请先查解码与模型状态');
    if(closed) {
      for(const [c,owner] of [[y,k],[a,p],[o,k]]){
        check(!labels.has(c)||labels.get(c)===owner,'封闭输出下类别与任务冲突，请用全局标签或检查开放输出');
        labels.set(c,owner);
      }
      check((a===y)===(k===p&&o===y),'封闭输出假设不成立');
    }
    const g=s+':'+k;
    if(!groups.has(g))groups.set(g,{stage:s,task:k,ids:new Set(),r:0,a:0,o:0,rescued:0,lost:0,wrongRouteCorrect:0,rightRouteWrong:0});
    const q=groups.get(g);
    q.ids.add(id);q.r+=+(k===p);q.a+=+(a===y);q.o+=+(o===y);
    q.rescued+=+(o===y&&a!==y);q.lost+=+(a===y&&o!==y);
    q.wrongRouteCorrect+=+(p!==k&&a===y);q.rightRouteWrong+=+(p===k&&a!==y);
  }
  const mean=xs=>xs.reduce((x,y)=>x+y,0)/xs.length;
  const stages=[...new Set(rows.map(r=>r.stage))].sort((a,b)=>a-b);
  assert(stages.includes(T),'缺少最终阶段');
  const get=(s,k)=>groups.get(s+':'+k);
  const byTask=[],byStage=[];
  for(const s of stages){
    const stageRows=[];
    for(let k=1;k<=s;k++){
      const q=get(s,k),final=get(T,k);
      assert(q&&final,'未覆盖所有已见任务，检查阶段 '+s+' 任务 '+k);
      assert(q.ids.size===final.ids.size&&[...q.ids].every(id=>final.ids.has(id)),'测试样本集合改变，任务 '+k);
      const {ids,...v}=q;
      q.R=100*q.r/ids.size;q.A=100*q.a/ids.size;q.O=100*q.o/ids.size;q.G=q.O-q.A;
      stageRows.push(q);byTask.push({...v,n:ids.size,R:q.R,A:q.A,O:q.O,G:q.G});
    }
    const avg=field=>mean(stageRows.map(q=>q[field]));
    byStage.push({stage:s,R:avg('R'),A:avg('A'),O:avg('O'),G:avg('G')});
  }
  let transfer=null;
  if(T>1&&stages.length===T){
    const diff=field=>mean(Array.from({length:T-1},(_,j)=>get(T,j+1)[field]-get(j+1,j+1)[field]));
    transfer={BWT_A:diff('A'),BWT_O:diff('O'),gap_growth:diff('G')};
    assert(Math.abs(transfer.BWT_A-transfer.BWT_O+transfer.gap_growth)<1e-8);
  }
  return {run,router,closed,T,byTask,byStage,transfer};
}
if(require.main===module){
  try{
    const [file,t,mode='closed']=process.argv.slice(2);
    assert(file&&['closed','open'].includes(mode),'node oracle_metrics.cjs predictions.jsonl T [closed|open]');
    const data=fs.readFileSync(file,'utf8').replace(/^\uFEFF/,'').split(/\r?\n/).filter(x=>x.trim()).map(line=>JSON.parse(line));
    console.log(JSON.stringify(score(data,Number(t),mode==='closed'),(k,v)=>typeof v==='number'?+v.toFixed(6):v,2));
  }catch(e){console.error(e.message);process.exitCode=1}
}
module.exports=score;
