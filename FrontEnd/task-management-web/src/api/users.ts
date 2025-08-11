import { api } from "./client";

export type User = {
  id: string;
  name: string;
  email: string;
  status: 'Active' | 'Inactive';
  assignedTaskCount: number;
};

export const getUsers = async (): Promise<User[]> => (await api.get("/users")).data;
export const getUser = async (id: string): Promise<User> => (await api.get(`/users/${id}`)).data;

export type NewUser = { name: string; email: string; password: string; status?: 'Active' | 'Inactive' };
export type UpdateUser = Partial<Pick<User, 'name' | 'email' | 'status'>> & { password?: string };

export const createUser = async (data: NewUser): Promise<string> => {
  return (await api.post("/users", { status: 'Active', ...data })).data;
};

export const updateUser = async (id: string, data: UpdateUser): Promise<void> => {
  await api.put(`/users/${id}`, { id, ...data });
};

export const deleteUser = async (id: string): Promise<void> => {
  await api.delete(`/users/${id}`);
};

export const changePassword = async (currentPassword: string | null, newPassword: string): Promise<void> => {
  await api.post(`/auth/change-password`, { currentPassword, newPassword });
};