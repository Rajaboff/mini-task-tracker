import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';

// PrimeNG
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { DialogModule } from 'primeng/dialog';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ProgressSpinnerModule } from 'primeng/progressspinner';

import { Task } from '../../models/task.model';
import { TaskService } from '../../services/task.service';
import { TaskFormComponent } from '../task-form/task-form.component';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableModule,
    ButtonModule,
    CheckboxModule,
    TagModule,
    ToastModule,
    DialogModule,
    ConfirmDialogModule,
    ProgressSpinnerModule,
    TaskFormComponent
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './task-list.component.html',
  styleUrls: ['./task-list.component.scss']
})
export class TaskListComponent implements OnInit, OnDestroy {
  tasks: Task[] = [];
  loading = false;
  showTaskForm = false;

  private destroy$ = new Subject<void>();

  constructor(
    private taskService: TaskService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService
  ) {}

  ngOnInit(): void {
    this.loadTasks();

    // Подписываемся на изменения состояния загрузки
    this.taskService.loading$
      .pipe(takeUntil(this.destroy$))
      .subscribe(loading => this.loading = loading);

    // Подписываемся на изменения списка задач
    this.taskService.tasks$
      .pipe(takeUntil(this.destroy$))
      .subscribe(tasks => this.tasks = tasks);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Загрузить список задач
   */
  loadTasks(): void {
    this.taskService.getTasks().subscribe({
      next: () => {
        this.showSuccess('Список задач обновлен');
      },
      error: (error) => {
        this.showError('Ошибка загрузки задач', error.message);
      }
    });
  }

  /**
   * Переключить статус задачи
   */
  toggleTaskStatus(task: Task): void {
    const newStatus = !task.completed;
    const statusText = newStatus ? 'выполненной' : 'невыполненной';

    this.taskService.toggleTaskStatus(task.id, newStatus).subscribe({
      next: () => {
        this.showSuccess(`Задача помечена как ${statusText}`);
      },
      error: (error) => {
        this.showError('Ошибка изменения статуса', error.message);
      }
    });
  }

  /**
   * Удалить задачу с подтверждением
   */
  deleteTask(task: Task): void {
    this.confirmationService.confirm({
      message: `Вы уверены, что хотите удалить задачу "${task.title}"?`,
      header: 'Подтверждение удаления',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Да',
      rejectLabel: 'Отмена',
      accept: () => {
        this.taskService.deleteTask(task.id).subscribe({
          next: () => {
            this.showSuccess('Задача успешно удалена');
          },
          error: (error) => {
            this.showError('Ошибка удаления задачи', error.message);
          }
        });
      }
    });
  }

  /**
   * Показать форму создания задачи
   */
  showCreateTaskForm(): void {
    this.showTaskForm = true;
  }

  /**
   * Обработчик создания новой задачи
   */
  onTaskCreated(task: Task): void {
    this.showTaskForm = false;
    this.showSuccess('Новая задача создана');
  }

  /**
   * Закрыть форму создания задачи
   */
  onFormClosed(): void {
    this.showTaskForm = false;
  }

  /**
   * Получить CSS класс для строки таблицы
   */
  getRowClass(task: Task): string {
    return task.completed ? 'task-completed' : '';
  }

  /**
   * Получить тип тега статуса
   */
  getStatusSeverity(completed: boolean): 'success' | 'warning' {
    return completed ? 'success' : 'warning';
  }

  /**
   * Получить текст статуса
   */
  getStatusText(completed: boolean): string {
    return completed ? 'Выполнена' : 'В процессе';
  }

  /**
   * Показать сообщение об успехе
   */
  private showSuccess(summary: string): void {
    this.messageService.add({
      severity: 'success',
      summary: 'Успех',
      detail: summary,
      life: 3000
    });
  }

  /**
   * Показать сообщение об ошибке
   */
  private showError(summary: string, detail?: string): void {
    this.messageService.add({
      severity: 'error',
      summary,
      detail: detail || 'Произошла неожиданная ошибка',
      life: 5000
    });
  }
}
