# 01　Oracle Routing 实验｜旧专家还能答对吗？

配合 [v3 中文核对版](../v3_中文核对版.md) 第 12、31、33、38、64 条阅读。对应 [v0 第三部分](../v0.md) 和 [v1 的 E01](../v1.md)。本文是实验方案。所有演示数字均为假设，未运行论文模型。

## 1　先用一个问题理解 Oracle

一条旧的银行业务请求，过去答对了，今天答错了。**如果直接把它交给当初学过这个类别的专家，它现在还能答对吗？**

假设这条输入是“充值失败了”，它的真实类别属于任务 2。模型已学到任务 5。

| 对照 | 任务怎么选 | 专家看到什么 | 假设输出 |
|---|---|---|---|
| 正常 CSLF | 语义分支与共享路由 LoRA 打分，融合后误选任务 5 | 任务 5 专家按正常模板读取原输入 | 转账延迟，错 |
| Oracle Routing | 评估脚本从测试标注查到任务 2，直接启用任务 2 专家 | 任务 2 专家按原有模板读取同一输入 | 充值失败，对 |

这里的 Oracle 指**理想的任务选择器**。它只知道应该调用哪个任务的专家，仍由该专家自己预测具体类别。若这个任务有 11 个类别，专家仍须在这 11 类中判断。禁止把正确类别写进提示、按分类结果挑选专家，或遍历专家后选一个碰巧答对的。

这项测试给出了一个反事实对照。模型、专家和输入保持不变，只将“让系统选任务”换成“指定真实任务”。Oracle 使用了正常部署时不可见的信息，因此必须单列为诊断参照，不能拿它与其他方法的正常推理分数竞争排名。

## 2　这能为 CSLF 证明什么

原稿报告了最终分类准确率和任务路由准确率，但二者不足以回答“错误路由中有多少真的损失了一次正确分类”。一条样本可能既被送错，又是正确专家也答不对的难题。以下四格沿用 v1 的教学例子。

| 100 条示意样本 | 指定正确专家后答对 | 指定正确专家后答错 | 合计 |
|---|---:|---:|---:|
| 普通路由选对任务 | 72 | 18 | 90 |
| 普通路由选错任务 | 6 | 4 | 10 |
| 合计 | 78 | 22 | 100 |

假定各任务标签互斥，专家只能输出本任务类别，且两条路径调用同一专家时预测一致。

- 路由准确率 R = 90/100 = 90%。这是任务编号是否正确。
- 正常分类准确率 A = 72/100 = 72%。这是部署时真正答对的比例。
- Oracle 分类准确率 O = (72+6)/100 = 78%。分母包括全部样本。只看路由正确的 90 条得到的 72/90 = 80% 是另一个指标。
- 路由损失 G = O−A = 6 个百分点。10 条错路由中有 6 条能因选对专家而恢复，另外 4 条即使送对也答错。对已答错的 28 条而言，仅修正路由能挽回 6/28，约 21.4%。

**对论文的意义**有两层。固定某个阶段，G 衡量选对专家还能恢复多少准确率。跟踪同一批旧样本从刚学完到最终阶段的变化，才能判断性能下降中有多少与失去旧专家的访问能力有关。只测最终阶段不能证明遗忘随时间减少。

## 3　先确定手里有什么，再决定补跑范围

| 现有材料 | 能做的实验 | 尚不能声称的结论 |
|---|---|---|
| 只有论文表格、均值 | 核对算术与理论上界 | 无法反推出 Oracle AA 或 Oracle BWT |
| 最终模型、完整路由状态、各任务专家和原测试集 | 补最终阶段配对推理，算 R、AA、Oracle AA、G | 缺学习当时的参照，不能计算两种 BWT |
| 每个阶段的完整检查点或等价的逐样本配对预测 | 计算逐任务矩阵、曲线、两种 BWT、差距变化 | 未做固定专家的对照时，不能独立归因给门控或回放 |
| 历史权重缺失，只有部分阶段的普通预测 | 若能恢复同一阶段的真实专家和配置，可补相应 Oracle 预测 | 不得用最终路由器替代早期状态。缺失阶段若无法恢复，需重跑对应序列才能还原曲线 |

