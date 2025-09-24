import { Repository } from 'typeorm';
import { Institution } from '../database/entities/institution.entity';
export declare class InstitutionsService {
    private readonly institutionsRepo;
    constructor(institutionsRepo: Repository<Institution>);
    findAll(page?: number, limit?: number): Promise<{
        institutions: Institution[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    findById(id: string): Promise<Institution>;
    findBySlug(slug: string): Promise<Institution>;
    create(data: Partial<Institution>): Promise<Institution>;
    update(id: string, data: Partial<Institution>): Promise<Institution>;
    remove(id: string): Promise<{
        message: string;
    }>;
}
