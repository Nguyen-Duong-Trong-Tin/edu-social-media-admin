export interface IRootState {}

export interface ISpecification {
  page: number;
  size: number;
}

export interface IResponseSpecification<T> {
  page: number;
  size: number;
  totalPages: number;
  totalItems: number;
  items: T;
}

export interface IResponse<T> {
  status: number;
  message: string;
  errors: string[];
  data: T;
}

export interface IBulkResult {
  succeeded: number;
  failed: { id: number; error: string }[];
}