**建议第一轮先做 Banking77 × Llama-3-8B，固定一个可追溯的种子和任务顺序。** 这与原稿消融对应，也适合调查第 39、64 条的口径冲突。先确认实际类别分组、任务数 T、检查点、模型版本及推理模板。若确实分成 7 个任务，最终阶段就是第 7 阶段，不能把第 6 阶段的分数混进来。单次试跑用于验证流程，正式结果再覆盖论文实际声称的骨干、数据集和配对重复。

## 4　怎么加到现有评估代码

### 4.1 评估时机和输入

1. 训练完阶段 s，保存或恢复该阶段的骨干、专家 1…s、共享路由 LoRA、映射器、原型、语义池和记忆、门控及训练期错误统计。记录数据划分、全局标签映射、解码方式和版本。检查点齐全时，通常只需推理，无需额外训练 Oracle 模型。
2. 切到评估模式。冻结所有状态，关闭随机丢弃、描述修订、记忆写入和错误率更新。固定同一输入格式、候选标签规则、解码参数和随机性。对每项已学任务使用原有测试集，不能把测试错误回写给模型。
3. 测试记录中保留样本 ID、真实任务 k 和真实类别 y。若没有单独的任务字段，按**本次运行的类别分组文件**在评估端查表。仅在类别唯一对应任务时才能从类别推任务。普通路由只能读取真实部署可见的输入。
4. 每条样本先正常推理并保存结果，随后单独旁路路由器调用真实任务专家。进入每次推理前显式重置适配器，防止上一条样本的 Oracle 状态影响下一条普通预测。两次调用使用同一分类函数，仅专家编号可变。

### 4.2 可直接交给训练代码作者的伪代码

以下函数名表示接口，需对接实际训练仓库。外层按运行、阶段加载检查点。建议先独立运行两条路径，验证结果后再考虑复用。

```python
for s in available_stages:
    model = restore_stage(run_id, s)
    model.eval()
    freeze_evaluation_state(model)
    for row in test_records_of_seen_tasks(s):
        x = deployment_input(row)          # 排除真实任务和真实类别
        reset_adapters(model)
        sem = semantic_scores(model, x)    # 关闭全部 LoRA
        lat = latent_scores(model, x)      # 仅共享路由 LoRA
        p = select_fused_task(sem, lat, model.saved_gate_state)
        reset_adapters(model)
        a = classify_with_one_expert(model, x, p)

        k = row.task_id                   # 只在普通路径完成后读取
        reset_adapters(model)
        o = classify_with_one_expert(model, x, k)
        reset_adapters(model)
        write_record(run_id=run_id, router="fused", stage=s,
                     sample_id=row.id, true_task=k, true_class=row.label,
                     pred_task=p, pred_class=a, oracle_class=o)
```

分类函数内部必须关闭共享路由 LoRA，并只启用指定的任务 LoRA。实际模板若依赖所选任务，按同一规则由专家编号生成。不要给 Oracle 额外示例、答案提示或更宽松的解码参数。

**省算力的方式。** 先验证当 p=k 时两次输出逐样本一致。确定是相同模型状态和确定性预测后，这些行可以直接复用普通分类结果，只对 p≠k 的样本补跑真实专家。切换多个路由器时，同一阶段、同一输入、同一组专家的 Oracle 输出也可缓存。不要跨阶段或跨专家版本复用。

### 4.3 建议的分组顺序

| 组别 | 选择规则 | 说明 |
|---|---|---|
| Fused | 完整 CSLF 的融合分数取最大值 | 第一轮必做，得到实际系统表现 |
| Oracle | 直接指定原始任务编号 | 第一轮必做，给所有共享专家的组提供共同参照 |
| Semantic only | 只用语义分数 | 同一专家下测语义路由 |
| Latent only | 只用潜在分数 | 同一专家下测隐空间路由 |
| Equal average | 同一对已对齐分数各占一半 | 与 Fused 比较加权机制 |

后三项使用同一轮模型输出进行推理消融，固定专家与分支参数。若分别重训了专家，各自需要独立 Oracle，不能将差异全归给路由。没有可单独指定任务专家的基线不强行填 Oracle 列。要进一步证明动态困难回放有效，仍需等容量、等读取量的重训练对照。

## 5　记录格式和配套统计脚本

