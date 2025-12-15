import EmployeeManagement from "./pages/EmployeeManagement";
import { EmployeeProvider } from "./context/EmployeeProvider";

function App() {
  return (
    <EmployeeProvider>
      <EmployeeManagement />
    </EmployeeProvider>
  );
}

export default App;
