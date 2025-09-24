import { FindOptionsWhere, LessThanOrEqual } from 'typeorm';

/**
 * Utility function to add is_deleted: false condition to TypeORM queries
 * This ensures we only query for non-deleted records
 */
export function notDeleted<T>(where: FindOptionsWhere<T>): FindOptionsWhere<T> {
  return {
    ...where,
    isDeleted: false
  };
}

/**
 * Utility function to add is_active: true condition to TypeORM queries
 * This ensures we only query for active records
 */
export function active<T>(where: FindOptionsWhere<T>): FindOptionsWhere<T> {
  return {
    ...where,
    isActive: true
  };
}

/**
 * Utility function to combine notDeleted and active conditions
 */
export function activeAndNotDeleted<T>(where: FindOptionsWhere<T>): FindOptionsWhere<T> {
  return {
    ...where,
    isDeleted: false,
    isActive: true
  };
}

/**
 * Utility function to create soft delete condition
 */
export function softDelete<T>(where: FindOptionsWhere<T>): FindOptionsWhere<T> {
  return {
    ...where,
    isDeleted: true
  };
}

/**
 * Utility function to create expired date condition
 */
export function expired<T>(dateField: keyof T): FindOptionsWhere<T> {
  return {
    [dateField]: LessThanOrEqual(new Date())
  } as FindOptionsWhere<T>;
}
