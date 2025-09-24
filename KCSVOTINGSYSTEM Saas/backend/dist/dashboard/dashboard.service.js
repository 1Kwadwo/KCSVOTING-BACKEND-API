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
exports.DashboardService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const event_entity_1 = require("../database/entities/event.entity");
const vote_entity_1 = require("../database/entities/vote.entity");
const transaction_entity_1 = require("../database/entities/transaction.entity");
const institution_entity_1 = require("../database/entities/institution.entity");
const user_entity_1 = require("../database/entities/user.entity");
const orm_utils_1 = require("../common/orm.utils");
let DashboardService = class DashboardService {
    constructor(eventsRepo, votesRepo, transactionsRepo, institutionsRepo, usersRepo) {
        this.eventsRepo = eventsRepo;
        this.votesRepo = votesRepo;
        this.transactionsRepo = transactionsRepo;
        this.institutionsRepo = institutionsRepo;
        this.usersRepo = usersRepo;
    }
    async getSystemStats() {
        const [totalEvents, activeEvents, totalVotes, totalTransactions, totalInstitutions, totalUsers] = await Promise.all([
            this.eventsRepo.count({ where: (0, orm_utils_1.notDeleted)({}) }),
            this.eventsRepo.count({ where: (0, orm_utils_1.activeAndNotDeleted)({}) }),
            this.votesRepo.count({ where: { status: 'confirmed' } }),
            this.transactionsRepo.count({ where: { status: 'success' } }),
            this.institutionsRepo.count({ where: (0, orm_utils_1.notDeleted)({}) }),
            this.usersRepo.count({ where: (0, orm_utils_1.notDeleted)({}) })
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
    async getInstitutionStats(institutionId) {
        const [events, votes, transactions, users] = await Promise.all([
            this.eventsRepo.count({ where: (0, orm_utils_1.notDeleted)({ institutionId }) }),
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
            this.usersRepo.count({ where: (0, orm_utils_1.notDeleted)({ institutionId }) })
        ]);
        return {
            events,
            votes,
            transactions,
            users
        };
    }
    async getEventStats(eventId) {
        const [totalVotes, uniqueVoters, totalTransactions, revenue] = await Promise.all([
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
    async getRecentActivity(limit = 10) {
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
};
exports.DashboardService = DashboardService;
exports.DashboardService = DashboardService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(event_entity_1.Event)),
    __param(1, (0, typeorm_1.InjectRepository)(vote_entity_1.Vote)),
    __param(2, (0, typeorm_1.InjectRepository)(transaction_entity_1.Transaction)),
    __param(3, (0, typeorm_1.InjectRepository)(institution_entity_1.Institution)),
    __param(4, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], DashboardService);
//# sourceMappingURL=dashboard.service.js.map