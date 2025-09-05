import { Component, EventEmitter, Output, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';

// PrimeNG
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { MessageModule } from 'primeng/message';

import { Task, CreateTaskRequest } from '../../models/task.model';
import { TaskService } from '../../services/task.service';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    InputTextModule,
    ButtonModule,
    CheckboxModule,
    MessageModule
  ],
  templateUrl: './task-form.component.html',
  styleUrls: ['./task-form.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TaskFormComponent {
  @Output() taskCreated = new EventEmitter<Task>();
  @Output() formClosed = new EventEmitter<void>();

  taskForm: FormGroup;
  isSubmitting = false;
  errorMessage = '';

  constructor(
    private formBuilder: FormBuilder,
    private taskService: TaskService
  ) {
    this.taskForm = this.formBuilder.group({
      title: ['', [
        Validators.required,
        Validators.minLength(1),
        Validators.maxLength(255)
      ]],
      completed: [false]
    });
  }

  /**
   * Отправить форму
   */
  onSubmit(): void {
    if (this.taskForm.valid) {
      this.isSubmitting = true;
      this.errorMessage = '';

      const formValue = this.taskForm.value;
      const taskData: CreateTaskRequest = {
        title: formValue.title.trim(),
        completed: formValue.completed || false
      };

      this.taskService.createTask(taskData).subscribe({
        next: (newTask) => {
          this.taskCreated.emit(newTask);
          this.resetForm();
          this.isSubmitting = false;
        },
        error: (error) => {
          this.errorMessage = error.message;
          this.isSubmitting = false;
        }
      });
    } else {
      this.markFormGroupTouched();
    }
  }

  /**
   * Отменить создание задачи
   */
  onCancel(): void {
    this.resetForm();
    this.formClosed.emit();
  }

  /**
   * Сбросить форму
   */
  private resetForm(): void {
    this.taskForm.reset({
      title: '',
      completed: false
    });
    this.errorMessage = '';
  }

  /**
   * Пометить все поля как затронутые для показа ошибок валидации
   */
  private markFormGroupTouched(): void {
    Object.keys(this.taskForm.controls).forEach(key => {
      const control = this.taskForm.get(key);
      if (control) {
        control.markAsTouched();
      }
    });
  }

  /**
   * Проверить, есть ли ошибка в поле
   */
  hasFieldError(fieldName: string): boolean {
    const field = this.taskForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  /**
   * Получить сообщение об ошибке для поля
   */
  getFieldErrorMessage(fieldName: string): string {
    const field = this.taskForm.get(fieldName);

    if (field && field.errors) {
      if (field.errors['required']) {
        return 'Это поле обязательно для заполнения';
      }
      if (field.errors['minlength']) {
        return 'Название должно содержать минимум 1 символ';
      }
      if (field.errors['maxlength']) {
        return 'Название не может превышать 255 символов';
      }
    }

    return '';
  }

  /**
   * Обработчик Enter в поле ввода
   */
  onEnterPressed(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.onSubmit();
    }
  }
}
