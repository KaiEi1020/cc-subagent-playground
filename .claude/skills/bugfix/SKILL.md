---
name: bugfix
description: 修复一个或多个禅道 Bug 的编排技能。用户给出禅道 Bug ID、Bug URL，或说“处理我的 bug / 修复这些禅道 bug / 帮我把所有 bug 处理掉”时使用本技能；本技能负责从禅道获取 Bug 详情、过滤不可处理状态，并把完整上下文并行委托给 frontend-bugfixer agent 做 TDD 定位、复现、修复、验证和提交。不要在主线程直接改代码。
---

# /bugfix

本技能用于把“禅道 Bug → 可合并修复分支”的流程做成稳定编排：主线程只负责取数、判断、派发和汇总；实际代码定位、测试、修复、提交都交给 `frontend-bugfixer` agent。这样可以避免主线程混入不完整上下文，也能让多个 Bug 在独立 worktree 中并行处理。

## 输入

`$ARGUMENTS` 可以是：

- 一个或多个禅道 Bug ID，空格、逗号或换行分隔。
- 一个或多个禅道 Bug URL，从 URL 中提取 Bug ID。
- 类似“帮我处理所有 bug / 把我名下 bug 都修了”的自然语言。

示例：

```text
/bugfix 11222
/bugfix 11222 11223 11224
/bugfix https://zentao.example.com/bug-view-11222.html
/bugfix 帮我处理我名下所有未解决 bug
```

## 工具边界

- 使用禅道 MCP 或本项目可用的禅道工具查询 Bug 数据；如果没有禅道 MCP，但存在 `zentao-cli` 技能或 `zentao` 命令，可按该技能查询。
- 不要在主线程修改代码、运行测试、创建 commit、切换分支或清理 worktree。
- 对每个可处理 Bug，使用 `Agent` 工具显式启动 `frontend-bugfixer` agent，并传入完整结构化 Bug 上下文。
- 多个可处理 Bug 要在同一轮回复中连续发起多个 `Agent` 调用，让它们并行运行；不要等前一个完成再启动后一个。
- 单批最多处理 10 个 Bug。若解析或查询得到的可候选 Bug 超过 10 个，先让用户选择本批要修复的 Bug，选择数量不得超过 10 个。
- `frontend-bugfixer` agent 已配置 `isolation: worktree`，不要额外要求它手动创建 worktree。

## 执行流程

### 1. 解析 Bug 范围

从 `$ARGUMENTS` 中解析 Bug ID：

- 纯数字视为 Bug ID。
- 禅道 URL 中的 `bugID`、`bug-view-<id>`、`bug/<id>` 等形式提取为 Bug ID。
- 去重并保留用户输入顺序。

如果用户表达的是“所有 bug / 我名下 bug / 当前用户 bug”，先调用禅道工具获取当前用户关联的未关闭 Bug 列表，再形成 Bug ID 列表。若无法确定“当前用户”或查询范围，先问一个最小澄清问题，例如产品/项目范围或是否只处理指派给自己的 Bug。

如果解析或查询出的候选 Bug 数量超过 10 个，不要直接处理前 10 个。先用表格列出候选 Bug 的 ID、标题、状态、优先级/严重程度、所属项目、指派人，让用户选择本批要修复哪些；明确提示“单批最多 10 个”。用户选择超过 10 个时，请用户缩减到 10 个以内。

### 2. 查询并筛选 Bug

对每个 Bug ID 查询详情，尽量获取以下字段：

| 字段 | 说明 |
|---|---|
| `bugId` | 禅道 Bug ID |
| `title` | 标题 |
| `status` | 状态 |
| `assignedTo` | 指派人 |
| `product/project/execution` | 所属范围 |
| `description` | 描述 |
| `steps` | 复现步骤 |
| `actual` | 实际结果 |
| `expected` | 期望结果 |
| `stackTrace` | 错误堆栈/日志 |
| `attachments` | 截图、日志、附件摘要或可访问链接 |
| `url` | 禅道链接 |

跳过以下 Bug，并在最终汇总里说明原因：

