package com.employee.demo.specification;

import com.employee.demo.entity.EmployeeEntity;
import org.springframework.data.jpa.domain.Specification;

import java.util.Map;

public class EmployeeSpecification {

    public static Specification<EmployeeEntity> filterBy(Map<String, String> filters) {
        return (root, query, cb) -> {
            var predicate = cb.conjunction();

            if (filters != null) {
                filters.forEach((field, value) -> {
                    if (value != null && !value.isEmpty()) {
                        predicate.getExpressions()
                                .add(cb.like(cb.lower(root.get(field)), "%" + value.toLowerCase() + "%"));
                    }
                });
            }

            return predicate;
        };
    }
}
