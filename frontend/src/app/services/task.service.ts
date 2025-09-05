import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, BehaviorSubject } from 'rxjs';
import { catchError, tap, map } from 'rxjs/operators';
import { Task, CreateTaskRequest, UpdateTaskRequest, ApiResponse } from '../models/task.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private readonly API_URL = `${environment.apiUrl}/tasks`;

  // Состояние задач для реактивности
  private tasksSubject = new BehaviorSubject<Task[]>([]);
  public tasks$ = this.tasksSubject.asObservable();

  private loadingSubject = new BehaviorSubject<boolean>(false);
  public loading$ = this.loadingSubject.asObservable();

  constructor(private http: HttpClient) {}

  /**
   * Получить все задачи
   */
  getTasks(): Observable<Task[]> {
    this.loadingSubject.next(true);

    return this.http.get<ApiResponse<Task[]>>(this.API_URL).pipe(
      map(response => response.data || []),
      tap(tasks => {
        this.tasksSubject.next(tasks);
        this.loadingSubject.next(false);
      }),
      catchError(error => {
        this.loadingSubject.next(false);
        return this.handleError(error);
      })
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
        const currentTasks = this.tasksSubject.value;
        this.tasksSubject.next([newTask, ...currentTasks]);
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
        const currentTasks = this.tasksSubject.value;
        const filteredTasks = currentTasks.filter(task => task.id !== id);
        this.tasksSubject.next(filteredTasks);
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
