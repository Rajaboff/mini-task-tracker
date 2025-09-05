export interface Task {
  id: string;
  title: string;
  completed: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateTaskRequest {
  title: string;
  completed?: boolean;
}

export interface UpdateTaskRequest {
  title?: string;
  completed?: boolean;
}

export interface TaskResponse {
  success: boolean;
  data?: Task | Task[];
  message?: string;
  error?: string;
}
