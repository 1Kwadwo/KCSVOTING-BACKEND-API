import { Institution } from './institution.entity';
export type PayoutStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
export declare class Payout {
    id: string;
    institutionId: string;
    institution: Institution;
    reference: string;
    amountCents: number;
    status: PayoutStatus;
    createdAt: Date;
    updatedAt: Date;
}
