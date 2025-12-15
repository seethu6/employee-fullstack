export type Employee = {
  id?: number;
  username: string;
  email: string;
  department: string;
  salary: number;
};

export type EmployeeFilters = {
  id: string;
  username: string;
  email: string;
  department: string;
  salary: string;
};

export type EmployeeSearchRequest = {
  page: number;
  size: number;
  filters: EmployeeFilters;
};

export type EmployeeSearchResponse = {
  content: Employee[];
  pageable: {
    pageNumber: number;
    pageSize: number;
    sort: {
      empty: boolean;
      sorted: boolean;
      unsorted: boolean;
    };
    offset: number;
    paged: boolean;
    unpaged: boolean;
  };
  last: boolean;
  totalElements: number;
  totalPages: number;
  first: boolean;
  size: number;
  number: number;
  sort: {
    empty: boolean;
    sorted: boolean;
    unsorted: boolean;
  };
  numberOfElements: number;
  empty: boolean;
};