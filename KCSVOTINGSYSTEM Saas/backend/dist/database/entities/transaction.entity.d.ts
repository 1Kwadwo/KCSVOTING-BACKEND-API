import { Event } from './event.entity';
import { User } from './user.entity';
import { Vote } from './vote.entity';
export type TransactionStatus = 'initiated' | 'pending' | 'success' | 'failed' | 'cancelled';
export declare class Transaction {
    id: string;
    eventId: string;
    event: Event;
    reference: string;
    amountCents: number;
    payerId?: string | null;
    payer?: User | null;
    votesCount: number;
    status: TransactionStatus;
    rawProviderPayload?: Record<string, any> | null;
    createdAt: Date;
    updatedAt: Date;
    votes?: Vote[];
}
