package com.employee.demo.dto;

import java.util.Map;

public class EmployeeFilterRequest {
    private int page;
    private int size;
    private Map<String, String> filters; 

    public int getPage() { return page; }
    public void setPage(int page) { this.page = page; }

    public int getSize() { return size; }
    public void setSize(int size) { this.size = size; }

    public Map<String, String> getFilters() { return filters; }
    public void setFilters(Map<String, String> filters) { this.filters = filters; }
}
