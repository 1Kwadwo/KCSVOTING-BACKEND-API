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
Object.defineProperty(exports, "__esModule", { value: true });
exports.Vote = void 0;
const typeorm_1 = require("typeorm");
const event_entity_1 = require("./event.entity");
const candidate_entity_1 = require("./candidate.entity");
const user_entity_1 = require("./user.entity");
const transaction_entity_1 = require("./transaction.entity");
let Vote = class Vote {
};
exports.Vote = Vote;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], Vote.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'event_id', type: 'uuid' }),
    __metadata("design:type", String)
], Vote.prototype, "eventId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => event_entity_1.Event, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'event_id' }),
    __metadata("design:type", event_entity_1.Event)
], Vote.prototype, "event", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'candidate_id', type: 'uuid' }),
    __metadata("design:type", String)
], Vote.prototype, "candidateId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => candidate_entity_1.Candidate, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'candidate_id' }),
    __metadata("design:type", candidate_entity_1.Candidate)
], Vote.prototype, "candidate", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'voter_id', type: 'uuid', nullable: true }),
    __metadata("design:type", String)
], Vote.prototype, "voterId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { onDelete: 'SET NULL' }),
    (0, typeorm_1.JoinColumn)({ name: 'voter_id' }),
    __metadata("design:type", user_entity_1.User)
], Vote.prototype, "voter", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'votes_count', type: 'integer', default: 1 }),
    __metadata("design:type", Number)
], Vote.prototype, "votesCount", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'transaction_id', type: 'uuid' }),
    __metadata("design:type", String)
], Vote.prototype, "transactionId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => transaction_entity_1.Transaction, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'transaction_id' }),
    __metadata("design:type", transaction_entity_1.Transaction)
], Vote.prototype, "transaction", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'ip_address', type: 'varchar', length: 45, nullable: true }),
    __metadata("design:type", String)
], Vote.prototype, "ipAddress", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'device_info', type: 'varchar', length: 255, nullable: true }),
    __metadata("design:type", String)
], Vote.prototype, "deviceInfo", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 20, default: 'confirmed' }),
    __metadata("design:type", String)
], Vote.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], Vote.prototype, "createdAt", void 0);
exports.Vote = Vote = __decorate([
    (0, typeorm_1.Entity)({ name: 'votes' }),
    (0, typeorm_1.Index)(['transactionId', 'candidateId'], { unique: true }),
    (0, typeorm_1.Index)(['eventId']),
    (0, typeorm_1.Index)(['candidateId']),
    (0, typeorm_1.Index)(['voterId'])
], Vote);
//# sourceMappingURL=vote.entity.js.map