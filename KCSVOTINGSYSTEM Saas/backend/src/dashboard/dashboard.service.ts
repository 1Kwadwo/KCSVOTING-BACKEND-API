import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Event } from '../database/entities/event.entity';
import { Vote } from '../database/entities/vote.entity';
import { Transaction } from '../database/entities/transaction.entity';
import { Institution } from '../database/entities/institution.entity';
import { User } from '../database/entities/user.entity';
import { notDeleted, activeAndNotDeleted } from '../common/orm.utils';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Event)
    private readonly eventsRepo: Repository<Event>,
    @InjectRepository(Vote)
    private readonly votesRepo: Repository<Vote>,
    @InjectRepository(Transaction)
    private readonly transactionsRepo: Repository<Transaction>,
    @InjectRepository(Institution)
    private readonly institutionsRepo: Repository<Institution>,
    @InjectRepository(User)
    private readonly usersRepo: Repository<User>
  ) {}

  async getSystemStats() {
    const [
      totalEvents,
      activeEvents,
      totalVotes,
      totalTransactions,
      totalInstitutions,
      totalUsers
    ] = await Promise.all([
      this.eventsRepo.count({ where: notDeleted({}) }),
      this.eventsRepo.count({ where: activeAndNotDeleted({}) }),
      this.votesRepo.count({ where: { status: 'confirmed' } }),
      this.transactionsRepo.count({ where: { status: 'success' } }),
      this.institutionsRepo.count({ where: notDeleted({}) }),
      this.usersRepo.count({ where: notDeleted({}) })
    ]);

    return {
      totalEvents,
      activeEvents,
      totalVotes,
      totalTransactions,
      totalInstitutions,
      totalUsers
    };
  }

  async getInstitutionStats(institutionId: string) {
    const [
      events,
      votes,
      transactions,
      users
    ] = await Promise.all([
      this.eventsRepo.count({ where: notDeleted({ institutionId }) }),
      this.votesRepo
        .createQueryBuilder('vote')
        .leftJoin('vote.event', 'event')
        .where('event.institutionId = :institutionId', { institutionId })
        .andWhere('vote.status = :status', { status: 'confirmed' })
        .getCount(),
      this.transactionsRepo
        .createQueryBuilder('transaction')
        .leftJoin('transaction.event', 'event')
        .where('event.institutionId = :institutionId', { institutionId })
        .andWhere('transaction.status = :status', { status: 'success' })
        .getCount(),
      this.usersRepo.count({ where: notDeleted({ institutionId }) })
    ]);

    return {
      events,
      votes,
      transactions,
      users
    };
  }

  async getEventStats(eventId: string) {
    const [
      totalVotes,
      uniqueVoters,
      totalTransactions,
      revenue
    ] = await Promise.all([
      this.votesRepo
        .createQueryBuilder('vote')
        .select('SUM(vote.votesCount)', 'totalVotes')
        .where('vote.eventId = :eventId', { eventId })
        .andWhere('vote.status = :status', { status: 'confirmed' })
        .getRawOne(),
      this.votesRepo
        .createQueryBuilder('vote')
        .select('COUNT(DISTINCT vote.voterId)', 'uniqueVoters')
        .where('vote.eventId = :eventId', { eventId })
        .andWhere('vote.status = :status', { status: 'confirmed' })
        .getRawOne(),
      this.transactionsRepo.count({ 
        where: { eventId, status: 'success' } 
      }),
      this.transactionsRepo
        .createQueryBuilder('transaction')
        .select('SUM(transaction.amountCents)', 'revenue')
        .where('transaction.eventId = :eventId', { eventId })
        .andWhere('transaction.status = :status', { status: 'success' })
        .getRawOne()
    ]);

    return {
      totalVotes: parseInt(totalVotes.totalVotes) || 0,
      uniqueVoters: parseInt(uniqueVoters.uniqueVoters) || 0,
      totalTransactions,
      revenue: parseInt(revenue.revenue) || 0
    };
  }

  async getRecentActivity(limit: number = 10) {
    const [recentVotes, recentTransactions] = await Promise.all([
      this.votesRepo.find({
        where: { status: 'confirmed' },
        relations: ['event', 'candidate', 'voter'],
        order: { createdAt: 'DESC' },
        take: limit
      }),
      this.transactionsRepo.find({
        where: { status: 'success' },
        relations: ['event', 'payer'],
        order: { createdAt: 'DESC' },
        take: limit
      })
    ]);

    return {
      recentVotes,
      recentTransactions
    };
  }
}
