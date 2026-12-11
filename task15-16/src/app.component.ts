import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Task, TodoService } from './todo.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html'
})
export class AppComponent {
  text = '';
  filter = 'all';

  constructor(public todo: TodoService) {}

  get visibleTasks(): Task[] {
    return this.todo.tasks.filter((task) =>
      this.filter === 'all' || task.completed === (this.filter === 'done')
    );
  }

  get completed(): number {
    return this.todo.tasks.filter((task) => task.completed).length;
  }

  addTask(): void {
    const text = this.text.trim();
    if (!text) return;
    this.todo.add(text);
    this.text = '';
  }

  taskId(_index: number, task: Task): number {
    return task.id;
  }
}
