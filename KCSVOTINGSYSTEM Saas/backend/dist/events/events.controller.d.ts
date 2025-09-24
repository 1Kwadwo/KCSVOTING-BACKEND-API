import { EventsService } from './events.service';
import { QrCodeService } from '../qr-code/qr-code.service';
import { Event } from '../database/entities/event.entity';
import { Category } from '../database/entities/category.entity';
import { Candidate } from '../database/entities/candidate.entity';
export declare class EventsController {
    private readonly eventsService;
    private readonly qrCodeService;
    constructor(eventsService: EventsService, qrCodeService: QrCodeService);
    findAll(page?: number, limit?: number): Promise<{
        events: Event[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    listActive(): Promise<Event[]>;
    findOne(id: string): Promise<Event>;
    create(createEventDto: Partial<Event>): Promise<Event>;
    update(id: string, updateEventDto: Partial<Event>): Promise<Event>;
    remove(id: string): Promise<{
        message: string;
    }>;
    createCategory(eventId: string, createCategoryDto: Partial<Category>): Promise<Category>;
    getCategories(eventId: string): Promise<Category[]>;
    createCandidate(categoryId: string, createCandidateDto: Partial<Candidate>): Promise<Candidate>;
    getCandidates(categoryId: string): Promise<Candidate[]>;
    getEventQRCode(id: string, format?: 'dataurl' | 'svg' | 'buffer', width?: number, margin?: number, color?: string, expirationHours?: number): Promise<{
        success: boolean;
        data: {
            qrCode: string;
            event: {
                id: string;
                name: string;
                slug: string;
                institutionSlug: string;
            };
            votingUrl: string;
        };
    }>;
    getCategoryQRCode(eventId: string, categoryId: string, format?: 'dataurl' | 'svg' | 'buffer', width?: number, margin?: number, color?: string, expirationHours?: number): Promise<{
        success: boolean;
        data: {
            qrCode: string;
            event: {
                id: string;
                name: string;
                slug: string;
                institutionSlug: string;
            };
            categoryId: string;
            votingUrl: string;
        };
    }>;
}
