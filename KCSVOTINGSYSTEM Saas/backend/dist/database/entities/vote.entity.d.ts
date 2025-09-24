import { Event } from './event.entity';
import { Candidate } from './candidate.entity';
import { User } from './user.entity';
import { Transaction } from './transaction.entity';
export type VoteStatus = 'confirmed' | 'pending' | 'cancelled';
export declare class Vote {
    id: string;
    eventId: string;
    event: Event;
    candidateId: string;
    candidate: Candidate;
    voterId?: string | null;
    voter?: User | null;
    votesCount: number;
    transactionId: string;
    transaction: Transaction;
    ipAddress?: string | null;
    deviceInfo?: string | null;
    status: VoteStatus;
    createdAt: Date;
}