- 不存在或无权限访问。
- 状态已关闭、已解决，或等价的无需修复状态。
- 缺少足以复现和定位的信息，例如没有标题、描述、复现步骤、实际/期望结果，也没有堆栈或页面线索。

如果信息不完整但只缺少少量字段，可以先向用户列出缺口并暂停对应 Bug；不要把含糊上下文交给 `frontend-bugfixer`。

### 3. 并行委托 frontend-bugfixer

对每个可处理 Bug，发起一个 `Agent` 工具调用：

- `subagent_type`: `frontend-bugfixer`
- `isolation`: 省略或使用 agent 默认配置；不要覆盖成共享目录。
- `description`: `Fix bug <bugId>`
- `prompt`: 使用下面模板，确保字段完整。

```markdown
请按 frontend-bugfixer 流程修复以下禅道 Bug。不要访问禅道、工单系统、外部 issue tracker 或 Web 服务；Bug 上下文已在本 prompt 中完整提供。

## Bug {{bugId}}

- 禅道链接: {{url}}
- 标题: {{title}}
- 状态: {{status}}
- 指派人: {{assignedTo}}
- 产品/项目/执行: {{productProjectExecution}}

### 描述
{{description}}

### 复现步骤
{{steps}}

### 实际结果
{{actual}}

### 期望结果
{{expected}}

### 错误堆栈/日志
{{stackTrace}}

### 附件/补充信息
{{attachments}}

## 交付要求

完成定位、红灯测试、最小修复、绿灯验证、回归测试和 commit。最终输出分支名、commit hash、测试命令与结果、改动简介、影响面，以及是否需要人工介入。
```

多个 Bug 时，在同一个工具调用批次中启动所有 agent，让它们并行工作。单批最多启动 10 个 `frontend-bugfixer` agent；超过 10 个必须先由用户选择，不允许自动截断。

### 4. 汇总结果

所有 agent 返回后，用表格汇总：

| Bug ID | 状态 | 分支名 | Commit | 测试状态 | 改动简介 | 需要人工介入 |
|---|---|---|---|---|---|---|

状态建议使用：

- `已修复`
- `已跳过`
- `失败`
- `需补充信息`

`测试状态` 要包含关键命令和通过/失败结论。若 agent 报告回归测试未完整运行，要原样说明范围和原因。

### 5. 给出合并建议

汇总后，根据结果提示用户选择后续集成方式：

- 多个独立修复分支：询问是逐个发 PR、rebase 到最新 main 后发 PR，还是 cherry-pick 到一个集成分支。
- 单个修复分支：提示可 rebase 后发 PR，或按用户仓库流程继续。
- 有失败/需补充信息的 Bug：先处理缺口，不要建议合并。

不要替用户执行 rebase、cherry-pick、push 或创建 PR，除非用户在后续明确要求。

## 对用户的沟通方式

- 开始时简短说明会先从禅道取详情、过滤不可处理项，再并行派发修复。
- 如果跳过 Bug，说明具体原因，不要泛泛说“无法处理”。
- agent 运行期间不要重复汇报无意义进度；等结果回来后汇总证据。
- 如果禅道认证失效，不要索要密码；让用户在终端登录或修复 MCP/CLI 认证。

## 常见边界情况

| 情况 | 处理 |
|---|---|
| 输入混合 ID 和 URL | 全部提取 ID，去重后处理 |
| 用户说“所有 bug” | 先查当前用户未关闭 Bug；范围不明时问最小澄清问题 |
| 候选 Bug 超过 10 个 | 列表展示候选项，让用户选择本批最多 10 个；不要自动取前 10 个 |
| 用户一次输入超过 10 个 Bug ID | 让用户缩减到最多 10 个，或明确选择本批 10 个 |
| Bug 已关闭/已解决 | 跳过，不启动 agent |
| Bug 信息不完整 | 列出缺失字段，请用户补充或去禅道补充 |
| 禅道查不到 | 报告不存在/无权限/认证问题 |
| 多个 Bug | 并行启动多个 `frontend-bugfixer` agent |
| agent 修复失败 | 汇总失败阶段、原因、最后安全状态 |
