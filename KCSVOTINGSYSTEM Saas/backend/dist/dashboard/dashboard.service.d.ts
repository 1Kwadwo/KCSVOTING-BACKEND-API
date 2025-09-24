import { Repository } from 'typeorm';
import { Event } from '../database/entities/event.entity';
import { Vote } from '../database/entities/vote.entity';
import { Transaction } from '../database/entities/transaction.entity';
import { Institution } from '../database/entities/institution.entity';
import { User } from '../database/entities/user.entity';
export declare class DashboardService {
    private readonly eventsRepo;
    private readonly votesRepo;
    private readonly transactionsRepo;
    private readonly institutionsRepo;
    private readonly usersRepo;
    constructor(eventsRepo: Repository<Event>, votesRepo: Repository<Vote>, transactionsRepo: Repository<Transaction>, institutionsRepo: Repository<Institution>, usersRepo: Repository<User>);
    getSystemStats(): Promise<{
        totalEvents: number;
        activeEvents: number;
        totalVotes: number;
        totalTransactions: number;
        totalInstitutions: number;
        totalUsers: number;
    }>;
    getInstitutionStats(institutionId: string): Promise<{
        events: number;
        votes: number;
        transactions: number;
        users: number;
    }>;
    getEventStats(eventId: string): Promise<{
        totalVotes: number;
        uniqueVoters: number;
        totalTransactions: number;
        revenue: number;
    }>;
    getRecentActivity(limit?: number): Promise<{
        recentVotes: Vote[];
        recentTransactions: Transaction[];
    }>;
}
