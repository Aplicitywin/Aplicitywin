<p align="center">
  <img src="./assets/banner.jpg" alt="Aplicity banner" width="100%" />
</p>

<h1 align="center">Hi 👋, I'm Aplicity</h1>

<h3 align="center">后端开发（AI 方向）· 2026 届 · 杭州</h3>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://readme-typing-svg.demolab.com?font=JetBrains+Mono&amp;weight=600&amp;size=20&amp;duration=2600&amp;pause=1200&amp;color=C9D1D9&amp;center=true&amp;vCenter=true&amp;width=640&amp;height=56&amp;lines=%3E%20Agent%20%E8%BF%90%E8%A1%8C%E6%97%B6%E4%B8%8E%20MCP%20%E5%B7%A5%E5%85%B7%E9%93%BE;%3E%20%E5%88%86%E5%B8%83%E5%BC%8F%E6%9C%80%E7%BB%88%E4%B8%80%E8%87%B4%E4%B8%8E%E5%B9%82%E7%AD%89%E8%AE%BE%E8%AE%A1;%3E%20RAG%20%E6%A3%80%E7%B4%A2%E4%B8%8E%E8%AF%81%E6%8D%AE%E7%BA%A6%E6%9D%9F;%3E%20%E9%87%8F%E5%8C%96%E7%A0%94%E7%A9%B6%E7%9A%84%E5%8F%AF%E5%A4%8D%E7%8E%B0%E5%AE%9E%E9%AA%8C">
    <img src="https://readme-typing-svg.demolab.com?font=JetBrains+Mono&amp;weight=600&amp;size=20&amp;duration=2600&amp;pause=1200&amp;color=57606A&amp;center=true&amp;vCenter=true&amp;width=640&amp;height=56&amp;lines=%3E%20Agent%20%E8%BF%90%E8%A1%8C%E6%97%B6%E4%B8%8E%20MCP%20%E5%B7%A5%E5%85%B7%E9%93%BE;%3E%20%E5%88%86%E5%B8%83%E5%BC%8F%E6%9C%80%E7%BB%88%E4%B8%80%E8%87%B4%E4%B8%8E%E5%B9%82%E7%AD%89%E8%AE%BE%E8%AE%A1;%3E%20RAG%20%E6%A3%80%E7%B4%A2%E4%B8%8E%E8%AF%81%E6%8D%AE%E7%BA%A6%E6%9D%9F;%3E%20%E9%87%8F%E5%8C%96%E7%A0%94%E7%A9%B6%E7%9A%84%E5%8F%AF%E5%A4%8D%E7%8E%B0%E5%AE%9E%E9%AA%8C" alt="Agent 运行时与 MCP 工具链">
  </picture>
</p>

---

<h2 align="center">🚀 About Me</h2>

<img align="right" src="./assets/about.jpg" width="240" alt="Aplicity illustration" />

温州大学人工智能专业 2026 届，求职后端开发（AI 方向），期望城市杭州。

写 Go / Python / Java 服务端，也写 Agent 运行时。判断一个系统是否可信只看三条：**结论能复现、失败能归因、改动能回滚**。

在温州大学大数据与信息技术研究院实习期间，用 Outbox 把 PostgreSQL 业务库与 Neo4j 图谱库做成最终一致，打通「实体抽取 → 参数化 Cypher → 证据注入 → 受控生成」的 RAG 主链路；也独立交付过 AlphaDesk、DispatchFlow、QuantHub、investment-steward 等系统，把失败路径、配额、幂等与回滚当成需求的一部分先写进设计。

<br clear="right" />

<h2 align="center">🤝 Connect</h2>

