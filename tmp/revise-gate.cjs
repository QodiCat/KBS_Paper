const fs=require('fs'),assert=require('assert')
const read=n=>fs.readFileSync(n+'.tex','utf8').replace(/\r\n/g,'\n')
const orig=read('tmp/pre-gate-main'),sim=read('tmp/pre-gate-sim')
const a=sim.split('\n'),s=String.raw
const set=(n,v)=>a[n-1]=v
const replace=(n,x,y)=>{assert(a[n-1].includes(x),n);set(n,a[n-1].replace(x,()=>y))}
const omit=(l,r=l)=>{for(let i=l;i<=r;i++)set(i,'')}
replace(30,'A gate weights the two branches, and routing mistakes guide replay.',s`A logistic gate combines their scores using an input-dependent term and a bias estimated from past branch errors. First-pass semantic errors set the replay quota for difficult examples, while fused routing errors identify eligible records.`)
set(37,s`A banking assistant may correctly recognize a failed top-up when it first learns the intent. After it learns a related set of intents, the same request may reach a different expert. The original expert can still give the correct answer when called directly. An end-to-end accuracy drop alone cannot reveal whether the system lost the answer or lost access to it.`)
set(39,s`Continual learning methods protect earlier predictions through regularization~\cite{ewc_2017}, replay~\cite{mem_2022}, or task-specific parameters~\cite{lora}. In class-incremental learning~\cite{1,2,3}, the test input arrives without a task identifier. Even when every earlier expert is frozen, each new task adds a competing destination for old inputs. This makes task selection a source of forgetting in its own right.`)
omit(41)
set(52,s`P(Y=y\mid x)=P(K=k\mid x)P(Y=y\mid x,K=k).`)
replace(50,'For disjoint label sets',s`Let $K$ denote task identity. For disjoint label sets`)
set(54,s`Each expert estimates the second factor. Comparing local maxima ignores the first. CSLF selects a task and then invokes only its expert (Figure~\ref{fig:isolation}b). This saves evaluating every adapter, although the most probable task need not contain the most probable class.`)
omit(56)
set(58,s`Task descriptions provide semantic cues before a new adapter has learned a useful boundary. Those cues can be ambiguous when tasks share vocabulary. Labeled examples provide a second signal through distances to task prototypes, but updating the shared representation can move old inputs across those boundaries. Cognitive-Semantic and Latent-Feature Collaboration (CSLF) uses both signals to select an expert and to decide which errors merit replay.`)
set(60,s`We ask when a change in task selection restores a correct prediction. A router may recover many inputs that their intended experts cannot classify, while losing a few that those experts would have solved. This distinction motivates three contributions.`)
omit(62)
set(65,s`\item We decompose backward transfer into changes in expert accuracy and in access to correct predictions. For fixed experts, we derive the condition under which a routing improvement translates into a classification gain.`)
set(66,s`\item We combine semantic judgments with learned prototype distances. We separate feature drift from competition by a new prototype and bound how far historical branch errors can shift the gate on any input.`)
set(67,s`\item We separate two replay decisions. The semantic error rate before description revision sets the fraction of slots reserved for mistakes. The fused router identifies which examples qualify for those slots.`)
set(126,s`Latent-LoRA~\cite{azghan2026latent} fits a Gaussian mixture to pooled embeddings from a frozen language model. With a fixed encoder, an old input retains its coordinates as the task set grows. CSLF updates a shared routing adapter while freezing earlier prototypes. Theorem~\ref{thm:stability} identifies how far an input may move without changing its nearest old prototype. A new prototype remains a separate source of competition even at zero drift.`)
omit(128)
omit(176)
set(318,s`Each weight applies to the entire task distribution of one branch.`)
set(326,s`All coordinates remain trainable. Initializing the new coordinate at zero preserves the previous coefficients, although normalizing over an expanded task set can still change both scores.`)
set(338,s`\paragraph{Equivalent logistic gate.}
Let $\sigma(u)=(1+\exp(-u))^{-1}$. Dividing the two entries in Eq.~\eqref{eq:branch-attention} cancels the softmax denominator, so $\alpha_{\rm sem}/\alpha_{\rm lat}=\exp(s_{\rm sem}-s_{\rm lat})$. For $0\le\beta<1$, Eq.~\eqref{eq:error-correction} then gives
\[
\begin{aligned}
g_t(x)&=(w_q^{(t)})^\top(h_{\rm sem}-h_{\rm lat}),\\
b_{\rm hist}&=\log\frac{1-\beta e_{\rm sem}}{1-\beta e_{\rm lat}},\\
\log\frac{w_{\rm sem}}{w_{\rm lat}}&=g_t(x)+b_{\rm hist}.
\end{aligned}
\]
Since the weights sum to one, we obtain
\begin{equation}\label{eq:logistic-gate}
\begin{aligned}
\alpha_{\rm sem}&=\sigma(g_t(x)),\\
w_{\rm sem}&=\sigma(g_t(x)+b_{\rm hist}),\\
w_{\rm lat}&=1-w_{\rm sem}.
\end{aligned}
\end{equation}
The query scores the difference between the two distributions for this input. The historical bias is shared by all inputs until the next error update. If the semantic branch has the lower error rate and $\beta>0$, the bias is positive. Equal rates give zero bias. The semantic branch receives more than half the weight exactly when $g_t(x)>-b_{\rm hist}$. This form introduces no additional parameters.`)
set(354,s`At $\beta=0.3$ the largest possible shift is about 8.89 percentage points. To see when this matters, consider tasks $j$ and $k$. Write $\Delta_b=h_b[j]-h_b[k]$ and let $M_0=\alpha_{\rm sem}\Delta_{\rm sem}+\alpha_{\rm lat}\Delta_{\rm lat}$ be their margin before correction. For fixed branch vectors the corrected margin $M$ satisfies
\[
|M-M_0|\le B_\beta |\Delta_{\rm sem}-\Delta_{\rm lat}|.
\]
Indeed, the change is $(w_{\rm sem}-\alpha_{\rm sem})(\Delta_{\rm sem}-\Delta_{\rm lat})$. Thus correction preserves a strict ordering whenever $|M_0|$ exceeds the bound. A decision can change near a tie even if the weights move very little.`)
omit(356)
set(368,s`The shared memory holds at most $B=128$ distinct training records. We separate the number of slots reserved for difficult examples from eligibility for those slots. For an example $(x_i,y_i,k_i)$, eligibility depends on the final task decision made before the batch update,`)
set(372,s`A record with $q_i=1$ is eligible even when its intended expert would also predict the wrong label. Thus the policy targets task selection. It does not observe the expert correctness indicator $C$ used to evaluate recovery in Proposition~\ref{prop:gain}.`)
set(374,s`Each record occupies one slot even if both branches read it. The semantic branch may use its text to revise descriptions, and the latent branch may replay it during training.`)
omit(378)
set(380,s`\paragraph{Setting the quota.}
The incoming task provides a full training set, whereas each earlier task may have only a handful of retained examples. A separate error estimate from each small, selectively retained subset could be unstable and biased toward past mistakes. We therefore use a common fraction based on how difficult the incoming task is to distinguish before revising any descriptions. Its first-pass semantic error rate excludes replay and test records,`)
set(397,s`\paragraph{Choosing records.}
An incoming example misrouted on the first semantic pass contributes to $e_t$ even if fusion later corrects it. It then has $q_i=0$ and can still enter through random sampling. Conversely, an example correctly routed on the first pass but lost after fusion has $q_i=1$. These cases explain why the allocation is set once per stage while eligibility can change from batch to batch.`)

