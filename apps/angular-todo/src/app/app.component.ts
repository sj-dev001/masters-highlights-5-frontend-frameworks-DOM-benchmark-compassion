import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Task {
  id: number;
  name: string;
  priority: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
})
export class AppComponent {
  tasks: Task[] = [];
  taskName = '';
  priority = 'medium';
  editingId: number | null = null;
  editName = '';
  editPriority = 'medium';
  benchmarkResults: Record<string, string> = {};
  running: string | null = null;
  nextId = 1;

  readonly priorities = ['low', 'medium', 'high'];
  readonly priorityColors: Record<string, string> = {
    high: '#dc3545',
    medium: '#ffc107',
    low: '#28a745',
  };

  addTask(): void {
    if (!this.taskName.trim()) return;
    this.tasks.push({ id: this.nextId++, name: this.taskName, priority: this.priority });
    this.taskName = '';
  }

  startEdit(task: Task): void {
    this.editingId = task.id;
    this.editName = task.name;
    this.editPriority = task.priority;
  }

  saveEdit(id: number): void {
    if (!this.editName.trim()) return;
    const task = this.tasks.find(t => t.id === id);
    if (task) {
      task.name = this.editName;
      task.priority = this.editPriority;
    }
    this.editingId = null;
  }

  deleteTask(id: number): void {
    this.tasks = this.tasks.filter(t => t.id !== id);
  }

  private measureFrame(): Promise<void> {
    return new Promise(r => requestAnimationFrame(() => r()));
  }

  private async runBenchmark(label: string, fn: () => void): Promise<void> {
    this.running = label;
    const start = performance.now();
    fn();
    await this.measureFrame();
    await this.measureFrame();
    const end = performance.now();
    this.benchmarkResults = { ...this.benchmarkResults, [label]: (end - start).toFixed(2) };
    this.running = null;
  }

  benchmarkRender(count: number): void {
    const newTasks: Task[] = Array.from({ length: count }, (_, i) => ({
      id: this.nextId++,
      name: `Task ${i + 1}`,
      priority: this.priorities[i % 3],
    }));
    this.runBenchmark(`render-${count}`, () => { this.tasks = newTasks; });
  }

  benchmarkUpdate(count: number): void {
    if (this.tasks.length < count) return;
    this.runBenchmark(`update-${count}`, () => {
      for (let i = 0; i < count; i++) {
        this.tasks[i] = { ...this.tasks[i], name: this.tasks[i].name + ' ★' };
      }
    });
  }

  benchmarkDelete(count: number): void {
    if (this.tasks.length < count) return;
    this.runBenchmark(`delete-${count}`, () => { this.tasks = this.tasks.slice(count); });
  }

  clearTasks(): void {
    this.tasks = [];
    this.benchmarkResults = {};
  }
}
