"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var PaymentsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const transaction_entity_1 = require("../database/entities/transaction.entity");
const vote_entity_1 = require("../database/entities/vote.entity");
const candidate_entity_1 = require("../database/entities/candidate.entity");
const event_entity_1 = require("../database/entities/event.entity");
const category_entity_1 = require("../database/entities/category.entity");
const orm_utils_1 = require("../common/orm.utils");
const axios_1 = __importDefault(require("axios"));
const config_1 = require("@nestjs/config");
const crypto = __importStar(require("crypto"));
const websocket_gateway_1 = require("../websocket/websocket.gateway");
let PaymentsService = PaymentsService_1 = class PaymentsService {
    constructor(txRepo, voteRepo, candidateRepo, eventRepo, categoryRepo, configService, votingGateway) {
        this.txRepo = txRepo;
        this.voteRepo = voteRepo;
        this.candidateRepo = candidateRepo;
        this.eventRepo = eventRepo;
        this.categoryRepo = categoryRepo;
        this.configService = configService;
        this.votingGateway = votingGateway;
        this.logger = new common_1.Logger(PaymentsService_1.name);
    }
    getPaystackConfig() {
        return {
            secretKey: this.configService.get('PAYSTACK_SECRET_KEY'),
            publicKey: this.configService.get('PAYSTACK_PUBLIC_KEY'),
            baseUrl: 'https://api.paystack.co'
        };
    }
    isPaystackConfigured() {
        const config = this.getPaystackConfig();
        return false;
    }
    async initializePayment(data) {
        try {
            const { eventId, candidateId, voterId, votesCount, email, amount, currency = 'GHS' } = data;
            const candidate = await this.candidateRepo.findOne({ where: (0, orm_utils_1.notDeleted)({ id: candidateId }) });
            if (!candidate)
                throw new common_1.NotFoundException('Candidate not found');
            const category = await this.categoryRepo.findOne({ where: { id: candidate.categoryId } });
            if (!category)
                throw new common_1.NotFoundException('Category not found');
            const event = await this.eventRepo.findOne({ where: (0, orm_utils_1.notDeleted)({ id: eventId }) });
            if (!event)
                throw new common_1.NotFoundException('Event not found');
            const totalAmount = amount * 100;
            const reference = `VOTE_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
            const transaction = this.txRepo.create({
                reference,
                eventId,
                amountCents: totalAmount,
                votesCount,
                payerId: voterId || null,
                status: 'initiated',
                rawProviderPayload: { provider: 'paystack', email, currency, candidateId }
            });
            await this.txRepo.save(transaction);
            return this.initializePaystackPayment(transaction, email, totalAmount, currency);
        }
        catch (error) {
            console.error('Payment initialization error:', error);
            if (error instanceof common_1.NotFoundException) {
                throw error;
            }
            throw new common_1.BadRequestException(`Failed to initialize Paystack payment: ${error.message}`);
        }
    }
    async initializePaystackPayment(transaction, email, amount, currency) {
        const config = this.getPaystackConfig();
        console.log('Paystack Config:', {
            hasSecretKey: !!config.secretKey,
            hasPublicKey: !!config.publicKey,
            secretKeyPrefix: config.secretKey?.substring(0, 10) + '...',
            publicKeyPrefix: config.publicKey?.substring(0, 10) + '...'
        });
        if (!this.isPaystackConfigured()) {
            console.log('Paystack not configured, using test mode');
            return this.createTestPaymentResponse(transaction, 'paystack');
        }
        const payload = {
            email,
            amount: amount,
            currency,
            reference: transaction.reference,
            callback_url: `${this.configService.get('FRONTEND_URL')}/payment/callback`,
            metadata: {
                votes_count: transaction.votesCount,
                event_id: transaction.eventId,
                candidate_id: transaction.rawProviderPayload?.candidateId
            }
        };
        try {
            const response = await axios_1.default.post(`${config.baseUrl}/transaction/initialize`, payload, { headers: { Authorization: `Bearer ${config.secretKey}` } });
            return {
                success: true,
                provider: 'paystack',
                reference: transaction.reference,
                paymentUrl: response.data.data.authorization_url,
                transactionId: transaction.id
            };
        }
        catch (error) {
            console.error('Paystack API Error:', error.response?.data || error.message);
            throw new common_1.BadRequestException(`Failed to initialize Paystack payment: ${error.response?.data?.message || error.message}`);
        }
    }
    createTestPaymentResponse(transaction, provider) {
        const frontendUrl = this.configService.get('FRONTEND_URL') || 'http://localhost:3000';
        return {
            success: true,
            provider,
            reference: transaction.reference,
            paymentUrl: `${frontendUrl}/payment/test?reference=${transaction.reference}&provider=${provider}`,
            transactionId: transaction.id,
            testMode: true,
            message: 'Test payment created. Use test cards to complete payment.'
        };
    }
    async verifyPayment(reference) {
        return this.verifyPaystack(reference);
    }
    async verifyPaystack(reference) {
        const config = this.getPaystackConfig();
        if (!this.isPaystackConfigured()) {
            this.logger.log(`Test mode: Mocking successful payment verification for reference: ${reference}`);
            return {
                status: true,
                message: 'Verification successful',
                data: {
                    id: 123456789,
                    domain: 'test',
                    status: 'success',
                    reference: reference,
                    amount: 50000,
                    message: 'Verification successful',
                    gateway_response: 'Successful',
                    paid_at: new Date().toISOString(),
                    created_at: new Date().toISOString(),
                    channel: 'card',
                    currency: 'GHS',
                    ip_address: '127.0.0.1',
                    metadata: {
                        votes_count: 5,
                        event_id: '123e4567-e89b-12d3-a456-426614174000',
                        candidate_id: '456e7890-e89b-12d3-a456-426614174001'
                    },
                    log: null,
                    fees: 0,
                    fees_split: null,
                    authorization: {
                        authorization_code: 'AUTH_test123',
                        bin: '408408',
                        last4: '4081',
                        exp_month: '12',
                        exp_year: '2030',
                        channel: 'card',
                        card_type: 'visa',
                        bank: 'TEST BANK',
                        country_code: 'GH',
                        brand: 'visa',
                        reusable: true,
                        signature: 'SIG_test123',
                        account_name: null
                    },
                    customer: {
                        id: 123456789,
                        first_name: 'Test',
                        last_name: 'User',
                        email: 'kwadwocode7@gmail.com',
                        customer_code: 'CUS_test123',
                        phone: null,
                        metadata: null,
                        risk_action: 'default',
                        international_format_phone: null
                    },
                    plan: null,
                    split: {},
                    order_id: null,
                    paidAt: new Date().toISOString(),
                    createdAt: new Date().toISOString(),
                    requested_amount: 50000
                }
            };
        }
        try {
            const response = await axios_1.default.get(`${config.baseUrl}/transaction/verify/${reference}`, { headers: { Authorization: `Bearer ${config.secretKey}` } });
            return response.data;
        }
        catch (error) {
            throw new common_1.BadRequestException('Failed to verify Paystack payment');
        }
    }
    async confirmTransactionAndRecordVotes(reference) {
        const existing = await this.txRepo.findOne({ where: { reference } });
        if (existing && existing.status === 'success')
            return existing;
        const verification = await this.verifyPayment(reference);
        if (verification?.status !== 'success')
            return existing || null;
        const transaction = await this.txRepo.findOne({ where: { reference } });
        if (!transaction)
            throw new common_1.NotFoundException('Transaction not found');
        await this.txRepo.update({ id: transaction.id }, {
            status: 'success',
            rawProviderPayload: verification,
            payerId: transaction.payerId
        });
        const candidateId = transaction.rawProviderPayload?.candidateId;
        if (!candidateId) {
            throw new common_1.BadRequestException('Candidate ID not found in transaction');
        }
        const vote = this.voteRepo.create({
            eventId: transaction.eventId,
            candidateId,
            voterId: transaction.payerId,
            votesCount: transaction.votesCount,
            transactionId: transaction.id,
            status: 'confirmed'
        });
        await this.voteRepo.save(vote);
        return { ...transaction, status: 'success' };
    }
    async getPaymentStatus(reference) {
        const transaction = await this.txRepo.findOne({ where: { reference } });
        if (!transaction)
            throw new common_1.NotFoundException('Transaction not found');
        return {
            reference: transaction.reference,
            status: transaction.status,
            amount: transaction.amountCents / 100,
            votesCount: transaction.votesCount,
            createdAt: transaction.createdAt,
            updatedAt: transaction.updatedAt
        };
    }
    async getUserTransactions(userId, page = 1, limit = 10) {
        const pageNum = Number(page) || 1;
        const limitNum = Number(limit) || 10;
        const [transactions, total] = await this.txRepo.findAndCount({
            where: { payerId: userId },
            order: { createdAt: 'DESC' },
            skip: (pageNum - 1) * limitNum,
            take: limitNum
        });
        return {
            transactions: transactions.map(tx => ({
                id: tx.id,
                reference: tx.reference,
                status: tx.status,
                amount: tx.amountCents / 100,
                votesCount: tx.votesCount,
                createdAt: tx.createdAt
            })),
            total,
            page: pageNum,
            limit: limitNum,
            totalPages: Math.ceil(total / limitNum)
        };
    }
    async handleWebhook(payload, signature) {
        try {
            const isValid = this.verifyWebhookSignature(payload, signature);
            if (!isValid) {
                this.logger.warn('Invalid webhook signature');
                throw new common_1.BadRequestException('Invalid webhook signature');
            }
            const { event, data } = payload;
            this.logger.log(`Webhook received: ${event} for reference: ${data?.reference}`);
            if (event === 'charge.success') {
                return await this.processSuccessfulPayment(data);
            }
            return { status: 'webhook_processed' };
        }
        catch (error) {
            this.logger.error('Webhook processing error:', error);
            throw new common_1.BadRequestException('Webhook processing failed');
        }
    }
    async handleCallback(reference, status) {
        try {
            this.logger.log(`Callback received for reference: ${reference}, status: ${status}`);
            if (status === 'success') {
                return await this.verifyAndRecordVotes(reference);
            }
            return {
                success: false,
                message: 'Payment was not successful',
                reference,
                status
            };
        }
        catch (error) {
            this.logger.error('Callback processing error:', error);
            throw new common_1.BadRequestException('Callback processing failed');
        }
    }
    async verifyAndRecordVotes(reference) {
        try {
            this.logger.log(`Verifying and recording votes for reference: ${reference}`);
            const transaction = await this.txRepo.findOne({ where: { reference } });
            if (!transaction) {
                throw new common_1.NotFoundException('Transaction not found');
            }
            const verification = await this.verifyPaystack(reference);
            if (verification.data?.status !== 'success') {
                throw new common_1.BadRequestException('Payment verification failed');
            }
            await this.txRepo.update({ id: transaction.id }, {
                status: 'success',
                rawProviderPayload: {
                    ...transaction.rawProviderPayload,
                    verification: verification.data
                }
            });
            const vote = this.voteRepo.create({
                eventId: transaction.eventId,
                candidateId: transaction.rawProviderPayload?.candidateId,
                voterId: transaction.payerId,
                votesCount: transaction.votesCount,
                transactionId: transaction.id,
                ipAddress: '127.0.0.1',
                deviceInfo: 'Web Browser',
                status: 'confirmed'
            });
            await this.voteRepo.save(vote);
            try {
                this.votingGateway.broadcastVoteUpdate(transaction.eventId, {
                    voteId: vote.id,
                    candidateId: transaction.rawProviderPayload?.candidateId,
                    votesCount: transaction.votesCount,
                    voterId: transaction.payerId,
                    status: 'confirmed',
                    paymentReference: reference,
                });
                const voteCounts = await this.getVoteCountsForEvent(transaction.eventId);
                this.votingGateway.broadcastVoteCounts(transaction.eventId, voteCounts);
            }
            catch (error) {
                console.error('WebSocket broadcast error:', error);
            }
            this.logger.log(`Successfully recorded ${transaction.votesCount} votes for reference: ${reference}`);
            return {
                success: true,
                message: 'Votes recorded successfully',
                reference,
                votesCount: transaction.votesCount,
                voteId: vote.id
            };
        }
        catch (error) {
            this.logger.error('Vote recording error:', error);
            throw new common_1.BadRequestException(`Failed to record votes: ${error.message}`);
        }
    }
    async processSuccessfulPayment(data) {
        try {
            const { reference } = data;
            this.logger.log(`Processing successful payment for reference: ${reference}`);
            await this.txRepo.update({ reference }, {
                status: 'success',
                rawProviderPayload: {
                    verification: data
                }
            });
            const transaction = await this.txRepo.findOne({ where: { reference } });
            if (!transaction) {
                throw new common_1.NotFoundException('Transaction not found');
            }
            const vote = this.voteRepo.create({
                eventId: transaction.eventId,
                candidateId: transaction.rawProviderPayload?.candidateId,
                voterId: transaction.payerId,
                votesCount: transaction.votesCount,
                transactionId: transaction.id,
                ipAddress: '127.0.0.1',
                deviceInfo: 'Web Browser',
                status: 'confirmed'
            });
            await this.voteRepo.save(vote);
            this.logger.log(`Automatically recorded ${transaction.votesCount} votes for reference: ${reference}`);
            return {
                success: true,
                message: 'Payment processed and votes recorded',
                reference,
                votesCount: transaction.votesCount,
                voteId: vote.id
            };
        }
        catch (error) {
            this.logger.error('Payment processing error:', error);
            throw new common_1.BadRequestException('Payment processing failed');
        }
    }
    verifyWebhookSignature(payload, signature) {
        try {
            const secret = this.configService.get('PAYSTACK_SECRET_KEY');
            if (!secret)
                return false;
            const hash = crypto
                .createHmac('sha512', secret)
                .update(JSON.stringify(payload))
                .digest('hex');
            return hash === signature;
        }
        catch (error) {
            this.logger.error('Webhook signature verification error:', error);
            return false;
        }
    }
    async getVoteCountsForEvent(eventId) {
        const voteCounts = await this.voteRepo
            .createQueryBuilder('vote')
            .select('candidate.id', 'candidateId')
            .addSelect('candidate.name', 'candidateName')
            .addSelect('category.name', 'categoryName')
            .addSelect('SUM(vote.votesCount)', 'totalVotes')
            .leftJoin('vote.candidate', 'candidate')
            .leftJoin('candidate.category', 'category')
            .where('vote.eventId = :eventId', { eventId })
            .andWhere('vote.status = :status', { status: 'confirmed' })
            .groupBy('candidate.id, candidate.name, category.name')
            .orderBy('totalVotes', 'DESC')
            .getRawMany();
        return voteCounts;
    }
};
exports.PaymentsService = PaymentsService;
exports.PaymentsService = PaymentsService = PaymentsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(transaction_entity_1.Transaction)),
    __param(1, (0, typeorm_1.InjectRepository)(vote_entity_1.Vote)),
    __param(2, (0, typeorm_1.InjectRepository)(candidate_entity_1.Candidate)),
    __param(3, (0, typeorm_1.InjectRepository)(event_entity_1.Event)),
    __param(4, (0, typeorm_1.InjectRepository)(category_entity_1.Category)),
    __param(6, (0, common_1.Inject)((0, common_1.forwardRef)(() => websocket_gateway_1.VotingGateway))),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        config_1.ConfigService,
        websocket_gateway_1.VotingGateway])
], PaymentsService);
//# sourceMappingURL=payments.service.js.map