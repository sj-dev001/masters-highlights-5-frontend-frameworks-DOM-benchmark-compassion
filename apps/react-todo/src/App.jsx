import { useState } from 'react';

let nextId = 1;

const PRIORITIES = ['low', 'medium', 'high'];
const PRIORITY_COLORS = { high: '#dc3545', medium: '#ffc107', low: '#28a745' };

function App() {
  const [tasks, setTasks] = useState([]);
  const [taskName, setTaskName] = useState('');
  const [priority, setPriority] = useState('medium');
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editPriority, setEditPriority] = useState('medium');
  const [benchmarkResults, setBenchmarkResults] = useState({});
  const [running, setRunning] = useState(null);

  const addTask = () => {
    if (!taskName.trim()) return;
    setTasks(prev => [...prev, { id: nextId++, name: taskName, priority }]);
    setTaskName('');
  };

  const startEdit = (task) => {
    setEditingId(task.id);
    setEditName(task.name);
    setEditPriority(task.priority);
  };

  const saveEdit = (id) => {
    if (!editName.trim()) return;
    setTasks(prev => prev.map(t => t.id === id ? { ...t, name: editName, priority: editPriority } : t));
    setEditingId(null);
  };

  const deleteTask = (id) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const measureFrame = () => new Promise(r => requestAnimationFrame(r));

  const runBenchmark = async (label, fn) => {
    setRunning(label);
    const start = performance.now();
    fn();
    await measureFrame();
    await measureFrame();
    const end = performance.now();
    setBenchmarkResults(prev => ({ ...prev, [label]: (end - start).toFixed(2) }));
    setRunning(null);
  };

  const benchmarkRender = (count) => {
    const newTasks = Array.from({ length: count }, (_, i) => ({
      id: nextId++,
      name: `Task ${i + 1}`,
      priority: PRIORITIES[i % 3],
    }));
    runBenchmark(`render-${count}`, () => setTasks(newTasks));
  };

  const benchmarkUpdate = (count) => {
    if (tasks.length < count) return;
    runBenchmark(`update-${count}`, () =>
      setTasks(prev => prev.map((t, i) => i < count ? { ...t, name: t.name + ' ★' } : t))
    );
  };

  const benchmarkDelete = (count) => {
    if (tasks.length < count) return;
    runBenchmark(`delete-${count}`, () => setTasks(prev => prev.slice(count)));
  };

  const clearTasks = () => {
    setTasks([]);
    setBenchmarkResults({});
  };

  return (
    <div className="app">
      <h1>React Todo <span className="framework-badge">React</span></h1>

      <div className="add-form">
        <input
          value={taskName}
          onChange={e => setTaskName(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && addTask()}
          placeholder="Task name"
        />
        <select value={priority} onChange={e => setPriority(e.target.value)}>
          {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
        </select>
        <button onClick={addTask}>Add</button>
      </div>

      <div className="task-count">Total tasks: {tasks.length}</div>

      <div className="task-list">
        {tasks.map(task => (
          <div key={task.id} className="task-item" style={{ borderLeftColor: PRIORITY_COLORS[task.priority] }}>
            {editingId === task.id ? (
              <>
                <input value={editName} onChange={e => setEditName(e.target.value)} />
                <select value={editPriority} onChange={e => setEditPriority(e.target.value)}>
                  {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
                <button className="btn-save" onClick={() => saveEdit(task.id)}>Save</button>
                <button className="btn-cancel" onClick={() => setEditingId(null)}>Cancel</button>
              </>
            ) : (
              <>
                <span className="task-name">{task.name}</span>
                <span className="task-priority" style={{ color: PRIORITY_COLORS[task.priority] }}>{task.priority}</span>
                <button className="btn-edit" onClick={() => startEdit(task)}>Edit</button>
                <button className="btn-delete" onClick={() => deleteTask(task.id)}>Delete</button>
              </>
            )}
          </div>
        ))}
      </div>

      <div className="benchmark-section">
        <h2>Benchmark</h2>
        <div className="benchmark-buttons">
          <button onClick={() => benchmarkRender(100)} disabled={!!running}>Render 100</button>
          <button onClick={() => benchmarkRender(500)} disabled={!!running}>Render 500</button>
          <button onClick={() => benchmarkRender(1000)} disabled={!!running}>Render 1000</button>
          <button onClick={() => benchmarkUpdate(50)} disabled={!!running || tasks.length < 50}>Update 50</button>
          <button onClick={() => benchmarkDelete(50)} disabled={!!running || tasks.length < 50}>Delete 50</button>
          <button className="btn-clear" onClick={clearTasks}>Clear All</button>
        </div>
        {running && <div className="benchmark-status">⏳ Running: {running}...</div>}
        <div className="benchmark-results">
          {Object.entries(benchmarkResults).map(([key, val]) => (
            <div key={key} className="result-item">{key}: <strong>{val}ms</strong></div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default App;
