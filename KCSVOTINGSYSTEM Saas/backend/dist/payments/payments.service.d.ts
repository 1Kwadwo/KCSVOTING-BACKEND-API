import { Repository } from 'typeorm';
import { Transaction } from '../database/entities/transaction.entity';
import { Vote } from '../database/entities/vote.entity';
import { Candidate } from '../database/entities/candidate.entity';
import { Event } from '../database/entities/event.entity';
import { Category } from '../database/entities/category.entity';
import { ConfigService } from '@nestjs/config';
import { VotingGateway } from '../websocket/websocket.gateway';
export declare class PaymentsService {
    private readonly txRepo;
    private readonly voteRepo;
    private readonly candidateRepo;
    private readonly eventRepo;
    private readonly categoryRepo;
    private readonly configService;
    private readonly votingGateway;
    private readonly logger;
    constructor(txRepo: Repository<Transaction>, voteRepo: Repository<Vote>, candidateRepo: Repository<Candidate>, eventRepo: Repository<Event>, categoryRepo: Repository<Category>, configService: ConfigService, votingGateway: VotingGateway);
    private getPaystackConfig;
    private isPaystackConfigured;
    initializePayment(data: {
        eventId: string;
        candidateId: string;
        voterId?: string;
        votesCount: number;
        email: string;
        amount: number;
        currency?: string;
    }): Promise<{
        success: boolean;
        provider: string;
        reference: string;
        paymentUrl: string;
        transactionId: string;
        testMode: boolean;
        message: string;
    } | {
        success: boolean;
        provider: string;
        reference: string;
        paymentUrl: any;
        transactionId: string;
    }>;
    private initializePaystackPayment;
    private createTestPaymentResponse;
    verifyPayment(reference: string): Promise<any>;
    verifyPaystack(reference: string): Promise<any>;
    confirmTransactionAndRecordVotes(reference: string): Promise<{
        status: string;
        id: string;
        eventId: string;
        event: Event;
        reference: string;
        amountCents: number;
        payerId?: string | null;
        payer?: import("../database/entities/user.entity").User | null;
        votesCount: number;
        rawProviderPayload?: Record<string, any> | null;
        createdAt: Date;
        updatedAt: Date;
        votes?: Vote[];
    }>;
    getPaymentStatus(reference: string): Promise<{
        reference: string;
        status: import("../database/entities/transaction.entity").TransactionStatus;
        amount: number;
        votesCount: number;
        createdAt: Date;
        updatedAt: Date;
    }>;
    getUserTransactions(userId: string, page?: number, limit?: number): Promise<{
        transactions: {
            id: string;
            reference: string;
            status: import("../database/entities/transaction.entity").TransactionStatus;
            amount: number;
            votesCount: number;
            createdAt: Date;
        }[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    handleWebhook(payload: any, signature: string): Promise<{
        success: boolean;
        message: string;
        reference: any;
        votesCount: number;
        voteId: string;
    } | {
        status: string;
    }>;
    handleCallback(reference: string, status: string): Promise<{
        success: boolean;
        message: string;
        reference: string;
        votesCount: number;
        voteId: string;
    } | {
        success: boolean;
        message: string;
        reference: string;
        status: string;
    }>;
    verifyAndRecordVotes(reference: string): Promise<{
        success: boolean;
        message: string;
        reference: string;
        votesCount: number;
        voteId: string;
    }>;
    private processSuccessfulPayment;
    private verifyWebhookSignature;
    private getVoteCountsForEvent;
}