<p align="center">
  <a href="https://www.193853.xyz"><img src="https://img.shields.io/badge/主页-www.193853.xyz-eaeef2?style=flat-square&logo=googlechrome&logoColor=24292f&labelColor=24292f" alt="主页"></a>
  <a href="https://www.193853.xyz/blogs"><img src="https://img.shields.io/badge/博客-技术博客-eaeef2?style=flat-square&logo=rss&logoColor=24292f&labelColor=24292f" alt="技术博客"></a>
  <a href="mailto:1634594707@qq.com"><img src="https://img.shields.io/badge/邮箱-1634594707@qq.com-eaeef2?style=flat-square&logo=gmail&logoColor=24292f&labelColor=24292f" alt="邮箱"></a>
</p>

<h2 align="center">💻 Tech Stack</h2>

<p align="center">
  <img src="https://skillicons.dev/icons?i=go,python,java,ts,spring,fastapi,postgres,mysql,redis,rabbitmq,docker,linux,git,github,react,nextjs,vue,electron&perline=9" alt="Tech stack">
</p>

`Go` · `Python` · `Java` · `TypeScript` · `Spring Boot` · `FastAPI` · `Next.js` · `PostgreSQL` · `Redis` · `Neo4j` · `Docker`

<h2 align="center">📂 Featured Projects</h2>

<details>
<summary><strong>QuantHub · 多市场量化研究平台</strong>（Python · FastAPI）</summary>

本地优先的多市场量化研究与模拟交易工作台，覆盖行情接入、因子发现、统计验证、策略实验与模拟成交。

- 用 AST 白名单因子 DSL 约束 AI 生成的因子，非法表达式进不来
- Purged Walk-Forward + Newey-West HAC + Benjamini-Hochberg 做稳健统计验证
- 不可变实验账本 + FIFO 模拟账本，实盘执行默认关闭

