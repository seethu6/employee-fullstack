import React, { useState, useEffect, useRef, useCallback } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { Dialog } from 'primereact/dialog';
import { Toast } from 'primereact/toast';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { useEmployees } from '../context/EmployeeProvider';
import type { Employee, EmployeeSearchRequest } from '../types/employee';

const EmployeeManagement: React.FC = () => {
  const { employees, loading, totalRecords, searchEmployees, getEmployee, createEmployee, updateEmployee, deleteEmployee } = useEmployees();

  const [dialogVisible, setDialogVisible] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    department: '',
    salary: ''
  });
  const [formErrors, setFormErrors] = useState<{[key: string]: string}>({});
  const [formLoading, setFormLoading] = useState(false);

  // Table state
  const [lazyState, setLazyState] = useState({
    first: 0,
    rows: 5,
    page: 0,
    sortField: 'username',
    sortOrder: 1 as 1 | -1,
    filters: {
      id: '',
      username: '',
      email: '',
      department: '',
      salary: ''
    }
  });

  const toast = useRef<Toast>(null);

  // Debounce filter changes
  const debounceTimer = useRef<number>();

  useEffect(() => {
    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
  }, []);

  // Initial load
  useEffect(() => {
    loadLazyData();
  }, []);

  const loadLazyDataWithState = (state: typeof lazyState) => {
    const request: EmployeeSearchRequest = {
      page: state.page,
      size: state.rows,
      filters: {
        id: state.filters.id,
        username: state.filters.username,
        email: state.filters.email,
        department: state.filters.department,
        salary: state.filters.salary
      }
    };
    searchEmployees(request, state.sortField, state.sortOrder === 1 ? 'asc' : 'desc');
  };

  const debouncedFilterChange = useCallback((field: string, value: string) => {
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }
    debounceTimer.current = setTimeout(() => {
      setLazyState(prevState => {
        const newState = {
          ...prevState,
          filters: { ...prevState.filters, [field]: value },
          page: 0,
          first: 0
        };
        // Call the search function with the new state
        const request: EmployeeSearchRequest = {
          page: newState.page,
          size: newState.rows,
          filters: newState.filters
        };
        searchEmployees(request, newState.sortField, newState.sortOrder === 1 ? 'asc' : 'desc');
        return newState;
      });
    }, 300);
  }, [searchEmployees]);

  const loadLazyData = () => {
    loadLazyDataWithState(lazyState);
  };

  const onPage = (event: any) => {
    const newState = { 
      ...lazyState, 
      first: event.first,
      rows: event.rows,
      page: event.page
    };
    setLazyState(newState);
    loadLazyDataWithState(newState);
  };

  const onSort = (event: any) => {
    const newState = { 
      ...lazyState, 
      sortField: event.sortField,
      sortOrder: event.sortOrder,
      page: 0,
      first: 0,
      // Preserve our manual filter structure
      filters: lazyState.filters
    };
    setLazyState(newState);
    loadLazyDataWithState(newState);
  };

  const openAddDialog = () => {
    setEditingEmployee(null);
    setFormData({ username: '', email: '', department: '', salary: '' });
    setFormErrors({});
    setDialogVisible(true);
  };

  const openEditDialog = async (employee: Employee) => {
    setEditingEmployee(employee);
    setFormData({
      username: employee.username,
      email: employee.email,
      department: employee.department,
      salary: employee.salary.toString()
    });
    setFormErrors({});
    setDialogVisible(true);
  };

  const handleView = async (employee: Employee) => {
    try {
      const fullEmployee = await getEmployee(employee.id!);
      toast.current?.show({
        severity: 'info',
        summary: 'Employee Details',
        detail: `Name: ${fullEmployee.username}, Email: ${fullEmployee.email}, Department: ${fullEmployee.department}, Salary: $${fullEmployee.salary}`,
        life: 5000
      });
    } catch (error) {
      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: 'Failed to fetch employee details',
        life: 3000
      });
    }
  };

  const handleDelete = (employee: Employee) => {
    confirmDialog({
      message: `Are you sure you want to delete ${employee.username}?`,
      header: 'Delete Confirmation',
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        try {
          await deleteEmployee(employee.id!);
          toast.current?.show({
            severity: 'success',
            summary: 'Success',
            detail: 'Employee deleted successfully',
            life: 3000
          });
        } catch (error) {
          toast.current?.show({
            severity: 'error',
            summary: 'Error',
            detail: 'Failed to delete employee',
            life: 3000
          });
        }
      }
    });
  };

  const validateForm = () => {
    const errors: {[key: string]: string} = {};

    if (!formData.username.trim()) {
      errors.username = 'Username is required';
    }

    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
    }

    if (!formData.department.trim()) {
      errors.department = 'Department is required';
    }

    if (parseFloat(formData.salary) <= 0) {
      errors.salary = 'Salary must be greater than 0';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setFormLoading(true);
    try {
      if (editingEmployee) {
        await updateEmployee(editingEmployee.id!, {
          ...formData,
          salary: parseFloat(formData.salary)
        });
        toast.current?.show({
          severity: 'success',
          summary: 'Success',
          detail: 'Employee updated successfully',
          life: 3000
        });
      } else {
        await createEmployee({
          ...formData,
          salary: parseFloat(formData.salary)
        });
        toast.current?.show({
          severity: 'success',
          summary: 'Success',
          detail: 'Employee created successfully',
          life: 3000
        });
      }
      setDialogVisible(false);
    } catch (error) {
      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: editingEmployee ? 'Failed to update employee' : 'Failed to create employee',
        life: 3000
      });
    } finally {
      setFormLoading(false);
    }
  };

  const actionBodyTemplate = (rowData: Employee) => {
    return (
      <div className="flex gap-2">
        <Button
          icon="pi pi-eye"
          className="p-button-rounded p-button-info p-button-text"
          onClick={() => handleView(rowData)}
          tooltip="View"
          tooltipOptions={{ position: 'top' }}
        />
        <Button
          icon="pi pi-pencil"
          className="p-button-rounded p-button-warning p-button-text"
          onClick={() => openEditDialog(rowData)}
          tooltip="Edit"
          tooltipOptions={{ position: 'top' }}
        />
        <Button
          icon="pi pi-trash"
          className="p-button-rounded p-button-danger p-button-text"
          onClick={() => handleDelete(rowData)}
          tooltip="Delete"
          tooltipOptions={{ position: 'top' }}
        />
      </div>
    );
  };

  const handleFilterChange = (field: string, value: string) => {
    debouncedFilterChange(field, value);
  };

  const salaryBodyTemplate = (rowData: Employee) => {
    return `$${rowData.salary.toLocaleString()}`;
  };

  const dialogFooter = (
    <div>
      <Button
        label="Cancel"
        icon="pi pi-times"
        className="p-button-text"
        onClick={() => setDialogVisible(false)}
      />
      <Button
        label={editingEmployee ? "Update" : "Save"}
        icon="pi pi-check"
        className="p-button-primary"
        onClick={handleSubmit}
        loading={formLoading}
      />
    </div>
  );

  return (
    <div className="app-container">
      <Toast ref={toast} />
      <ConfirmDialog />

      <header className="app-header">
        <h1 className="app-title">Employee Management System</h1>
        <p className="app-subtitle">Manage your organization's workforce efficiently</p>
      </header>

      <main className="main-content">
        <div className="card fade-in">
          <div className="card-header">
            <div className="flex justify-between items-center">
              <h2 className="card-title">Employee Directory</h2>
              <Button
                label="Add Employee"
                icon="pi pi-plus"
                className="btn btn-primary"
                onClick={openAddDialog}
              />
            </div>
          </div>

          <div className="card-content">
            <div className="filters-section mb-4">
              <div className="grid grid-cols-1 grid-cols-md-2 grid-cols-lg-5 gap-4">
                <div className="filter-group">
                  <label htmlFor="id-filter" className="block text-sm font-medium text-gray-700 mb-1">ID</label>
                  <InputText
                    id="id-filter"
                    value={lazyState.filters.id || ''}
                    onChange={(e) => handleFilterChange('id', e.target.value)}
                    placeholder="Search ID"
                    className="w-full"
                  />
                </div>
                <div className="filter-group">
                  <label htmlFor="username-filter" className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                  <InputText
                    id="username-filter"
                    value={lazyState.filters.username || ''}
                    onChange={(e) => handleFilterChange('username', e.target.value)}
                    placeholder="Search name"
                    className="w-full"
                  />
                </div>
                <div className="filter-group">
                  <label htmlFor="email-filter" className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <InputText
                    id="email-filter"
                    value={lazyState.filters.email || ''}
                    onChange={(e) => handleFilterChange('email', e.target.value)}
                    placeholder="Search email"
                    className="w-full"
                  />
                </div>
                <div className="filter-group">
                  <label htmlFor="department-filter" className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                  <InputText
                    id="department-filter"
                    value={lazyState.filters.department || ''}
                    onChange={(e) => handleFilterChange('department', e.target.value)}
                    placeholder="Search department"
                    className="w-full"
                  />
                </div>
                <div className="filter-group">
                  <label htmlFor="salary-filter" className="block text-sm font-medium text-gray-700 mb-1">Salary</label>
                  <InputText
                    id="salary-filter"
                    value={lazyState.filters.salary || ''}
                    onChange={(e) => handleFilterChange('salary', e.target.value)}
                    placeholder="Search salary"
                    className="w-full"
                  />
                </div>
              </div>
            </div>

            <DataTable
              value={employees}
              lazy
              dataKey="id"
              paginator
              first={lazyState.first}
              rows={lazyState.rows}
              totalRecords={totalRecords}
              onPage={onPage}
              onSort={onSort}
              sortField={lazyState.sortField}
              sortOrder={lazyState.sortOrder}
              loading={loading}
              className="p-datatable-sm"
              responsiveLayout="scroll"
              paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
              currentPageReportTemplate="Showing {first} to {last} of {totalRecords} employees"
              rowsPerPageOptions={[5, 10, 25, 50]}
            >
              <Column
                field="id"
                header="ID"
                sortable
                style={{ width: '80px' }}
              />
              <Column
                field="username"
                header="Name"
                sortable
              />
              <Column
                field="email"
                header="Email"
                sortable
              />
              <Column
                field="department"
                header="Department"
                sortable
              />
              <Column
                field="salary"
                header="Salary"
                body={salaryBodyTemplate}
                sortable
              />
              <Column
                header="Actions"
                body={actionBodyTemplate}
                style={{ width: '150px' }}
                align="center"
              />
            </DataTable>
          </div>
        </div>

        <Dialog
          header={editingEmployee ? "Edit Employee" : "Add New Employee"}
          visible={dialogVisible}
          style={{ width: '450px' }}
          modal
          className="p-fluid"
          footer={dialogFooter}
          onHide={() => setDialogVisible(false)}
        >
          <div className="form-group">
            <label htmlFor="username" className="form-label">Username *</label>
            <InputText
              id="username"
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              className={formErrors.username ? 'p-invalid' : ''}
              placeholder="Enter employee name"
            />
            {formErrors.username && <small className="p-error">{formErrors.username}</small>}
          </div>

          <div className="form-group">
            <label htmlFor="email" className="form-label">Email *</label>
            <InputText
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className={formErrors.email ? 'p-invalid' : ''}
              placeholder="Enter email address"
            />
            {formErrors.email && <small className="p-error">{formErrors.email}</small>}
          </div>

          <div className="form-group">
            <label htmlFor="department" className="form-label">Department *</label>
            <InputText
              id="department"
              value={formData.department}
              onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              className={formErrors.department ? 'p-invalid' : ''}
              placeholder="Enter department"
            />
            {formErrors.department && <small className="p-error">{formErrors.department}</small>}
          </div>

          <div className="form-group">
            <label htmlFor="salary" className="form-label">Salary *</label>
            <InputText
              id="salary"
              type="number"
              value={formData.salary}
              onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
              className={formErrors.salary ? 'p-invalid' : ''}
              placeholder="Enter salary"
            />
            {formErrors.salary && <small className="p-error">{formErrors.salary}</small>}
          </div>
        </Dialog>
      </main>
    </div>
  );
};

export default EmployeeManagement;
