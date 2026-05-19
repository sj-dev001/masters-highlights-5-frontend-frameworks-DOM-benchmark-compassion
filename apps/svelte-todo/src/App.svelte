<script>
  let tasks = $state([]);
  let taskName = $state('');
  let priority = $state('medium');
  let editingId = $state(null);
  let editName = $state('');
  let editPriority = $state('medium');
  let benchmarkResults = $state({});
  let running = $state(null);
  let nextId = $state(1);

  const priorities = ['low', 'medium', 'high'];
  const priorityColors = { high: '#dc3545', medium: '#ffc107', low: '#28a745' };

  function addTask() {
    if (!taskName.trim()) return;
    tasks = [...tasks, { id: nextId++, name: taskName, priority }];
    taskName = '';
  }

  function startEdit(task) {
    editingId = task.id;
    editName = task.name;
    editPriority = task.priority;
  }

  function saveEdit(id) {
    if (!editName.trim()) return;
    tasks = tasks.map(t => t.id === id ? { ...t, name: editName, priority: editPriority } : t);
    editingId = null;
  }

  function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
  }

  const measureFrame = () => new Promise(r => requestAnimationFrame(r));

  async function runBenchmark(label, fn) {
    running = label;
    const start = performance.now();
    fn();
    await measureFrame();
    await measureFrame();
    const end = performance.now();
    benchmarkResults = { ...benchmarkResults, [label]: (end - start).toFixed(2) };
    running = null;
  }

  function benchmarkRender(count) {
    const newTasks = Array.from({ length: count }, (_, i) => ({
      id: nextId++,
      name: `Task ${i + 1}`,
      priority: priorities[i % 3],
    }));
    runBenchmark(`render-${count}`, () => { tasks = newTasks; });
  }

  function benchmarkUpdate(count) {
    if (tasks.length < count) return;
    runBenchmark(`update-${count}`, () => {
      tasks = tasks.map((t, i) => i < count ? { ...t, name: t.name + ' ★' } : t);
    });
  }

  function benchmarkDelete(count) {
    if (tasks.length < count) return;
    runBenchmark(`delete-${count}`, () => { tasks = tasks.slice(count); });
  }

  function clearTasks() {
    tasks = [];
    benchmarkResults = {};
  }
</script>