[查看仓库](https://github.com/Aplicitywin/QuantHub)

</details>

<details>
<summary><strong>DispatchFlow · 园区无人车 FMS 调度中台</strong>（Java 21 · Spring Boot 3.3 · Vue 3）</summary>

面向园区物流的无人车调度系统，覆盖下单 → 派车 → 执行 → 充电 / 换电 → 异常闭环。

- 硬约束过滤后用 Dijkstra / 加权 A* 校验全链路可达性，多车冲突用 Redis 时空预约消解
- XGBoost 分位数回归预测补能需求，预测过期即回退闲桩策略
- 100 台车 / 500 单 / 1000 节点压测：端到端 P50 13ms、P95 277ms

[查看仓库](https://github.com/Aplicitywin/DispatchFlow)

</details>

<details>
<summary><strong>investment-steward · 本地优先的投研与持仓决策桌面应用</strong>（Python · FastAPI · Electron）</summary>

面向 A 股 / ETF 的个人投研与持仓决策助手，AI 只出假设，能否进入定稿由确定性程序裁决。

- 引用须真实并绑定日期与验证点，证据「粒度不足」即告警
- 自建量化实验框架：留痕参数版本 / 数据快照 / 训练验证区间，支持 Walk-forward 与前视偏差检测
- 桌面端全量测试通过，配套 73 项验收证据

[查看仓库](https://github.com/Aplicitywin/investment-steward)

</details>

<details>
<summary><strong>AlphaDesk · 自托管 Alpha 研究工作台</strong>（Go · Next.js · PostgreSQL · MCP，私有）</summary>

单二进制内嵌前端的量化研究工作台：Agent 把研究任务拆成意图逐个执行，人只在审批与复查处介入。

- planner / worker 分层编排，MCP 首次调用才拨号并在运行内复用
- 提交前经四道护栏，三态落库避免重复消耗配额
- 5,174 条真实快照离线重放：判定差异 0、写请求 0；冷 / 热启动 P95 分别降低 16.28% / 42.81%

[主页有架构图](https://www.193853.xyz/projects)

</details>

<h2 align="center">🔀 Open Source Contributions</h2>

<p align="center">
  <a href="https://github.com/search?q=is%3Apr+author%3AAplicitywin+is%3Amerged+-user%3AAplicitywin+-repo%3Afirstcontributions%2Ffirst-contributions&type=pullrequests"><img src="https://img.shields.io/github/issues-search?query=is%3Apr%20author%3AAplicitywin%20is%3Amerged%20-user%3AAplicitywin%20-repo%3Afirstcontributions%2Ffirst-contributions&label=merged%20PRs&style=flat-square&labelColor=24292f&color=eaeef2" alt="Merged PRs"></a>
  <a href="https://github.com/search?q=is%3Apr+author%3AAplicitywin+is%3Aopen+-user%3AAplicitywin&type=pullrequests"><img src="https://img.shields.io/github/issues-search?query=is%3Apr%20author%3AAplicitywin%20is%3Aopen%20-user%3AAplicitywin&label=in%20review&style=flat-square&labelColor=24292f&color=eaeef2" alt="In review"></a>
</p>

- [HKUDS/DeepTutor](https://github.com/HKUDS/DeepTutor)（69k★）— [#2567](https://github.com/HKUDS/DeepTutor/pull/2567) 过滤空文本片段 · [#2562](https://github.com/HKUDS/DeepTutor/pull/2562) 回复含 `<think>` 时不再丢失最终答案
- [raylee-ai/lancer](https://github.com/raylee-ai/lancer)（413★）— [#12](https://github.com/raylee-ai/lancer/pull/12) 文案本地化 · [#13](https://github.com/raylee-ai/lancer/pull/13) Windows 菜单与窗口边界 · [#10](https://github.com/raylee-ai/lancer/pull/10) 停止运行清空排队消息 · [#11](https://github.com/raylee-ai/lancer/pull/11) 保留未发送草稿
- [dickpy/dsh-imagegen](https://github.com/dickpy/dsh-imagegen)（232★）— [#125](https://github.com/dickpy/dsh-imagegen/pull/125) 限制生图历史内存 · [#100](https://github.com/dickpy/dsh-imagegen/pull/100) 加固重试与收藏存储
- [shenminglinyi/PlotPilot](https://github.com/shenminglinyi/PlotPilot)（1.5k★）— [#134](https://github.com/shenminglinyi/PlotPilot/pull/134) logger 替换调试输出并清理裸异常
- [stablyai/orca](https://github.com/stablyai/orca) — [#60786](https://github.com/stablyai/orca/pull/60786) 添加项目失败时给出明确提示（review 中）
- [AlphaQuantKit/WebMeetRecorder](https://github.com/AlphaQuantKit/WebMeetRecorder) — [#1](https://github.com/AlphaQuantKit/WebMeetRecorder/pull/1) 补齐 `libatomic1` 依赖并修复 PWA 加入表单（review 中）

<h2 align="center">📊 3D Contributions</h2>

<p align="center">
  <img src="./profile-3d-contrib/profile-night-view.svg" alt="3D contribution graph" width="100%" />
</p>

<h2 align="center">⌘ Commit Activity</h2>

<p align="center">
  <img src="https://raw.githubusercontent.com/Aplicitywin/Aplicitywin/output/pacman-contribution-graph-dark.svg" alt="Pac-Man contribution graph" />
</p>

<h2 align="center">⌘ Quote</h2>

<p align="center">
  <em>“把系统写到能被审计，把结论写到能被复现。”</em>
  <br>
  <sub>— Aplicity</sub>
</p>

<h2 align="center">✍️ Writing</h2>

- [提交护栏：四道门、三态落库，与 5,174 条离线重放](https://www.193853.xyz/blogs/submission-guardrails-and-offline-replay)
- [MCP 工具运行时：懒连接、schema 快照与五分类账本](https://www.193853.xyz/blogs/mcp-lazy-connection-and-schema-snapshot)
- [回测与过拟合：让策略在样本外活下来](https://www.193853.xyz/blogs/backtest-overfitting-and-validation)
- [RAG 从理论到交付](https://www.193853.xyz/blogs/rag-from-theory-to-delivery)

更多见 [技术博客](https://www.193853.xyz/blogs) · [RSS 订阅](https://www.193853.xyz/feed.xml)

---

<div align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=24292f&height=90&section=footer" width="100%" />
</div>
