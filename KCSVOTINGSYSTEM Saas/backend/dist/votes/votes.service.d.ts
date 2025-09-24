import { Repository } from 'typeorm';
import { Vote, VoteStatus } from '../database/entities/vote.entity';
import { Event } from '../database/entities/event.entity';
import { Candidate } from '../database/entities/candidate.entity';
import { Transaction } from '../database/entities/transaction.entity';
import { VotingGateway } from '../websocket/websocket.gateway';
export declare class VotesService {
    private readonly votesRepo;
    private readonly eventsRepo;
    private readonly candidatesRepo;
    private readonly transactionsRepo;
    private readonly votingGateway;
    constructor(votesRepo: Repository<Vote>, eventsRepo: Repository<Event>, candidatesRepo: Repository<Candidate>, transactionsRepo: Repository<Transaction>, votingGateway: VotingGateway);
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
    create(data: Partial<Vote>): Promise<Vote>;
    updateStatus(id: string, status: VoteStatus): Promise<Vote>;
}
