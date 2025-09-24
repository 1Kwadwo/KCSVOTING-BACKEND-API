import { InstitutionsService } from './institutions.service';
import { Institution } from '../database/entities/institution.entity';
export declare class InstitutionsController {
    private readonly institutionsService;
    constructor(institutionsService: InstitutionsService);
    findAll(page?: number, limit?: number): Promise<{
        institutions: Institution[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    findOne(id: string): Promise<Institution>;
    findBySlug(slug: string): Promise<Institution>;
    create(createInstitutionDto: Partial<Institution>): Promise<Institution>;
    update(id: string, updateInstitutionDto: Partial<Institution>): Promise<Institution>;
    remove(id: string): Promise<{
        message: string;
    }>;
}
