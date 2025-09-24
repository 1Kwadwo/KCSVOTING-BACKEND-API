import { Repository } from 'typeorm';
import { Event } from '../database/entities/event.entity';
import { Category } from '../database/entities/category.entity';
import { Candidate } from '../database/entities/candidate.entity';
export declare class EventsService {
    private readonly eventsRepo;
    private readonly categoriesRepo;
    private readonly candidatesRepo;
    constructor(eventsRepo: Repository<Event>, categoriesRepo: Repository<Category>, candidatesRepo: Repository<Candidate>);
    listActive(): Promise<Event[]>;
    getById(id: string): Promise<Event>;
    findAll(page?: number, limit?: number): Promise<{
        events: Event[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    create(data: Partial<Event>): Promise<Event>;
    update(id: string, data: Partial<Event>): Promise<Event>;
    remove(id: string): Promise<{
        message: string;
    }>;
    createCategory(eventId: string, data: Partial<Category>): Promise<Category>;
    getCategories(eventId: string): Promise<Category[]>;
    createCandidate(categoryId: string, data: Partial<Candidate>): Promise<Candidate>;
    getCandidates(categoryId: string): Promise<Candidate[]>;
}
