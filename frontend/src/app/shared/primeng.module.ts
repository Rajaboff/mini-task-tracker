import { NgModule } from '@angular/core';

// PrimeNG Core
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { DialogModule } from 'primeng/dialog';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { PaginatorModule } from 'primeng/paginator';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';

const PRIMENG_MODULES = [
  TableModule,
  ButtonModule,
  CheckboxModule,
  TagModule,
  ToastModule,
  DialogModule,
  ConfirmDialogModule,
  ProgressSpinnerModule,
  PaginatorModule,
  DropdownModule,
  InputTextModule
];

@NgModule({
  imports: [...PRIMENG_MODULES],
  exports: [...PRIMENG_MODULES]
})
export class PrimeNGModule { }