附 [oracle_metrics.cjs](oracle_metrics.cjs)，只做日志统计，不加载或训练大模型。输入为 UTF-8 JSONL，每行一个 JSON 对象。每个文件只放同一数据集、骨干、训练版本、种子、任务顺序和路由规则。以下仅示范一行格式，不能单独当作覆盖全部任务的评估集。

```json
{"run_id":"banking_demo_order1_seed13","router":"fused","stage":5,"sample_id":"test_0081","true_task":2,"true_class":"T2_C4","pred_task":5,"pred_class":"T5_C1","oracle_class":"T2_C4"}
```

- stage、true_task、pred_task 为从 1 开始的整数，按该次任务到达顺序编码。若训练使用别的编号，在导出时一致转换并保留映射。
- sample_id 在同一任务内唯一，跨阶段保持不变。各分类结果用同一类型的全局类别 ID。若每个专家都输出局部编号 1 至 11，先根据**实际启用的专家**映射回全局类别，不能直接比较局部编号。
- 每个阶段必须覆盖当时所有已见任务。脚本核查跨阶段同一任务的样本 ID 和真值一致性。仍需用测试集清单检查是否有所有阶段都漏掉的样本。
- 另存 checkpoint 标识、实际启用的适配器、类别映射版本、分支分数及种子等审计信息。脚本不代替模型状态审计。

安装有 Node.js 18 或更高版本时，在本目录运行。示例中的 7 要换成真实任务总数，输入文件由评估程序导出。

```powershell
node .\oracle_metrics.cjs .\predictions.jsonl 7 closed
```

输出为 JSON。byTask 列出阶段和任务，n 为样本数，r、a、o 为三项正确计数，R、A、O 为百分数，G 为百分点。rescued 是普通错而指定专家后对的条数，lost 是相反方向的条数，wrongRouteCorrect 是路由错但类别答对的条数，rightRouteWrong 是路由正确但类别错误的条数。byStage 先分别计算每个任务的比例，再对任务等权平均。transfer 输出两种 BWT 与差距增长，只有最终阶段或缺少阶段时为 null。

若允许跨任务输出，改用 open 参数。此时 G 是净变化，即（挽回数−损失数）除以样本数，再按任务平均。G 可能为负。脚本默认假定两条路径调用同一专家时结果一致，若生成具有随机性，应先固定解码或另做配对重复实验。脚本适合单标签准确率及给定跨度的类型判别，不直接适用于完整 NER 的实体级 F1。

## 6　如何计算论文里的数值

记 k 为原任务，s 为当前阶段。对同一任务的相同样本分别计算以下三种准确率，均以百分数表示。

| 量 | 逐样本判定 |
|---|---|
| R(k,s) | pred_task 等于 true_task |
| A(k,s) | pred_class 等于 true_class |
| O(k,s) | oracle_class 等于 true_class |
| G(k,s) | O(k,s) − A(k,s)，单位为百分点 |

阶段 s 的均值覆盖 k=1…s。最终 AA 是 A(k,T) 的任务均值，Oracle AA 是 O(k,T) 的任务均值。若各任务样本数不同，先分任务计算，不要将所有样本直接合并。先在每次运行内计算，再跨匹配运行汇总。报告实际重复数和离散度。

对于前 T−1 个任务，分别计算以下差值后取平均。T=1 时没有 BWT。

```text
BWT_A = mean_k [A(k,T) − A(k,k)]
BWT_O = mean_k [O(k,T) − O(k,k)]
ΔG    = mean_k [G(k,T) − G(k,k)]
BWT_A = BWT_O − ΔG
```

例子仅为推导。若 BWT_A = −6 点，BWT_O = −1 点，那么 ΔG = +5 点。旧任务正常表现平均下降 6 点，其中指定正确专家时下降 1 点，正常路由与指定专家之间的差距扩大 5 点。还需要检查个别任务是否存在相反变化。

**必须做的自检**

