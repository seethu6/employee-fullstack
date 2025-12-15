import { useState } from "react";
import { useEmployees } from "../context/EmployeeProvider";

export default function EmployeeForm() {
  const { createEmployee } = useEmployees();
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{username?: string; email?: string; department?: string; salary?: string}>({});

  const [form, setForm] = useState({
    username: "",
    email: "",
    department: "",
    salary: 0
  });

  const validateForm = () => {
    const newErrors: {username?: string; email?: string; department?: string; salary?: string} = {};

    if (!form.username.trim()) {
      newErrors.username = "Username is required";
    } else if (form.username.length < 2) {
      newErrors.username = "Username must be at least 2 characters";
    }

    if (!form.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(form.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!form.department.trim()) {
      newErrors.department = "Department is required";
    }

    if (form.salary <= 0) {
      newErrors.salary = "Salary must be greater than 0";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsLoading(true);
    try {
      await createEmployee(form);
      setForm({ username: "", email: "", department: "", salary: 0 });
      setErrors({});
    } catch (error) {
      console.error("Failed to create employee:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [field]: e.target.value });
    // Clear error when user starts typing
    if (errors[field as keyof typeof errors]) {
      setErrors({ ...errors, [field]: undefined });
    }
  };

  return (
    <div className="card fade-in">
      <div className="card-header">
        <h2 className="card-title">Add New Employee</h2>
      </div>
      <div className="card-content">
        <form onSubmit={handleSubmit} className="employee-form">
          <div className="form-group">
            <label htmlFor="username" className="form-label">
              Username *
            </label>
            <input
              id="username"
              type="text"
              placeholder="Enter employee username"
              value={form.username}
              onChange={handleInputChange("username")}
              className={`form-input ${errors.username ? 'error' : ''}`}
              disabled={isLoading}
            />
            {errors.username && (
              <span className="error-message">{errors.username}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="email" className="form-label">
              Email Address *
            </label>
            <input
              id="email"
              type="email"
              placeholder="Enter employee email"
              value={form.email}
              onChange={handleInputChange("email")}
              className={`form-input ${errors.email ? 'error' : ''}`}
              disabled={isLoading}
            />
            {errors.email && (
              <span className="error-message">{errors.email}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="department" className="form-label">
              Department *
            </label>
            <input
              id="department"
              type="text"
              placeholder="Enter employee department"
              value={form.department}
              onChange={handleInputChange("department")}
              className={`form-input ${errors.department ? 'error' : ''}`}
              disabled={isLoading}
            />
            {errors.department && (
              <span className="error-message">{errors.department}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="salary" className="form-label">
              Salary *
            </label>
            <input
              id="salary"
              type="number"
              placeholder="Enter employee salary"
              value={form.salary}
              onChange={(e) => setForm({ ...form, salary: parseFloat(e.target.value) || 0 })}
              className={`form-input ${errors.salary ? 'error' : ''}`}
              disabled={isLoading}
            />
            {errors.salary && (
              <span className="error-message">{errors.salary}</span>
            )}
          </div>

          <div className="form-actions">
            <button
              type="submit"
              className={`btn btn-primary ${isLoading ? 'btn-loading' : ''}`}
              disabled={isLoading}
            >
              {isLoading ? 'Adding...' : 'Add Employee'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
