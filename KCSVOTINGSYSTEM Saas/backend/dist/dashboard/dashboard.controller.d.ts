import { DashboardService } from './dashboard.service';
export declare class DashboardController {
    private readonly dashboardService;
    constructor(dashboardService: DashboardService);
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
        recentVotes: import("../database/entities/vote.entity").Vote[];
        recentTransactions: import("../database/entities/transaction.entity").Transaction[];
    }>;
}
