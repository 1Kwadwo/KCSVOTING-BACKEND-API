import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Vote } from '../database/entities/vote.entity';
import { Event } from '../database/entities/event.entity';
import { Candidate } from '../database/entities/candidate.entity';
import { Transaction } from '../database/entities/transaction.entity';
import { VotesService } from './votes.service';
import { VotesController } from './votes.controller';
import { PaymentsModule } from '../payments/payments.module';
import { WebSocketModule } from '../websocket/websocket.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Vote, Event, Candidate, Transaction]),
    PaymentsModule,
    forwardRef(() => WebSocketModule)
  ],
  providers: [VotesService],
  controllers: [VotesController],
  exports: [VotesService],
})
export class VotesModule {}
