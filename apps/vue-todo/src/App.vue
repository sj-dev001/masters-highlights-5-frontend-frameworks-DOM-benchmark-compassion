<template>
  <div class="app">
    <h1>Vue Todo <span class="framework-badge">Vue</span></h1>

    <div class="add-form">
      <input v-model="taskName" @keydown.enter="addTask" placeholder="Task name" />
      <select v-model="priority">
        <option v-for="p in priorities" :key="p" :value="p">{{ p }}</option>
      </select>
      <button @click="addTask">Add</button>
    </div>

    <div class="task-count">Total tasks: {{ tasks.length }}</div>

    <div class="task-list">
      <div
        v-for="task in tasks"
        :key="task.id"
        class="task-item"
        :style="{ borderLeftColor: priorityColors[task.priority] }"
      >
        <template v-if="editingId === task.id">
          <input v-model="editName" />
          <select v-model="editPriority">
            <option v-for="p in priorities" :key="p" :value="p">{{ p }}</option>
          </select>
          <button class="btn-save" @click="saveEdit(task.id)">Save</button>
          <button class="btn-cancel" @click="editingId = null">Cancel</button>
        </template>
        <template v-else>
          <span class="task-name">{{ task.name }}</span>
          <span class="task-priority" :style="{ color: priorityColors[task.priority] }">{{ task.priority }}</span>
          <button class="btn-edit" @click="startEdit(task)">Edit</button>
          <button class="btn-delete" @click="deleteTask(task.id)">Delete</button>
        </template>
      </div>
    </div>

    <div class="benchmark-section">
      <h2>Benchmark</h2>
      <div class="benchmark-buttons">
        <button @click="benchmarkRender(100)" :disabled="!!running">Render 100</button>
        <button @click="benchmarkRender(500)" :disabled="!!running">Render 500</button>
        <button @click="benchmarkRender(1000)" :disabled="!!running">Render 1000</button>
        <button @click="benchmarkUpdate(50)" :disabled="!!running || tasks.length < 50">Update 50</button>
        <button @click="benchmarkDelete(50)" :disabled="!!running || tasks.length < 50">Delete 50</button>
        <button class="btn-clear" @click="clearTasks">Clear All</button>
      </div>
      <div v-if="running" class="benchmark-status">⏳ Running: {{ running }}...</div>
      <div class="benchmark-results">
        <div v-for="(val, key) in benchmarkResults" :key="key" class="result-item">
          {{ key }}: <strong>{{ val }}ms</strong>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      tasks: [],
      taskName: '',
      priority: 'medium',
      editingId: null,
      editName: '',
      editPriority: 'medium',
      benchmarkResults: {},
      running: null,
      nextId: 1,
      priorities: ['low', 'medium', 'high'],
      priorityColors: { high: '#dc3545', medium: '#ffc107', low: '#28a745' },
    };
  },
  methods: {
    addTask() {
      if (!this.taskName.trim()) return;
      this.tasks.push({ id: this.nextId++, name: this.taskName, priority: this.priority });
      this.taskName = '';
    },
    startEdit(task) {
      this.editingId = task.id;
      this.editName = task.name;
      this.editPriority = task.priority;
    },
    saveEdit(id) {
      if (!this.editName.trim()) return;
      const task = this.tasks.find(t => t.id === id);
      if (task) {
        task.name = this.editName;
        task.priority = this.editPriority;
      }
      this.editingId = null;
    },
    deleteTask(id) {
      this.tasks = this.tasks.filter(t => t.id !== id);
    },
    measureFrame() {
      return new Promise(r => requestAnimationFrame(r));
    },
    async runBenchmark(label, fn) {
      this.running = label;
      const start = performance.now();
      fn();
      await this.measureFrame();
      await this.measureFrame();
      const end = performance.now();
      this.benchmarkResults = { ...this.benchmarkResults, [label]: (end - start).toFixed(2) };
      this.running = null;
    },
    benchmarkRender(count) {
      const newTasks = Array.from({ length: count }, (_, i) => ({
        id: this.nextId++,
        name: `Task ${i + 1}`,
        priority: this.priorities[i % 3],
      }));
      this.runBenchmark(`render-${count}`, () => { this.tasks = newTasks; });
    },
    benchmarkUpdate(count) {
      if (this.tasks.length < count) return;
      this.runBenchmark(`update-${count}`, () => {
        for (let i = 0; i < count; i++) {
          this.tasks[i].name += ' ★';
        }
      });
    },
    benchmarkDelete(count) {
      if (this.tasks.length < count) return;
      this.runBenchmark(`delete-${count}`, () => { this.tasks = this.tasks.slice(count); });
    },
    clearTasks() {
      this.tasks = [];
      this.benchmarkResults = {};
    },
  },
};
</script>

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
  background: #42b883;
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
  background: #42b883;
  color: #fff;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}
.add-form button:hover {
  background: #38a16e;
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
.task-item .task-name {
  flex: 1;
}
.task-item .task-priority {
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
.btn-edit { background: #ffc107; color: #000; }
.btn-edit:hover { background: #e0a800; }
.btn-delete { background: #dc3545; color: #fff; }
.btn-delete:hover { background: #c82333; }
.btn-save { background: #28a745; color: #fff; }
.btn-save:hover { background: #218838; }
.btn-cancel { background: #6c757d; color: #fff; }
.btn-cancel:hover { background: #5a6268; }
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
  border: 1px solid #42b883;
  background: #fff;
  color: #42b883;
  border-radius: 4px;
  cursor: pointer;
  font-size: 13px;
}
.benchmark-buttons button:hover:not(:disabled) {
  background: #42b883;
  color: #fff;
}
.benchmark-buttons button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.btn-clear {
  border-color: #dc3545 !important;
  color: #dc3545 !important;
}
.btn-clear:hover:not(:disabled) {
  background: #dc3545 !important;
  color: #fff !important;
}
.benchmark-status {
  color: #42b883;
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
  color: #42b883;
}
</style>
