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
exports.Institution = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("./user.entity");
const event_entity_1 = require("./event.entity");
const payout_entity_1 = require("./payout.entity");
const audit_log_entity_1 = require("./audit-log.entity");
let Institution = class Institution {
};
exports.Institution = Institution;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], Institution.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 200 }),
    __metadata("design:type", String)
], Institution.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, unique: true }),
    __metadata("design:type", String)
], Institution.prototype, "slug", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'webhook_secret', type: 'varchar', length: 255, nullable: true }),
    __metadata("design:type", String)
], Institution.prototype, "webhookSecret", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'is_deleted', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Institution.prototype, "isDeleted", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], Institution.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", Date)
], Institution.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => user_entity_1.User, user => user.institution),
    __metadata("design:type", Array)
], Institution.prototype, "users", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => event_entity_1.Event, event => event.institution),
    __metadata("design:type", Array)
], Institution.prototype, "events", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => payout_entity_1.Payout, payout => payout.institution),
    __metadata("design:type", Array)
], Institution.prototype, "payouts", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => audit_log_entity_1.AuditLog, auditLog => auditLog.institution),
    __metadata("design:type", Array)
], Institution.prototype, "auditLogs", void 0);
exports.Institution = Institution = __decorate([
    (0, typeorm_1.Entity)({ name: 'institutions' }),
    (0, typeorm_1.Index)(['slug'], { unique: true })
], Institution);
//# sourceMappingURL=institution.entity.js.map