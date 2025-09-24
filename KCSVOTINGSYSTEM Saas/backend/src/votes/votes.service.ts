import { Injectable, NotFoundException, BadRequestException, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Vote, VoteStatus } from '../database/entities/vote.entity';
import { Event } from '../database/entities/event.entity';
import { Candidate } from '../database/entities/candidate.entity';
import { Transaction } from '../database/entities/transaction.entity';
import { notDeleted, activeAndNotDeleted } from '../common/orm.utils';
import { VotingGateway } from '../websocket/websocket.gateway';

@Injectable()
export class VotesService {
  constructor(
    @InjectRepository(Vote)
    private readonly votesRepo: Repository<Vote>,
    @InjectRepository(Event)
    private readonly eventsRepo: Repository<Event>,
    @InjectRepository(Candidate)
    private readonly candidatesRepo: Repository<Candidate>,
    @InjectRepository(Transaction)
    private readonly transactionsRepo: Repository<Transaction>,
    @Inject(forwardRef(() => VotingGateway))
    private readonly votingGateway: VotingGateway
  ) {}

  async findAll(page: number = 1, limit: number = 10) {
    const pageNum = Number(page) || 1;
    const limitNum = Number(limit) || 10;
    
    const [votes, total] = await this.votesRepo.findAndCount({
      relations: ['event', 'candidate', 'voter', 'transaction'],
      skip: (pageNum - 1) * limitNum,
      take: limitNum,
      order: { createdAt: 'DESC' }
    });

    return {
      votes,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  }

  async findByEvent(eventId: string) {
    return this.votesRepo.find({
      where: { eventId },
      relations: ['candidate', 'voter', 'transaction'],
      order: { createdAt: 'DESC' }
    });
  }

  async findByCandidate(candidateId: string) {
    return this.votesRepo.find({
      where: { candidateId },
      relations: ['event', 'voter', 'transaction'],
      order: { createdAt: 'DESC' }
    });
  }

  async getVoteCounts(eventId: string) {
    const event = await this.eventsRepo.findOne({ 
      where: activeAndNotDeleted({ id: eventId }),
      relations: ['categories', 'categories.candidates']
    });

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    const voteCounts = await this.votesRepo
      .createQueryBuilder('vote')
      .select('candidate.id', 'candidateId')
      .addSelect('candidate.name', 'candidateName')
      .addSelect('category.name', 'categoryName')
      .addSelect('SUM(vote.votesCount)', 'totalVotes')
      .leftJoin('vote.candidate', 'candidate')
      .leftJoin('candidate.category', 'category')
      .where('vote.eventId = :eventId', { eventId })
      .andWhere('vote.status = :status', { status: 'confirmed' })
      .groupBy('candidate.id, candidate.name, category.name')
      .orderBy('totalVotes', 'DESC')
      .getRawMany();

    return voteCounts;
  }

  async getVoteStats(eventId: string) {
    const totalVotes = await this.votesRepo
      .createQueryBuilder('vote')
      .select('SUM(vote.votesCount)', 'totalVotes')
      .where('vote.eventId = :eventId', { eventId })
      .andWhere('vote.status = :status', { status: 'confirmed' })
      .getRawOne();

    const uniqueVoters = await this.votesRepo
      .createQueryBuilder('vote')
      .select('COUNT(DISTINCT vote.voterId)', 'uniqueVoters')
      .where('vote.eventId = :eventId', { eventId })
      .andWhere('vote.status = :status', { status: 'confirmed' })
      .getRawOne();

    return {
      totalVotes: parseInt(totalVotes.totalVotes) || 0,
      uniqueVoters: parseInt(uniqueVoters.uniqueVoters) || 0
    };
  }

  async create(data: Partial<Vote>) {
    // Validate event and candidate exist
    const event = await this.eventsRepo.findOne({ 
      where: activeAndNotDeleted({ id: data.eventId }) 
    });
    if (!event) {
      throw new NotFoundException('Event not found or inactive');
    }

    const candidate = await this.candidatesRepo.findOne({ 
      where: notDeleted({ id: data.candidateId }) 
    });
    if (!candidate) {
      throw new NotFoundException('Candidate not found');
    }

    // Check if event is still active
    const now = new Date();
    if (now < event.startsAt || now > event.endsAt) {
      throw new BadRequestException('Event is not currently active');
    }

    const vote = this.votesRepo.create(data);
    const savedVote = await this.votesRepo.save(vote);

    // Broadcast vote update via WebSocket
    try {
      this.votingGateway.broadcastVoteUpdate(data.eventId, {
        voteId: savedVote.id,
        candidateId: data.candidateId,
        candidateName: candidate.name,
        votesCount: data.votesCount,
        voterId: data.voterId,
        status: savedVote.status,
      });

      // Also broadcast updated vote counts
      const voteCounts = await this.getVoteCounts(data.eventId);
      this.votingGateway.broadcastVoteCounts(data.eventId, voteCounts);
    } catch (error) {
      console.error('WebSocket broadcast error:', error);
      // Don't fail the vote creation if WebSocket fails
    }

    return savedVote;
  }

  async updateStatus(id: string, status: VoteStatus) {
    const vote = await this.votesRepo.findOne({ 
      where: { id },
      relations: ['candidate', 'event']
    });
    
    if (!vote) {
      throw new NotFoundException('Vote not found');
    }

    await this.votesRepo.update({ id }, { status });
    const updatedVote = await this.votesRepo.findOne({ 
      where: { id },
      relations: ['candidate', 'event']
    });

    // Broadcast status update via WebSocket
    try {
      this.votingGateway.broadcastVoteUpdate(vote.eventId, {
        voteId: id,
        candidateId: vote.candidateId,
        candidateName: vote.candidate?.name,
        votesCount: vote.votesCount,
        voterId: vote.voterId,
        status: status,
        previousStatus: vote.status,
      });

      // Broadcast updated vote counts if status changed to confirmed
      if (status === 'confirmed' && vote.status !== 'confirmed') {
        const voteCounts = await this.getVoteCounts(vote.eventId);
        this.votingGateway.broadcastVoteCounts(vote.eventId, voteCounts);
      }
    } catch (error) {
      console.error('WebSocket broadcast error:', error);
    }

    return updatedVote;
  }
}
