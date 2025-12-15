package com.employee.demo.service;

import com.employee.demo.dto.EmployeeFilterRequest;
import com.employee.demo.entity.EmployeeEntity;
import com.employee.demo.repository.EmployeeRepository;
import com.employee.demo.specification.EmployeeSpecification;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.Optional;

@Service
public class EmployeeService {

    private final EmployeeRepository repo;

    public EmployeeService(EmployeeRepository repo) {
        this.repo = repo;
    }

    // 1. Paginated + Sorted + Filtered
    public Page<EmployeeEntity> getPaginatedData(EmployeeFilterRequest request,
                                                 String sortColumn, String sortOrder) {

        Sort sort = sortOrder.equalsIgnoreCase("desc") ?
                Sort.by(sortColumn).descending() :
                Sort.by(sortColumn).ascending();

        Pageable pageable = PageRequest.of(request.getPage(), request.getSize(), sort);

        Map<String, String> filters = request.getFilters();

        return repo.findAll(EmployeeSpecification.filterBy(filters), pageable);
    }

    // 2. Insert
    public EmployeeEntity addEmployee(EmployeeEntity employee) {
        return repo.save(employee);
    }

    // 3. Delete by ID
    public void deleteEmployee(Long id) {
        repo.deleteById(id);
    }

    // 4. Update full record
    public EmployeeEntity updateEmployee(Long id, EmployeeEntity newData) {
        return repo.findById(id).map(emp -> {
            emp.setUsername(newData.getUsername());
            emp.setEmail(newData.getEmail());
            emp.setDepartment(newData.getDepartment());
            emp.setSalary(newData.getSalary());
            return repo.save(emp);
        }).orElseThrow(() -> new RuntimeException("Employee Not Found"));
    }

    // 5. Patch update partial fields
    public EmployeeEntity patchUpdate(Long id, Map<String, Object> updates) {
        Optional<EmployeeEntity> optional = repo.findById(id);

        if (optional.isEmpty()) {
            throw new RuntimeException("Employee Not Found");
        }

        EmployeeEntity emp = optional.get();

        updates.forEach((key, value) -> {
            switch (key) {
                case "username" -> emp.setUsername((String) value);
                case "email" -> emp.setEmail((String) value);
                case "department" -> emp.setDepartment((String) value);
                case "salary" -> emp.setSalary(Double.valueOf(value.toString()));
            }
        });

        return repo.save(emp);
    }

    // 6. Get by id
    public EmployeeEntity getById(Long id) {
        return repo.findById(id).orElseThrow(() -> new RuntimeException("Employee Not Found"));
    }
}