1. 在封闭输出、互斥标签和一致解码下，逐样本应满足“正常分类正确 = 路由正确 且 指定专家分类正确”。若失败，先查类别映射、适配器切换与输出限制。
2. 同一口径下，0 ≤ G ≤ 100−R，并且 A ≤ O。只替换路由规则、共用专家时，所有组的 O 应一致。第一个任务只有一个专家，此时 R 应为 100%，G 应为 0。
3. v3 第 64 条的 Banking77 冲突可直接复核。若语义路由准确率为 87.6%，语义分类准确率为 58.23%，则共同 Oracle AA 最大为 70.63%。融合分类准确率 75.12% 又要求共同 Oracle AA 至少为 75.12%。两者没有交集。先核对阶段、专家版本、样本和汇总权重，不得从这些数字中选一个填作 Oracle 结果。

## 7　表格和图放在哪里

建议在原稿第 4 节主结果之后、消融之前新增 **Oracle Routing and Access to Earlier Experts**。在指标段补充 O 和 G，在附录放逐任务矩阵及预测一致性检查。对应 [v3 第 12 条](../v3_中文核对版.md#p12)、[第 33 条](../v3_中文核对版.md#p33) 和 [第 64 条](../v3_中文核对版.md#p64)。

**表 1 模板　最终阶段，固定同一组任务专家。** 横线表示未测。第一轮只需要 Fused 与 Oracle 两行。

| 路由方式 | 任务准确率 % | 最终分类 AA % | 距 Oracle 的差距（点） | 分类 BWT（点） |
|---|---:|---:|---:|---:|
| Semantic only | — | — | — | — |
| Latent only | — | — | — | — |
| Equal average | — | — | — | — |
| CSLF fused | — | — | — | — |
| Oracle（给定真实任务） | 已给定 | — | 0（定义） | — |

Oracle 行的分类 AA 为 O，BWT 为 BWT_O。每张表注明数据集、骨干、阶段、专家版本、运行数和平均口径。没有阶段记录就删掉 BWT 列。提示给定的 100% 任务选择不能算作模型路由能力。

**图 1 建议**　左图横轴为已学习任务数，纵轴为准确率，画所有已见任务上的 A 与 O。右图从一个事先选定的阶段起，固定同一批旧任务及测试样本，画对应的 G。左图随阶段不断加入新任务，不能凭其均值下降判断旧任务遗忘。右图用于检查固定旧任务的变化。

## 8　可以加入正文的英文段落

下列为评估方法草案。完成相应评估后使用。若只跑最终阶段，删去第二段涉及阶段比较的内容。

> **Oracle Routing and Access to Earlier Experts.** We evaluate each input twice using the same expert checkpoints, input formatting, and decoding rule. In the standard pass, CSLF selects an expert without access to the task identity. In the diagnostic pass, we bypass the router and activate the expert associated with the reference task. The expert still predicts the class from the input. We report the task-averaged classification accuracy of both passes and define the oracle gap as oracle accuracy minus standard accuracy. With disjoint label sets and expert-specific output constraints, this gap measures the fraction of inputs that the intended expert could classify correctly but that the router sent elsewhere, averaged across tasks.
>
> To examine changes in access over time, we compare each earlier task at acquisition and at the final stage using the same test examples. We compute backward transfer separately for predicted and oracle routing. The difference between oracle and predicted backward transfer measures the average growth of the oracle gap. We restrict this comparison to tasks observed before the final stage.

### 拿到结果后怎样写结论

| 真实观察 | 合适的解释 | 不应直接下的结论 |
|---|---|---|
| O 基本稳定，A 下降，G 扩大 | 正确专家整体仍能回答，更多正确预测在任务选择阶段丢失 | 旧专家权重被新任务覆盖 |
| O 和 A 都下降，G 基本不变 | 指定专家的路径也退化，检查模型状态、模板、解码及标签映射 | 路由是主要原因 |
| 固定专家后，融合比单流 A 高、G 小 | 融合帮助系统找到更多本来就能答对的专家 | 专家内部知识增加，或全部收益来自动态记忆 |
| R 提高但 A 不变 | 更正的任务选择未带来净分类收益，需查看逐样本得失 | 路由准确率提高必然改善下游分类 |
| 只有最终阶段 O 和 A | 可报告当前差距和可挽回的错误量 | 持续学习中遗忘已减少 |

**建议先交付最小结果。** 同一批 Banking77 测试样本、同一最终检查点，一份配对预测日志，一张 Fused 与 Oracle 两行的表，外加四格计数。完成一致性核查后，再扩展到逐阶段 BWT 和固定专家的单流对照。
