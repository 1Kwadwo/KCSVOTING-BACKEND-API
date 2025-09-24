"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.VotesService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const vote_entity_1 = require("../database/entities/vote.entity");
const event_entity_1 = require("../database/entities/event.entity");
const candidate_entity_1 = require("../database/entities/candidate.entity");
const transaction_entity_1 = require("../database/entities/transaction.entity");
const orm_utils_1 = require("../common/orm.utils");
const websocket_gateway_1 = require("../websocket/websocket.gateway");
let VotesService = class VotesService {
    constructor(votesRepo, eventsRepo, candidatesRepo, transactionsRepo, votingGateway) {
        this.votesRepo = votesRepo;
        this.eventsRepo = eventsRepo;
        this.candidatesRepo = candidatesRepo;
        this.transactionsRepo = transactionsRepo;
        this.votingGateway = votingGateway;
    }
    async findAll(page = 1, limit = 10) {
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
    async findByEvent(eventId) {
        return this.votesRepo.find({
            where: { eventId },
            relations: ['candidate', 'voter', 'transaction'],
            order: { createdAt: 'DESC' }
        });
    }
    async findByCandidate(candidateId) {
        return this.votesRepo.find({
            where: { candidateId },
            relations: ['event', 'voter', 'transaction'],
            order: { createdAt: 'DESC' }
        });
    }
    async getVoteCounts(eventId) {
        const event = await this.eventsRepo.findOne({
            where: (0, orm_utils_1.activeAndNotDeleted)({ id: eventId }),
            relations: ['categories', 'categories.candidates']
        });
        if (!event) {
            throw new common_1.NotFoundException('Event not found');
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
    async getVoteStats(eventId) {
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
    async create(data) {
        const event = await this.eventsRepo.findOne({
            where: (0, orm_utils_1.activeAndNotDeleted)({ id: data.eventId })
        });
        if (!event) {
            throw new common_1.NotFoundException('Event not found or inactive');
        }
        const candidate = await this.candidatesRepo.findOne({
            where: (0, orm_utils_1.notDeleted)({ id: data.candidateId })
        });
        if (!candidate) {
            throw new common_1.NotFoundException('Candidate not found');
        }
        const now = new Date();
        if (now < event.startsAt || now > event.endsAt) {
            throw new common_1.BadRequestException('Event is not currently active');
        }
        const vote = this.votesRepo.create(data);
        const savedVote = await this.votesRepo.save(vote);
        try {
            this.votingGateway.broadcastVoteUpdate(data.eventId, {
                voteId: savedVote.id,
                candidateId: data.candidateId,
                candidateName: candidate.name,
                votesCount: data.votesCount,
                voterId: data.voterId,
                status: savedVote.status,
            });
            const voteCounts = await this.getVoteCounts(data.eventId);
            this.votingGateway.broadcastVoteCounts(data.eventId, voteCounts);
        }
        catch (error) {
            console.error('WebSocket broadcast error:', error);
        }
        return savedVote;
    }
    async updateStatus(id, status) {
        const vote = await this.votesRepo.findOne({
            where: { id },
            relations: ['candidate', 'event']
        });
        if (!vote) {
            throw new common_1.NotFoundException('Vote not found');
        }
        await this.votesRepo.update({ id }, { status });
        const updatedVote = await this.votesRepo.findOne({
            where: { id },
            relations: ['candidate', 'event']
        });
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
            if (status === 'confirmed' && vote.status !== 'confirmed') {
                const voteCounts = await this.getVoteCounts(vote.eventId);
                this.votingGateway.broadcastVoteCounts(vote.eventId, voteCounts);
            }
        }
        catch (error) {
            console.error('WebSocket broadcast error:', error);
        }
        return updatedVote;
    }
};
exports.VotesService = VotesService;
exports.VotesService = VotesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(vote_entity_1.Vote)),
    __param(1, (0, typeorm_1.InjectRepository)(event_entity_1.Event)),
    __param(2, (0, typeorm_1.InjectRepository)(candidate_entity_1.Candidate)),
    __param(3, (0, typeorm_1.InjectRepository)(transaction_entity_1.Transaction)),
    __param(4, (0, common_1.Inject)((0, common_1.forwardRef)(() => websocket_gateway_1.VotingGateway))),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        websocket_gateway_1.VotingGateway])
], VotesService);
//# sourceMappingURL=votes.service.js.map