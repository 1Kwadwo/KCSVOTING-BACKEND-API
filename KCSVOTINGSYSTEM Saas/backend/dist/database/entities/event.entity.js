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
exports.Event = void 0;
const typeorm_1 = require("typeorm");
const institution_entity_1 = require("./institution.entity");
const category_entity_1 = require("./category.entity");
const vote_entity_1 = require("./vote.entity");
const transaction_entity_1 = require("./transaction.entity");
const audit_log_entity_1 = require("./audit-log.entity");
let Event = class Event {
};
exports.Event = Event;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], Event.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'institution_id', type: 'uuid' }),
    __metadata("design:type", String)
], Event.prototype, "institutionId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => institution_entity_1.Institution, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'institution_id' }),
    __metadata("design:type", institution_entity_1.Institution)
], Event.prototype, "institution", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 200 }),
    __metadata("design:type", String)
], Event.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 120 }),
    __metadata("design:type", String)
], Event.prototype, "slug", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'starts_at', type: 'timestamp with time zone' }),
    __metadata("design:type", Date)
], Event.prototype, "startsAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'ends_at', type: 'timestamp with time zone' }),
    __metadata("design:type", Date)
], Event.prototype, "endsAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'is_active', type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], Event.prototype, "isActive", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'price_per_vote_cents', type: 'integer', default: 100 }),
    __metadata("design:type", Number)
], Event.prototype, "pricePerVoteCents", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'max_votes_per_user', type: 'integer', nullable: true }),
    __metadata("design:type", Number)
], Event.prototype, "maxVotesPerUser", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 10, default: 'GHS' }),
    __metadata("design:type", String)
], Event.prototype, "currency", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'is_deleted', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Event.prototype, "isDeleted", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], Event.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", Date)
], Event.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => category_entity_1.Category, category => category.event),
    __metadata("design:type", Array)
], Event.prototype, "categories", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => vote_entity_1.Vote, vote => vote.event),
    __metadata("design:type", Array)
], Event.prototype, "votes", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => transaction_entity_1.Transaction, transaction => transaction.event),
    __metadata("design:type", Array)
], Event.prototype, "transactions", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => audit_log_entity_1.AuditLog, auditLog => auditLog.event),
    __metadata("design:type", Array)
], Event.prototype, "auditLogs", void 0);
exports.Event = Event = __decorate([
    (0, typeorm_1.Entity)({ name: 'events' }),
    (0, typeorm_1.Index)(['institutionId', 'slug'], { unique: true }),
    (0, typeorm_1.Index)(['isActive'])
], Event);
//# sourceMappingURL=event.entity.js.map