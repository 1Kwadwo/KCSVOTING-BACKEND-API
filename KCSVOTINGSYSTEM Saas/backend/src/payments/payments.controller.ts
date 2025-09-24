import { Controller, Get, Post, Body, Param, Query, Headers, HttpCode, HttpStatus } from '@nestjs/common';
import { PaymentsService } from './payments.service';

@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('initialize')
  async initializePayment(@Body() data: {
    eventId: string;
    candidateId: string;
    voterId?: string;
    votesCount: number;
    email: string;
    amount: number;
    currency?: string;
  }) {
    return this.paymentsService.initializePayment(data);
  }

  @Post('verify')
  async verifyPayment(@Body('reference') reference: string) {
    return this.paymentsService.verifyPayment(reference);
  }

  @Post('confirm')
  async confirmTransactionAndRecordVotes(@Body('reference') reference: string) {
    return this.paymentsService.confirmTransactionAndRecordVotes(reference);
  }

  @Get('status/:reference')
  async getPaymentStatus(@Param('reference') reference: string) {
    return this.paymentsService.getPaymentStatus(reference);
  }

  @Get('user/:userId')
  async getUserTransactions(
    @Param('userId') userId: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10
  ) {
    return this.paymentsService.getUserTransactions(userId, page, limit);
  }

  @Post('webhook')
  @HttpCode(HttpStatus.OK)
  async handleWebhook(
    @Body() payload: any,
    @Headers('x-paystack-signature') signature: string
  ) {
    return this.paymentsService.handleWebhook(payload, signature);
  }

  @Get('callback')
  async handleCallback(
    @Query('reference') reference: string,
    @Query('status') status: string
  ) {
    return this.paymentsService.handleCallback(reference, status);
  }

  @Post('verify-and-record')
  async verifyAndRecordVotes(@Body('reference') reference: string) {
    return this.paymentsService.verifyAndRecordVotes(reference);
  }
}