<div class="app">
  <h1>Svelte Todo <span class="framework-badge">Svelte</span></h1>

  <div class="add-form">
    <input bind:value={taskName} onkeydown={e => e.key === 'Enter' && addTask()} placeholder="Task name" />
    <select bind:value={priority}>
      {#each priorities as p}
        <option value={p}>{p}</option>
      {/each}
    </select>
    <button onclick={addTask}>Add</button>
  </div>

  <div class="task-count">Total tasks: {tasks.length}</div>

  <div class="task-list">
    {#each tasks as task (task.id)}
      <div class="task-item" style="border-left-color: {priorityColors[task.priority]}">
        {#if editingId === task.id}
          <input bind:value={editName} />
          <select bind:value={editPriority}>
            {#each priorities as p}
              <option value={p}>{p}</option>
            {/each}
          </select>
          <button class="btn-save" onclick={() => saveEdit(task.id)}>Save</button>
          <button class="btn-cancel" onclick={() => editingId = null}>Cancel</button>
        {:else}
          <span class="task-name">{task.name}</span>
          <span class="task-priority" style="color: {priorityColors[task.priority]}">{task.priority}</span>
          <button class="btn-edit" onclick={() => startEdit(task)}>Edit</button>
          <button class="btn-delete" onclick={() => deleteTask(task.id)}>Delete</button>
        {/if}
      </div>
    {/each}
  </div>

  <div class="benchmark-section">
    <h2>Benchmark</h2>
    <div class="benchmark-buttons">
      <button onclick={() => benchmarkRender(100)} disabled={running !== null}>Render 100</button>
      <button onclick={() => benchmarkRender(500)} disabled={running !== null}>Render 500</button>
      <button onclick={() => benchmarkRender(1000)} disabled={running !== null}>Render 1000</button>
      <button onclick={() => benchmarkUpdate(50)} disabled={running !== null || tasks.length < 50}>Update 50</button>
      <button onclick={() => benchmarkDelete(50)} disabled={running !== null || tasks.length < 50}>Delete 50</button>
      <button class="btn-clear" onclick={clearTasks}>Clear All</button>
    </div>
    {#if running}
      <div class="benchmark-status">⏳ Running: {running}...</div>
    {/if}
    <div class="benchmark-results">
      {#each Object.entries(benchmarkResults) as [key, val]}
        <div class="result-item">{key}: <strong>{val}ms</strong></div>
      {/each}
    </div>
  </div>
</div>

<style>
  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }
  body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    background: #f5f5f5;
    color: #333;
    padding: 20px;
  }
  .app {
    max-width: 700px;
    margin: 0 auto;
    background: #fff;
    border-radius: 8px;
    padding: 24px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  }
  h1 {
    font-size: 24px;
    margin-bottom: 20px;
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .framework-badge {
    font-size: 12px;
    background: #ff3e00;
    color: #fff;
    padding: 2px 8px;
    border-radius: 4px;
    font-weight: 600;
  }
  .add-form {
    display: flex;
    gap: 8px;
    margin-bottom: 16px;
  }
  .add-form input {
    flex: 1;
    padding: 8px 12px;
    border: 1px solid #ddd;
    border-radius: 4px;
    font-size: 14px;
  }
  .add-form select {
    padding: 8px;
    border: 1px solid #ddd;
    border-radius: 4px;
    font-size: 14px;
  }
  .add-form button {
    padding: 8px 16px;
    background: #ff3e00;
    color: #fff;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 14px;
  }
  .add-form button:hover {
    background: #cc3200;
  }
  .task-count {
    font-size: 13px;
    color: #888;
    margin-bottom: 12px;
  }
  .task-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-bottom: 24px;
    max-height: 500px;
    overflow-y: auto;
  }
  .task-item {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 12px;
    background: #fafafa;
    border-left: 4px solid #ddd;
    border-radius: 4px;
    font-size: 14px;
  }
  .task-item :global(.task-name) {
    flex: 1;
  }
  .task-item :global(.task-priority) {
    font-size: 12px;
    font-weight: 600;
    text-transform: uppercase;
    min-width: 50px;
  }
  .task-item input {
    padding: 4px 8px;
    border: 1px solid #ddd;
    border-radius: 4px;
    font-size: 13px;
  }
  .task-item select {
    padding: 4px;
    border: 1px solid #ddd;
    border-radius: 4px;
    font-size: 13px;
  }
  .task-item button {
    padding: 4px 10px;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 12px;
  }
  :global(.btn-edit) { background: #ffc107; color: #000; }
  :global(.btn-edit:hover) { background: #e0a800; }
  :global(.btn-delete) { background: #dc3545; color: #fff; }
  :global(.btn-delete:hover) { background: #c82333; }
  :global(.btn-save) { background: #28a745; color: #fff; }
  :global(.btn-save:hover) { background: #218838; }
  :global(.btn-cancel) { background: #6c757d; color: #fff; }
  :global(.btn-cancel:hover) { background: #5a6268; }
  .benchmark-section {
    border-top: 2px solid #eee;
    padding-top: 20px;
  }
  .benchmark-section h2 {
    font-size: 18px;
    margin-bottom: 12px;
  }
  .benchmark-buttons {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 12px;
  }
  .benchmark-buttons button {
    padding: 8px 14px;
    border: 1px solid #ff3e00;
    background: #fff;
    color: #ff3e00;
    border-radius: 4px;
    cursor: pointer;
    font-size: 13px;
  }
  .benchmark-buttons button:hover:not(:disabled) {
    background: #ff3e00;
    color: #fff;
  }
  .benchmark-buttons button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  :global(.btn-clear) {
    border-color: #dc3545 !important;
    color: #dc3545 !important;
  }
  :global(.btn-clear:hover:not(:disabled)) {
    background: #dc3545 !important;
    color: #fff !important;
  }
  .benchmark-status {
    color: #ff3e00;
    font-size: 14px;
    margin-bottom: 8px;
  }
  .benchmark-results {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .result-item {
    background: #e9ecef;
    padding: 6px 12px;
    border-radius: 4px;
    font-size: 13px;
    font-family: 'Courier New', monospace;
  }
  .result-item strong {
    color: #ff3e00;
  }
</style>
