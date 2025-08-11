import { api } from "./client";
import type { Task, Status, Priority } from "../types/task";

export type TaskFilters = {
  q?: string;
  status?: Status;
  assigneeId?: string;
  priority?: Priority;
};

export type NewTask = Omit<Task, "id">;
export type UpdateTask = Partial<Omit<Task, "id" | "projectId">> & { projectId?: string };

export const getTasks = async (filters?: TaskFilters): Promise<Task[]> => {
  const params = new URLSearchParams();
  if (filters?.q) params.set('q', filters.q);
  if (filters?.status) params.set('status', filters.status);
  if (filters?.assigneeId) params.set('assigneeId', filters.assigneeId);
  if (filters?.priority) params.set('priority', String(filters.priority));
  const url = params.toString() ? `/tasks?${params.toString()}` : `/tasks`;
  return (await api.get(url)).data;
};

export const getTask = async (id: string): Promise<Task> => (await api.get(`/tasks/${id}`)).data;

export const createTask = async (input: NewTask): Promise<Task> => (await api.post(`/tasks`, input)).data;

export const updateTask = async (id: string, input: UpdateTask): Promise<Task> => (await api.put(`/tasks/${id}`, { id, ...input })).data;

export const deleteTask = async (id: string): Promise<void> => { await api.delete(`/tasks/${id}`); };

export const reorderTask = async (id: string, data: { status: Status; order?: number }): Promise<void> => {
  await api.put(`/tasks/${id}/status`, { id, status: data.status });
};
