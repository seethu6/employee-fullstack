import { useEmployees } from "../context/EmployeeProvider";

export default function EmployeeTable() {
  const { employees } = useEmployees();

  if (employees.length === 0) {
    return (
      <div className="card fade-in">
        <div className="card-content">
          <div className="empty-state">
            <div className="empty-state-icon">👥</div>
            <h3 className="empty-state-title">No employees yet</h3>
            <p className="empty-state-description">
              Add your first employee using the form above to get started.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card fade-in">
      <div className="card-header">
        <h2 className="card-title">Employee Directory ({employees.length})</h2>
      </div>
      <div className="card-content">
        <div className="employee-table-container">
          <table className="employee-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Username</th>
                <th>Email Address</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((emp) => (
                <tr key={emp.id}>
                  <td>
                    <span className="text-secondary">#{emp.id}</span>
                  </td>
                  <td>
                    <strong>{emp.username}</strong>
                  </td>
                  <td>
                    <a href={`mailto:${emp.email}`} className="text-primary">
                      {emp.email}
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
