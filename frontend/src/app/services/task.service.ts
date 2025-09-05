import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Observable, throwError, BehaviorSubject } from 'rxjs';
import { catchError, tap, map } from 'rxjs/operators';
import { Task, CreateTaskRequest, UpdateTaskRequest, ApiResponse, PaginatedApiResponse, PaginationQuery, PaginationMeta } from '../models/task.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private readonly API_URL = `${environment.apiUrl}/tasks`;

  // Состояние задач для реактивности
  private tasksSubject = new BehaviorSubject<Task[]>([]);
  public tasks$ = this.tasksSubject.asObservable();

  // Состояние пагинации
  private paginationMetaSubject = new BehaviorSubject<PaginationMeta | null>(null);
  public paginationMeta$ = this.paginationMetaSubject.asObservable();

  private loadingSubject = new BehaviorSubject<boolean>(false);
  public loading$ = this.loadingSubject.asObservable();

  // Текущие параметры поиска и фильтрации
  private currentQuerySubject = new BehaviorSubject<PaginationQuery>({
    page: 1,
    limit: 10,
    status: 'all'
  });
  public currentQuery$ = this.currentQuerySubject.asObservable();

  constructor(private http: HttpClient) {}

  /**
   * Получить задачи с пагинацией и фильтрацией
   */
  getTasks(query?: PaginationQuery): Observable<{ tasks: Task[], meta: PaginationMeta }> {
    this.loadingSubject.next(true);

    // Обновляем текущий запрос
    const currentQuery = { ...this.currentQuerySubject.value, ...query };
    this.currentQuerySubject.next(currentQuery);

    // Формируем параметры запроса
    let params = new HttpParams();
    if (currentQuery.page) params = params.set('page', currentQuery.page.toString());
    if (currentQuery.limit) params = params.set('limit', currentQuery.limit.toString());
    if (currentQuery.status && currentQuery.status !== 'all') params = params.set('status', currentQuery.status);
    if (currentQuery.search && currentQuery.search.trim()) params = params.set('search', currentQuery.search.trim());

    return this.http.get<PaginatedApiResponse<Task>>(this.API_URL, { params }).pipe(
      map(response => ({
        tasks: response.data || [],
        meta: response.meta
      })),
      tap(({ tasks, meta }) => {
        this.tasksSubject.next(tasks);
        this.paginationMetaSubject.next(meta);
        this.loadingSubject.next(false);
      }),
      catchError(error => {
        this.loadingSubject.next(false);
        return this.handleError(error);
      })
    );
  }

  /**
   * Получить задачу по ID
   */
  getTaskById(id: string): Observable<Task> {
    return this.http.get<ApiResponse<Task>>(`${this.API_URL}/${id}`).pipe(
      map(response => response.data!),
      catchError(error => this.handleError(error))
    );
  }

  /**
   * Создать новую задачу
   */
  createTask(taskData: CreateTaskRequest): Observable<Task> {
    this.loadingSubject.next(true);

    return this.http.post<ApiResponse<Task>>(this.API_URL, taskData).pipe(
      map(response => response.data!),
      tap(newTask => {
        // Перезагружаем данные для корректной пагинации
        this.refreshCurrentPage();
        this.loadingSubject.next(false);
      }),
      catchError(error => {
        this.loadingSubject.next(false);
        return this.handleError(error);
      })
    );
  }

  /**
   * Обновить задачу
   */
  updateTask(id: string, updateData: UpdateTaskRequest): Observable<Task> {
    this.loadingSubject.next(true);

    return this.http.patch<ApiResponse<Task>>(`${this.API_URL}/${id}`, updateData).pipe(
      map(response => response.data!),
      tap(updatedTask => {
        // Обновляем локальные данные для быстрого отклика
        const currentTasks = this.tasksSubject.value;
        const updatedTasks = currentTasks.map(task =>
          task.id === id ? updatedTask : task
        );
        this.tasksSubject.next(updatedTasks);
        this.loadingSubject.next(false);
      }),
      catchError(error => {
        this.loadingSubject.next(false);
        return this.handleError(error);
      })
    );
  }

  /**
   * Удалить задачу
   */
  deleteTask(id: string): Observable<void> {
    this.loadingSubject.next(true);

    return this.http.delete<ApiResponse>(`${this.API_URL}/${id}`).pipe(
      map(() => void 0),
      tap(() => {
        // Перезагружаем данные для корректной пагинации
        this.refreshCurrentPage();
        this.loadingSubject.next(false);
      }),
      catchError(error => {
        this.loadingSubject.next(false);
        return this.handleError(error);
      })
    );
  }

  /**
   * Переключить статус задачи (выполнена/не выполнена)
   */
  toggleTaskStatus(id: string, completed: boolean): Observable<Task> {
    return this.updateTask(id, { completed });
  }

  /**
   * Получить текущее состояние задач
   */
  getCurrentTasks(): Task[] {
    return this.tasksSubject.value;
  }

  /**
   * Получить текущую информацию о пагинации
   */
  getCurrentPaginationMeta(): PaginationMeta | null {
    return this.paginationMetaSubject.value;
  }

  /**
   * Получить текущие параметры запроса
   */
  getCurrentQuery(): PaginationQuery {
    return this.currentQuerySubject.value;
  }

  /**
   * Обновить параметры поиска и фильтрации
   */
  updateQuery(query: Partial<PaginationQuery>): void {
    const newQuery = { ...this.currentQuerySubject.value, ...query };
    // При изменении фильтров возвращаемся на первую страницу
    if ('status' in query || 'search' in query) {
      newQuery.page = 1;
    }
    this.getTasks(newQuery).subscribe();
  }

  /**
   * Перейти на определенную страницу
   */
  goToPage(page: number): void {
    this.getTasks({ page }).subscribe();
  }

  /**
   * Изменить размер страницы
   */
  changePageSize(limit: number): void {
    this.getTasks({ page: 1, limit }).subscribe();
  }

  /**
   * Перезагрузить текущую страницу
   */
  refreshCurrentPage(): void {
    const currentQuery = this.currentQuerySubject.value;
    this.getTasks(currentQuery).subscribe();
  }

  /**
   * Сбросить фильтры и поиск
   */
  resetFilters(): void {
    this.getTasks({
      page: 1,
      limit: 10,
      status: 'all',
      search: ''
    }).subscribe();
  }

  /**
   * Обработка ошибок
   */
  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'Произошла неизвестная ошибка';

    if (error.error instanceof ErrorEvent) {
      // Ошибка клиента
      errorMessage = `Ошибка клиента: ${error.error.message}`;
    } else {
      // Ошибка сервера
      if (error.error?.error) {
        errorMessage = error.error.error;
        if (error.error.details) {
          errorMessage += ` (${error.error.details})`;
        }
      } else {
        errorMessage = `Ошибка сервера: ${error.status} ${error.statusText}`;
      }
    }

    console.error('Ошибка TaskService:', errorMessage, error);
    return throwError(() => new Error(errorMessage));
  }
}
