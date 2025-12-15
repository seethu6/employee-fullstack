import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";
import { getAllEmployees, getEmployeeById, createEmployee, updateEmployee, deleteEmployee } from "../services/employeeService";
import type { Employee, EmployeeSearchRequest, EmployeeSearchResponse } from "../types/employee";

type EmployeeContextType = {
  employees: Employee[];
  loading: boolean;
  totalRecords: number;
  searchEmployees: (request: EmployeeSearchRequest, sortColumn?: string, sortOrder?: string) => Promise<void>;
  getEmployee: (id: number) => Promise<Employee>;
  createEmployee: (emp: Omit<Employee, 'id'>) => Promise<void>;
  updateEmployee: (id: number, emp: Omit<Employee, 'id'>) => Promise<void>;
  deleteEmployee: (id: number) => Promise<void>;
};

const EmployeeContext = createContext<EmployeeContextType | undefined>(undefined);

export const EmployeeProvider = ({ children }: { children: ReactNode }) => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(false);
  const [totalRecords, setTotalRecords] = useState(0);

  const searchEmployees = async (request: EmployeeSearchRequest, sortColumn: string = 'username', sortOrder: string = 'asc') => {
    setLoading(true);
    try {
      const response: EmployeeSearchResponse = await getAllEmployees(request, sortColumn, sortOrder);
      setEmployees(response.content);
      setTotalRecords(response.totalElements);
    } catch (error) {
      console.error('Failed to fetch employees:', error);
      setEmployees([]);
      setTotalRecords(0);
    } finally {
      setLoading(false);
    }
  };

  const getEmployee = async (id: number): Promise<Employee> => {
    const employee = await getEmployeeById(id);
    return employee;
  };

  const handleCreateEmployee = async (emp: Omit<Employee, 'id'>) => {
    await createEmployee(emp);
    // Refresh the current search
    await searchEmployees({
      page: 0,
      size: 5,
      filters: { id: '', username: '', email: '', department: '', salary: '' }
    });
  };

  const handleUpdateEmployee = async (id: number, emp: Omit<Employee, 'id'>) => {
    await updateEmployee(id, emp);
    // Refresh the current search
    await searchEmployees({
      page: 0,
      size: 5,
      filters: { id: '', username: '', email: '', department: '', salary: '' }
    });
  };

  const handleDeleteEmployee = async (id: number) => {
    await deleteEmployee(id);
    // Refresh the current search
    await searchEmployees({
      page: 0,
      size: 5,
      filters: { id: '', username: '', email: '', department: '', salary: '' }
    });
  };

  return (
    <EmployeeContext.Provider value={{
      employees,
      loading,
      totalRecords,
      searchEmployees,
      getEmployee,
      createEmployee: handleCreateEmployee,
      updateEmployee: handleUpdateEmployee,
      deleteEmployee: handleDeleteEmployee
    }}>
      {children}
    </EmployeeContext.Provider>
  );
};

export const useEmployees = () => {
  const ctx = useContext(EmployeeContext);
  if (!ctx) throw new Error("useEmployees must be used inside EmployeeProvider");
  return ctx;
};
