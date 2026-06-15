import React from 'react';
import { createRoot } from 'react-dom/client';
import { AlertTriangle, CheckCircle2, RotateCcw } from 'lucide-react';
import './styles.css';

const todos = [
  { id: 1, title: '确认需求', done: true },
  { id: 2, title: '修复边界问题', done: false },
  { id: 3, title: '补充回归测试', done: false },
];

const users = [
  { id: 1, name: 'Ada', profile: { city: 'Shanghai' } },
  { id: 2, name: 'Lin', profile: null },
  { id: 3, name: 'Grace', profile: { city: 'Hangzhou' } },
];

function getVisibleTodos(items, visibleCount) {
  // BUG-001: off-by-one，多展示了一个条目。
  return items.slice(0, visibleCount + 1);
}

function getUserCity(user) {
  // BUG-002: 没有处理 profile 为 null 的情况。
  return user.profile.city;
}

function getStatusLabel(isDone) {
  // BUG-003: 条件取反写错，完成/未完成文案颠倒。
  return !isDone ? '已完成' : '待处理';
}

function App() {
  const visibleTodos = getVisibleTodos(todos, 2);

  return (
    <main className="page">
      <section className="hero">
        <p className="eyebrow">Bug Fix Demo111</p>
        <h1>极简前端缺陷练习项目</h1>
        <p className="subtitle">内置 3 个典型 bug 和对应假工单，可反复修复、重置、演示。</p>
        <div className="actions">
          <a href="/tickets/BUG-001-off-by-one.md">查看工单</a>
          <code>npm run reset</code>
        </div>
      </section>

      <section className="grid">
        <Card title="BUG-001：列表数量多 1 个" icon={<AlertTriangle />}>
          <p>期望只展示 2 个待办，当前实际展示：</p>
          <ul>
            {visibleTodos.map((todo) => (
              <li key={todo.id}>{todo.title}</li>
            ))}
          </ul>
        </Card>

        <Card title="BUG-002：用户城市渲染崩溃" icon={<AlertTriangle />}>
          <p>第二个用户没有 profile，当前渲染会触发运行时错误。</p>
          <ul>
            {users.map((user) => (
              <li key={user.id}>
                {user.name}：{getUserCity(user)}
              </li>
            ))}
          </ul>
        </Card>

        <Card title="BUG-003：状态文案反了" icon={<AlertTriangle />}>
          <p>完成的任务应该显示“已完成”，未完成显示“待处理”。</p>
          <ul>
            {todos.map((todo) => (
              <li key={todo.id}>
                <span>{todo.title}</span>
                <strong>{getStatusLabel(todo.done)}</strong>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="重置方式" icon={<RotateCcw />}>
          <p>修复练习后运行下面命令，可恢复到预埋 bug 的初始状态。</p>
          <pre>npm run reset</pre>
        </Card>
      </section>
    </main>
  );
}

function Card({ title, icon, children }) {
  return (
    <article className="card">
      <header>
        {icon ?? <CheckCircle2 />}
        <h2>{title}</h2>
      </header>
      {children}
    </article>
  );
}

export { getVisibleTodos, getUserCity, getStatusLabel };
export default App;

const rootElement = typeof document !== 'undefined' ? document.getElementById('root') : null;

if (rootElement) {
  createRoot(rootElement).render(<App />);
}
