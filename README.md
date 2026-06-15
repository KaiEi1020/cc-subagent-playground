# Bug Fix Demo Project

一个极简 React + Vite 前端 demo，用来练习修 bug、跑测试、重置现场。

## 使用

```bash
npm install
npm run dev
```

## 预埋 bug

| 编号 | 类型 | 位置 | 工单 |
| --- | --- | --- | --- |
| BUG-001 | off-by-one | `src/main.jsx#getVisibleTodos` | `tickets/BUG-001-off-by-one.md` |
| BUG-002 | 未处理 null | `src/main.jsx#getUserCity` | `tickets/BUG-002-null-profile.md` |
| BUG-003 | 条件取反写错 | `src/main.jsx#getStatusLabel` | `tickets/BUG-003-inverted-condition.md` |

## 验证

```bash
npm test
```

初始状态下测试会失败，这是预期行为。修复 bug 后测试应通过。

## 重置

```bash
npm run reset
```

该命令会把 `src/main.jsx` 恢复为 `src/main.buggy.jsx` 中保存的预埋 bug 版本。
