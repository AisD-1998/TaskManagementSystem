import { api } from "./client";

export type Project = {
  id: string;
  name: string;
  description?: string;
  startDate?: string;
  endDate?: string;
  status: 'Active' | 'Completed';
  taskCount: number;
};

export const getProjects = async (): Promise<Project[]> => (await api.get("/projects")).data;
export const getProject = async (id: string): Promise<Project> => (await api.get(`/projects/${id}`)).data;

export const createProject = async (data: Omit<Project, "id" | "taskCount">): Promise<string> => {
  return (await api.post("/projects", data)).data;
};

export const updateProject = async (id: string, data: Partial<Project>): Promise<void> => {
  await api.put(`/projects/${id}`, { id, ...data });
};

export const deleteProject = async (id: string): Promise<void> => {
  await api.delete(`/projects/${id}`);
};
