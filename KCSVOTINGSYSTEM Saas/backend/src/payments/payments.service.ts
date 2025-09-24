import { Injectable, NotFoundException, BadRequestException, Logger, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Transaction } from '../database/entities/transaction.entity';
import { Vote } from '../database/entities/vote.entity';
import { Candidate } from '../database/entities/candidate.entity';
import { Event } from '../database/entities/event.entity';
import { Category } from '../database/entities/category.entity';
import { notDeleted } from '../common/orm.utils';
import axios from 'axios';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';
import { VotingGateway } from '../websocket/websocket.gateway';

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);

  constructor(
    @InjectRepository(Transaction)
    private readonly txRepo: Repository<Transaction>,
    @InjectRepository(Vote)
    private readonly voteRepo: Repository<Vote>,
    @InjectRepository(Candidate)
    private readonly candidateRepo: Repository<Candidate>,
    @InjectRepository(Event)
    private readonly eventRepo: Repository<Event>,
    @InjectRepository(Category)
    private readonly categoryRepo: Repository<Category>,
    private readonly configService: ConfigService,
    @Inject(forwardRef(() => VotingGateway))
    private readonly votingGateway: VotingGateway
  ) {}

  // Paystack Configuration
  private getPaystackConfig() {
    return {
      secretKey: this.configService.get<string>('PAYSTACK_SECRET_KEY'),
      publicKey: this.configService.get<string>('PAYSTACK_PUBLIC_KEY'),
      baseUrl: 'https://api.paystack.co'
    };
  }

  // Paystack configuration check
  private isPaystackConfigured() {
    const config = this.getPaystackConfig();
    // For development, always return false to use mock verification
    // In production, this should check for real API keys
    return false;
  }

  // Initialize Payment (Paystack only)
  async initializePayment(data: {
    eventId: string;
    candidateId: string;
    voterId?: string;
    votesCount: number;
    email: string;
    amount: number;
    currency?: string;
  }) {
    try {
      const { eventId, candidateId, voterId, votesCount, email, amount, currency = 'GHS' } = data;

      // Validate event and candidate
      const candidate = await this.candidateRepo.findOne({ where: notDeleted({ id: candidateId }) });
      if (!candidate) throw new NotFoundException('Candidate not found');
      
      const category = await this.categoryRepo.findOne({ where: { id: candidate.categoryId } });
      if (!category) throw new NotFoundException('Category not found');
      
      const event = await this.eventRepo.findOne({ where: notDeleted({ id: eventId }) });
      if (!event) throw new NotFoundException('Event not found');

      // Calculate total amount
      const totalAmount = amount * 100; // Convert to cents
      const reference = `VOTE_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      // Create pending transaction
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

      // Initialize Paystack payment
      return this.initializePaystackPayment(transaction, email, totalAmount, currency);
    } catch (error) {
      console.error('Payment initialization error:', error);
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(`Failed to initialize Paystack payment: ${error.message}`);
    }
  }

  // Paystack Payment Initialization
  private async initializePaystackPayment(transaction: Transaction, email: string, amount: number, currency: string) {
    const config = this.getPaystackConfig();
    
    // Log configuration for debugging
    console.log('Paystack Config:', {
      hasSecretKey: !!config.secretKey,
      hasPublicKey: !!config.publicKey,
      secretKeyPrefix: config.secretKey?.substring(0, 10) + '...',
      publicKeyPrefix: config.publicKey?.substring(0, 10) + '...'
    });
    
    // Check if Paystack is properly configured
    if (!this.isPaystackConfigured()) {
      console.log('Paystack not configured, using test mode');
      return this.createTestPaymentResponse(transaction, 'paystack');
    }

    const payload = {
      email,
      amount: amount, // Paystack expects amount in kobo (smallest currency unit)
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
      const response = await axios.post(
        `${config.baseUrl}/transaction/initialize`,
        payload,
        { headers: { Authorization: `Bearer ${config.secretKey}` } }
      );

      return {
        success: true,
        provider: 'paystack',
        reference: transaction.reference,
        paymentUrl: response.data.data.authorization_url,
        transactionId: transaction.id
      };
    } catch (error) {
      console.error('Paystack API Error:', error.response?.data || error.message);
      throw new BadRequestException(`Failed to initialize Paystack payment: ${error.response?.data?.message || error.message}`);
    }
  }


  // Create Test Payment Response (for development without real API keys)
  private createTestPaymentResponse(transaction: Transaction, provider: string) {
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

  // Verify Payment (Paystack only)
  async verifyPayment(reference: string) {
    return this.verifyPaystack(reference);
  }

  async verifyPaystack(reference: string) {
    const config = this.getPaystackConfig();
    
    // Check if Paystack is properly configured
    if (!this.isPaystackConfigured()) {
      // In test mode, return a mock successful verification
      this.logger.log(`Test mode: Mocking successful payment verification for reference: ${reference}`);
      return {
        status: true,
        message: 'Verification successful',
        data: {
          id: 123456789,
          domain: 'test',
          status: 'success',
          reference: reference,
          amount: 50000, // 500 GHS in kobo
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
      const response = await axios.get(
        `${config.baseUrl}/transaction/verify/${reference}`,
        { headers: { Authorization: `Bearer ${config.secretKey}` } }
      );
      return response.data;
    } catch (error) {
      throw new BadRequestException('Failed to verify Paystack payment');
    }
  }


  // Complete Payment and Record Votes (Paystack only)
  async confirmTransactionAndRecordVotes(reference: string) {
    // Idempotency: if transaction already success, do nothing
    const existing = await this.txRepo.findOne({ where: { reference } });
    if (existing && existing.status === 'success') return existing;

    const verification = await this.verifyPayment(reference);
    if (verification?.status !== 'success') return existing || null;

    // Get transaction details
    const transaction = await this.txRepo.findOne({ where: { reference } });
    if (!transaction) throw new NotFoundException('Transaction not found');

    // Update transaction status
    await this.txRepo.update(
      { id: transaction.id },
      { 
        status: 'success', 
        rawProviderPayload: verification,
        payerId: transaction.payerId
      }
    );

    // Get candidateId from transaction metadata
    const candidateId = transaction.rawProviderPayload?.candidateId;
    if (!candidateId) {
      throw new BadRequestException('Candidate ID not found in transaction');
    }

    // Record vote as aggregate for idempotency (one row per tx)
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

  // Get Payment Status
  async getPaymentStatus(reference: string) {
    const transaction = await this.txRepo.findOne({ where: { reference } });
    if (!transaction) throw new NotFoundException('Transaction not found');

    return {
      reference: transaction.reference,
      status: transaction.status,
      amount: transaction.amountCents / 100,
      votesCount: transaction.votesCount,
      createdAt: transaction.createdAt,
      updatedAt: transaction.updatedAt
    };
  }

  // List User Transactions
  async getUserTransactions(userId: string, page: number = 1, limit: number = 10) {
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

  // Webhook Handler for Paystack
  async handleWebhook(payload: any, signature: string) {
    try {
      // Verify webhook signature
      const isValid = this.verifyWebhookSignature(payload, signature);
      if (!isValid) {
        this.logger.warn('Invalid webhook signature');
        throw new BadRequestException('Invalid webhook signature');
      }

      const { event, data } = payload;
      this.logger.log(`Webhook received: ${event} for reference: ${data?.reference}`);

      if (event === 'charge.success') {
        return await this.processSuccessfulPayment(data);
      }

      return { status: 'webhook_processed' };
    } catch (error) {
      this.logger.error('Webhook processing error:', error);
      throw new BadRequestException('Webhook processing failed');
    }
  }

  // Callback Handler for Frontend
  async handleCallback(reference: string, status: string) {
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
    } catch (error) {
      this.logger.error('Callback processing error:', error);
      throw new BadRequestException('Callback processing failed');
    }
  }

  // Verify and Record Votes (Main Method)
  async verifyAndRecordVotes(reference: string) {
    try {
      this.logger.log(`Verifying and recording votes for reference: ${reference}`);

      // Get transaction
      const transaction = await this.txRepo.findOne({ where: { reference } });
      if (!transaction) {
        throw new NotFoundException('Transaction not found');
      }

      // Verify payment with Paystack
      const verification = await this.verifyPaystack(reference);
      
      if (verification.data?.status !== 'success') {
        throw new BadRequestException('Payment verification failed');
      }

      // Update transaction status
      await this.txRepo.update(
        { id: transaction.id },
        { 
          status: 'success',
          rawProviderPayload: {
            ...transaction.rawProviderPayload,
            verification: verification.data
          }
        }
      );

      // Record votes
      const vote = this.voteRepo.create({
        eventId: transaction.eventId,
        candidateId: transaction.rawProviderPayload?.candidateId,
        voterId: transaction.payerId,
        votesCount: transaction.votesCount,
        transactionId: transaction.id,
        ipAddress: '127.0.0.1', // This should come from request in real implementation
        deviceInfo: 'Web Browser',
        status: 'confirmed'
      });

      await this.voteRepo.save(vote);

      // Broadcast vote update via WebSocket
      try {
        this.votingGateway.broadcastVoteUpdate(transaction.eventId, {
          voteId: vote.id,
          candidateId: transaction.rawProviderPayload?.candidateId,
          votesCount: transaction.votesCount,
          voterId: transaction.payerId,
          status: 'confirmed',
          paymentReference: reference,
        });

        // Also broadcast updated vote counts
        const voteCounts = await this.getVoteCountsForEvent(transaction.eventId);
        this.votingGateway.broadcastVoteCounts(transaction.eventId, voteCounts);
      } catch (error) {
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
    } catch (error) {
      this.logger.error('Vote recording error:', error);
      throw new BadRequestException(`Failed to record votes: ${error.message}`);
    }
  }

  // Process Successful Payment (Internal)
  private async processSuccessfulPayment(data: any) {
    try {
      const { reference } = data;
      this.logger.log(`Processing successful payment for reference: ${reference}`);

      // Update transaction status
      await this.txRepo.update(
        { reference },
        { 
          status: 'success',
          rawProviderPayload: {
            verification: data
          }
        }
      );

      // Get updated transaction
      const transaction = await this.txRepo.findOne({ where: { reference } });
      if (!transaction) {
        throw new NotFoundException('Transaction not found');
      }

      // Record votes automatically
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
    } catch (error) {
      this.logger.error('Payment processing error:', error);
      throw new BadRequestException('Payment processing failed');
    }
  }

  // Verify Webhook Signature
  private verifyWebhookSignature(payload: any, signature: string): boolean {
    try {
      const secret = this.configService.get<string>('PAYSTACK_SECRET_KEY');
      if (!secret) return false;

      const hash = crypto
        .createHmac('sha512', secret)
        .update(JSON.stringify(payload))
        .digest('hex');

      return hash === signature;
    } catch (error) {
      this.logger.error('Webhook signature verification error:', error);
      return false;
    }
  }

  // Get vote counts for an event (used for WebSocket broadcasting)
  private async getVoteCountsForEvent(eventId: string) {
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
}

