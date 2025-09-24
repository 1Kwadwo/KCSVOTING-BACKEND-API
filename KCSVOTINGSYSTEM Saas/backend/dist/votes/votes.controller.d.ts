import { VotesService } from './votes.service';
import { Vote, VoteStatus } from '../database/entities/vote.entity';
export declare class VotesController {
    private readonly votesService;
    constructor(votesService: VotesService);
    findAll(page?: number, limit?: number): Promise<{
        votes: Vote[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    findByEvent(eventId: string): Promise<Vote[]>;
    findByCandidate(candidateId: string): Promise<Vote[]>;
    getVoteCounts(eventId: string): Promise<any[]>;
    getVoteStats(eventId: string): Promise<{
        totalVotes: number;
        uniqueVoters: number;
    }>;
    create(createVoteDto: Partial<Vote>): Promise<Vote>;
    updateStatus(id: string, status: VoteStatus): Promise<Vote>;
}
