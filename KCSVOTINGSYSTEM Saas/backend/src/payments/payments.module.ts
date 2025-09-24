import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Transaction } from '../database/entities/transaction.entity';
import { Vote } from '../database/entities/vote.entity';
import { Candidate } from '../database/entities/candidate.entity';
import { Event } from '../database/entities/event.entity';
import { Category } from '../database/entities/category.entity';
import { PaymentsService } from './payments.service';
import { PaymentsController } from './payments.controller';
import { WebSocketModule } from '../websocket/websocket.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Transaction, Vote, Candidate, Event, Category]),
    forwardRef(() => WebSocketModule)
  ],
  providers: [PaymentsService],
  controllers: [PaymentsController],
  exports: [PaymentsService],
})
export class PaymentsModule {}