set(521,s`The reported BWT difference between CSLF and InfLoRA is 0.51 points ($-2.74$ versus $-3.25$). Its distribution across datasets remains unverified. The stage-six Banking77 BWT in Table~\ref{tab:ablation} covers only the first five tasks, so it cannot supply a final-stage entry here.`)
set(553,s`On Banking77, fusion misroutes 9.20\% of inputs. Assume that the intended expert could solve 81.6\% of these cases. Correct task selection would then recover approximately 7.51 points, bringing classification accuracy to 81.52\%. The other 1.69 points correspond to misrouted inputs that the intended expert would also miss. Under the simulated assumptions, Few-NERD has the largest recoverable gap (11.82 points) and CLINC150 the smallest (6.34). These gaps compare fusion with perfect routing. The gain over semantic routing depends on the two transitions in Eq.~\eqref{eq:class-gain}.`)
set(596,s`The simulated 20\% quota lies near the midpoint between random and adaptive admission. Its $S_6$ of 73.94\% and $\mathrm{BWT}_6$ of $-3.21$ points exceed the random baseline by 1.16 and 0.46 points. Adaptive admission would add 1.18 and 0.47 points over this fixed quota. Only $(5/6)\times0.47\approx0.39$ of the 1.18 points would correspond to retention under Eq.~\eqref{eq:acquisition}. This split depends on the assumed midpoint. A measured fixed quota could fall outside the interval.`)
set(599,s`For a frozen expert, an earlier correct answer can become inaccessible when the router selects a new competitor. Equation~\eqref{eq:bwt-gap} links this loss to backward transfer under invariant expert predictions. The reported final means favor CSLF in all eight comparisons. The smallest margin is 0.56 points on FewRel. On Banking77 at stage six, about one third of the reported advantage over corrected attention corresponds to retention, with the rest attributable to differences at acquisition under the matched-run assumption.`)
set(601,s`The gate and the replay policy act at different times. The gate adjusts the branch weights for a given input using stored error estimates. Replay influences which distinctions the shared router learns at subsequent updates. To assess their contribution to retention, the decisive comparison is how often each policy preserves previously correct predictions on the same old inputs. Neither final routing accuracy nor the simulated comparisons establish that frequency.`)
set(604,s`CSLF assumes known task boundaries during training and disjoint label sets. The decomposition requires experts to emit only their own labels. If an expert can predict a label outside its task, a wrong route may still yield the right answer and $A=\mathbb E[CR]$ need not hold.`)
set(606,s`The learned query assigns one coefficient to each task in arrival order. Equation~\eqref{eq:logistic-gate} shows that inputs with the same projected branch difference receive the same weight for a fixed error history. The gate cannot distinguish other differences between such inputs. Reordering tasks during training can also alter the learned coefficients. A bound on the effect of error correction alone provides no guarantee of stability across orders.`)
set(608,s`Each new task adds an expert and lengthens the semantic prompt. Long descriptions can crowd out input tokens. Appendix~\ref{sec:costs} details storage and the reported inference costs relative to I-LoRA.`)
set(610,s`The shared quota uses the incoming task as a proxy for difficulty across tasks. An easily recognized new task can still attract old inputs, reducing the reserved fraction just as older tasks need more replay. Conversely, a difficult new task can raise the quota for old tasks with few errors. The moving average smooths fluctuations but cannot correct this mismatch. A useful diagnostic would compare the first-pass error rate with changes in the routing gap on held-out old tasks.`)
replace(659,'0<\\beta<1','0\\le\\beta<1')
set(670,s`For fixed inputs, Eq.~\eqref{eq:logistic-gate} provides a check on Algorithm~\ref{alg:fuse}. The semantic weight obtained from the sigmoid must agree with the normalized weight in the algorithm. Swapping both branch vectors and their corresponding error estimates should leave the fused distribution unchanged.`)
omit(672)
set(685,s`We initialize the first query coordinate to zero and append a zero for each new task. The reference schedule refreshes $e_{\rm sem}$ and $e_{\rm lat}$ every 100 training steps. The memory statistic $e_t$ uses only incoming records before description revision and is computed once per stage.`)
replace(721,'costs}',s`costs}\label{sec:costs}`)
set(843,s`Holding the initial scores and error estimates fixed, the derivative of the historical bias in Eq.~\eqref{eq:logistic-gate} is`)
set(845,s`\frac{\partial b_{\rm hist}}{\partial\beta}=`)
set(846,s`\frac{e_{\rm lat}-e_{\rm sem}}{(1-\beta e_{\rm sem})(1-\beta e_{\rm lat})}.`)
a[846]=null
set(849,s`Increasing $\beta$ therefore favors the branch with lower historical error. Classification accuracy need not move monotonically because different inputs cross their decision thresholds at different values of $\beta$, and the intended expert may still misclassify a recovered input.`)
for(let i of [382,385,388,390,397,399,685,859,861,863,870])set(i,a[i-1].replace(/\be_([t1ij])\b/g,'e_$1^{(0)}'))
replace(368,'before the batch update,','before the batch update.')
replace(380,'excludes replay and test records,','excludes replay and test records.')
replace(370,'k_i].','k_i].')
replace(309,'attention first assigns a weight to each branch.','the gate first assigns an attention weight to each branch.')
const out=a.filter(x=>x!==null).join('\n').replace(/\n{3,}/g,'\n\n')
const tables=x=>x.match(/\\begin\{table\*?\}[\s\S]*?\\end\{table\*?\}/g)
assert.equal(tables(orig).length,9)
assert.equal((orig.match(/Pending/g)||[]).length,61)
assert(!out.includes('Pending'))
assert.deepStrictEqual(tables(sim),tables(out))
assert.equal(tables(orig)[0],tables(out)[0])
const nums=l=>l.match(/-?\d+\.\d+/g).map(Number)
const rows=i=>tables(out)[i].split('\n').filter(l=>l.includes('&')&&/\d\.\d/.test(l)).map(nums)
const eq=(x,y)=>assert(Math.abs(x-y)<1e-6,[x,y])
const B=rows(1),R=rows(2),M=rows(3),G=rows(8)
assert.deepEqual([B.length,R.length,M.length,G.length],[7,4,9,4])
B.forEach(r=>eq(r.slice(0,4).reduce((x,y)=>x+y)/4,r[4]))
R.forEach(([s,,l,,f,,d,c,o,g],i)=>{eq(f-Math.max(s,l),d);eq(o-c,g);assert(g>=0&&g<=100-f);let [x,y,z,t,u]=G[i];eq(y-x,z);eq(z-t,u);eq(u,B[6][i]);let k=[6,7,10,14][i];eq(k*x+[80.5,80.84,79.97,82.92][i],o*(k+1))})
M.slice(4).forEach((r,i)=>[0,1].forEach(j=>eq(r[j]-M[[2,4,5,6,6][i]][j],r[j+2])))
for(let i=0;i<10000;i++){
 let x=Math.random()*10-5,y=Math.random()*10-5,s=Math.random(),l=Math.random(),b=Math.random(),u=Math.exp(x)*(1-b*s),v=Math.exp(y)*(1-b*l)
 eq(u/(u+v),1/(1+Math.exp(-(x-y+Math.log((1-b*s)/(1-b*l))))))
}
fs.writeFileSync('main.tex',out)
console.log('PASS all tables, 60 filled cells, gate equivalence')

