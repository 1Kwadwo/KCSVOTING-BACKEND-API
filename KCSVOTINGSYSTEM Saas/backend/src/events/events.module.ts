import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Event } from '../database/entities/event.entity';
import { Category } from '../database/entities/category.entity';
import { Candidate } from '../database/entities/candidate.entity';
import { EventsService } from './events.service';
import { EventsController } from './events.controller';
import { QrCodeModule } from '../qr-code/qr-code.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Event, Category, Candidate]),
    QrCodeModule,
  ],
  providers: [EventsService],
  controllers: [EventsController],
  exports: [EventsService],
})
export class EventsModule {}
