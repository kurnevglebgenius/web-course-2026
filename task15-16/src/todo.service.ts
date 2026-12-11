import { Injectable } from '@angular/core';

export interface Task {
  id: number;
  text: string;
  completed: boolean;
}

@Injectable({ providedIn: 'root' })
export class TodoService {
  tasks: Task[] = [];
  private nextId = 1;

  add(text: string): void {
    this.tasks.push({ id: this.nextId++, text, completed: false });
  }

  toggle(task: Task): void {
    task.completed = !task.completed;
  }

  remove(id: number): void {
    this.tasks = this.tasks.filter((task) => task.id !== id);
  }
}
