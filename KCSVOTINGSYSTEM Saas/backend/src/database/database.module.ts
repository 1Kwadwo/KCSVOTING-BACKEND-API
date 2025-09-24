import { Global, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Institution } from './entities/institution.entity';
import { Event } from './entities/event.entity';
import { Category } from './entities/category.entity';
import { Candidate } from './entities/candidate.entity';
import { Vote } from './entities/vote.entity';
import { Transaction } from './entities/transaction.entity';
import { Payout } from './entities/payout.entity';
import { AuditLog } from './entities/audit-log.entity';
import { Otp } from './entities/otp.entity';

@Global()
@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      Institution,
      Event,
      Category,
      Candidate,
      Vote,
      Transaction,
      Payout,
      AuditLog,
      Otp
    ])
  ],
  providers: [
    {
      // Factory provider that returns a function for AppModule to use to configure TypeORM
      provide: 'DATABASE_CONFIG_SERVICE',
      useFactory: () => ({
        getTypeOrmConfig: () => ({
          type: 'postgres',
          host: process.env.DB_HOST || 'localhost',
          port: parseInt(process.env.DB_PORT || '5432'),
          username: process.env.DB_USER || 'harrisonessuakwadwobraimah',
          password: process.env.DB_PASSWORD || '',
          database: process.env.DB_NAME || 'kcsvoting',
          entities: [
            User,
            Institution,
            Event,
            Category,
            Candidate,
            Vote,
            Transaction,
            Payout,
            AuditLog,
            Otp
          ],
          synchronize: false,
          logging: ['error'],
          ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false
        })
      })
    }
  ],
  exports: ['DATABASE_CONFIG_SERVICE', TypeOrmModule]
})
export class DatabaseModule {}