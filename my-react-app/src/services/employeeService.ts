import api from "./api";
import type { Employee, EmployeeSearchRequest, EmployeeSearchResponse } from "../types/employee";

export const getAllEmployees = async (request: EmployeeSearchRequest, sortColumn: string = 'username', sortOrder: string = 'asc'): Promise<EmployeeSearchResponse> => {
  const response = await api.post<EmployeeSearchResponse>(`/employees/search?sortColumn=${sortColumn}&sortOrder=${sortOrder}`, request);
  return response.data;
};

export const getEmployeeById = async (id: number): Promise<Employee> => {
  const response = await api.get<Employee>(`/employees/${id}`);
  return response.data;
};

export const createEmployee = async (employee: Omit<Employee, 'id'>): Promise<Employee> => {
  const response = await api.post<Employee>('/employees', employee);
  return response.data;
};

export const updateEmployee = async (id: number, employee: Omit<Employee, 'id'>): Promise<Employee> => {
  const response = await api.put<Employee>(`/employees/${id}`, employee);
  return response.data;
};

export const deleteEmployee = async (id: number): Promise<string> => {
  const response = await api.delete(`/employees/${id}`);
  return response.data;
};
