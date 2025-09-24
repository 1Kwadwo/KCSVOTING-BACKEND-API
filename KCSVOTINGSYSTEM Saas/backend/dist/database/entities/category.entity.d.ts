import { Event } from './event.entity';
import { Candidate } from './candidate.entity';
export declare class Category {
    id: string;
    eventId: string;
    event: Event;
    name: string;
    isDeleted: boolean;
    createdAt: Date;
    updatedAt: Date;
    candidates?: Candidate[];
}
