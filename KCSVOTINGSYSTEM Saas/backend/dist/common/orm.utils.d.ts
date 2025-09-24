import { FindOptionsWhere } from 'typeorm';
export declare function notDeleted<T>(where: FindOptionsWhere<T>): FindOptionsWhere<T>;
export declare function active<T>(where: FindOptionsWhere<T>): FindOptionsWhere<T>;
export declare function activeAndNotDeleted<T>(where: FindOptionsWhere<T>): FindOptionsWhere<T>;
export declare function softDelete<T>(where: FindOptionsWhere<T>): FindOptionsWhere<T>;
export declare function expired<T>(dateField: keyof T): FindOptionsWhere<T>;
