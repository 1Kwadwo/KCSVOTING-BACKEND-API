import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Event } from '../database/entities/event.entity';
import { Vote } from '../database/entities/vote.entity';
import { Transaction } from '../database/entities/transaction.entity';
import { Institution } from '../database/entities/institution.entity';
import { User } from '../database/entities/user.entity';
import { DashboardService } from './dashboard.service';
import { DashboardController } from './dashboard.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Event, Vote, Transaction, Institution, User])
  ],
  providers: [DashboardService],
  controllers: [DashboardController],
  exports: [DashboardService],
})
export class DashboardModule {}
