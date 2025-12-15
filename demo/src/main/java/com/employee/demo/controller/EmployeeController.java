package com.employee.demo.controller;

import com.employee.demo.dto.EmployeeFilterRequest;
import com.employee.demo.entity.EmployeeEntity;
import com.employee.demo.service.EmployeeService;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/employees")
@CrossOrigin("*")
public class EmployeeController {

    private final EmployeeService service;

    public EmployeeController(EmployeeService service) {
        this.service = service;
    }

    @PostMapping("/search")
    public Page<EmployeeEntity> searchEmployees(
            @RequestParam String sortColumn,
            @RequestParam String sortOrder,
            @RequestBody EmployeeFilterRequest request) {
        return service.getPaginatedData(request, sortColumn, sortOrder);
    }

    @PostMapping
    public EmployeeEntity createEmployee(@RequestBody EmployeeEntity e) {
        return service.addEmployee(e);
    }

    @DeleteMapping("/{id}")
    public String deleteEmployee(@PathVariable Long id) {
        service.deleteEmployee(id);
        return "Employee deleted: " + id;
    }

    @PutMapping("/{id}")
    public EmployeeEntity updateEmployee(@PathVariable Long id, @RequestBody EmployeeEntity e) {
        return service.updateEmployee(id, e);
    }

    @PatchMapping("/{id}")
    public EmployeeEntity patchEmployee(@PathVariable Long id, @RequestBody Map<String, Object> updates) {
        return service.patchUpdate(id, updates);
    }

    @GetMapping("/{id}")
    public EmployeeEntity getEmployee(@PathVariable Long id) {
        return service.getById(id);
    }
}
