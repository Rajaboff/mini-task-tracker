import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil, debounceTime, distinctUntilChanged } from 'rxjs';

// PrimeNG
import { MessageService, ConfirmationService } from 'primeng/api';

import { Task, PaginationMeta, PaginationQuery } from '../../models/task.model';
import { TaskService } from '../../services/task.service';
import { TaskFormComponent } from '../task-form/task-form.component';
import { PrimeNGModule } from '../../shared/primeng.module';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    PrimeNGModule,
    TaskFormComponent
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './task-list.component.html',
  styleUrls: ['./task-list.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TaskListComponent implements OnInit, OnDestroy {
  tasks: Task[] = [];
  loading = false;
  showTaskForm = false;

  // Пагинация и фильтрация
  paginationMeta: PaginationMeta | null = null;
  currentQuery: PaginationQuery = {
    page: 1,
    limit: 10,
    status: 'all',
    search: ''
  };

  // Опции для фильтров (оптимизированы для производительности)
  readonly statusOptions = [
    { label: 'Все задачи', value: 'all' },
    { label: 'Выполненные', value: 'completed' },
    { label: 'В процессе', value: 'pending' }
  ];

  readonly pageSizeOptions = [
    { label: '5 задач', value: 5 },
    { label: '10 задач', value: 10 },
    { label: '20 задач', value: 20 },
    { label: '50 задач', value: 50 }
  ];

  // Subjects для debounce поиска
  private searchSubject = new Subject<string>();
  private destroy$ = new Subject<void>();

  constructor(
    private taskService: TaskService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.setupSubscriptions();
    this.setupSearchDebounce();
    this.loadTasks();
  }

  private setupSubscriptions(): void {
    // Подписываемся на изменения состояния загрузки
    this.taskService.loading$
      .pipe(takeUntil(this.destroy$))
      .subscribe(loading => {
        this.loading = loading;
        this.cdr.markForCheck();
      });

    // Подписываемся на изменения списка задач
    this.taskService.tasks$
      .pipe(takeUntil(this.destroy$))
      .subscribe(tasks => {
        this.tasks = tasks;
        this.cdr.markForCheck();
      });

    // Подписываемся на изменения пагинации
    this.taskService.paginationMeta$
      .pipe(takeUntil(this.destroy$))
      .subscribe(meta => {
        this.paginationMeta = meta;
        this.cdr.markForCheck();
      });

    // Подписываемся на изменения текущего запроса
    this.taskService.currentQuery$
      .pipe(takeUntil(this.destroy$))
      .subscribe(query => {
        this.currentQuery = query;
        this.cdr.markForCheck();
      });
  }

  private setupSearchDebounce(): void {
    // Настраиваем debounce для поиска
    this.searchSubject
      .pipe(
        debounceTime(500), // Ждем 500мс после последнего ввода
        distinctUntilChanged(), // Игнорируем если значение не изменилось
        takeUntil(this.destroy$)
      )
      .subscribe(searchTerm => {
        this.taskService.updateQuery({ search: searchTerm });
      });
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
        // Убираем сообщение об успехе для первоначальной загрузки
        // this.showSuccess('Список задач обновлен');
      },
      error: (error) => {
        this.showError('Ошибка загрузки задач', error.message);
      }
    });
  }

  /**
   * Обновить список задач (с сообщением)
   */
  refreshTasks(): void {
    this.taskService.getTasks().subscribe({
      next: () => {
        this.showSuccess('Список задач обновлен');
      },
      error: (error) => {
        this.showError('Ошибка обновления задач', error.message);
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

  // Методы для пагинации и фильтрации

  /**
   * Обработчик смены страницы
   */
  onPageChange(event: any): void {
    const page = event.page + 1; // PrimeNG использует 0-based индексы
    const limit = event.rows;
    this.taskService.updateQuery({ page, limit });
  }

  /**
   * Обработчик изменения фильтра статуса
   */
  onStatusFilterChange(status: string): void {
    this.taskService.updateQuery({ status: status as any });
  }

  /**
   * Обработчик изменения размера страницы
   */
  onPageSizeChange(limit: number): void {
    this.taskService.changePageSize(limit);
  }

  /**
   * Обработчик ввода поискового запроса
   */
  onSearchInput(searchTerm: string): void {
    this.searchSubject.next(searchTerm);
  }

  /**
   * Сбросить все фильтры и поиск
   */
  resetFilters(): void {
    this.currentQuery.search = '';
    this.taskService.resetFilters();
    this.showSuccess('Фильтры сброшены');
  }

  // Кеш для мемоизации
  private _cachedRecordsInfo: string = '';
  private _lastPaginationMeta: PaginationMeta | null = null;

  /**
   * Получить общее количество элементов для пагинатора
   */
  getTotalRecords(): number {
    return this.paginationMeta?.total || 0;
  }

  /**
   * Получить количество строк на странице для пагинатора
   */
  getRows(): number {
    return this.paginationMeta?.limit || 10;
  }

  /**
   * Получить текущую страницу для пагинатора (0-based)
   */
  getCurrentPage(): number {
    return this.paginationMeta ? this.paginationMeta.page - 1 : 0;
  }

  /**
   * Получить информацию о текущем диапазоне записей (с мемоизацией)
   */
  getRecordsInfo(): string {
    // Проверяем, изменились ли метаданные пагинации
    if (this._lastPaginationMeta === this.paginationMeta && this._cachedRecordsInfo) {
      return this._cachedRecordsInfo;
    }

    if (!this.paginationMeta || this.paginationMeta.total === 0) {
      this._cachedRecordsInfo = 'Нет задач';
    } else {
      const { page, limit, total } = this.paginationMeta;
      const start = (page - 1) * limit + 1;
      const end = Math.min(page * limit, total);
      this._cachedRecordsInfo = `${start}-${end} из ${total} задач`;
    }

    this._lastPaginationMeta = this.paginationMeta;
    return this._cachedRecordsInfo;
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
