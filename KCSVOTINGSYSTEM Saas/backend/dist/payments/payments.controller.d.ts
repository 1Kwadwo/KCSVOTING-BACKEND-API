import { PaymentsService } from './payments.service';
export declare class PaymentsController {
    private readonly paymentsService;
    constructor(paymentsService: PaymentsService);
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
    verifyPayment(reference: string): Promise<any>;
    confirmTransactionAndRecordVotes(reference: string): Promise<{
        status: string;
        id: string;
        eventId: string;
        event: import("../database/entities/event.entity").Event;
        reference: string;
        amountCents: number;
        payerId?: string | null;
        payer?: import("../database/entities/user.entity").User | null;
        votesCount: number;
        rawProviderPayload?: Record<string, any> | null;
        createdAt: Date;
        updatedAt: Date;
        votes?: import("../database/entities/vote.entity").Vote[];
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
}
