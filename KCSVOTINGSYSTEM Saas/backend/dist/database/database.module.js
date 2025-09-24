"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DatabaseModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const user_entity_1 = require("./entities/user.entity");
const institution_entity_1 = require("./entities/institution.entity");
const event_entity_1 = require("./entities/event.entity");
const category_entity_1 = require("./entities/category.entity");
const candidate_entity_1 = require("./entities/candidate.entity");
const vote_entity_1 = require("./entities/vote.entity");
const transaction_entity_1 = require("./entities/transaction.entity");
const payout_entity_1 = require("./entities/payout.entity");
const audit_log_entity_1 = require("./entities/audit-log.entity");
const otp_entity_1 = require("./entities/otp.entity");
let DatabaseModule = class DatabaseModule {
};
exports.DatabaseModule = DatabaseModule;
exports.DatabaseModule = DatabaseModule = __decorate([
    (0, common_1.Global)(),
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                user_entity_1.User,
                institution_entity_1.Institution,
                event_entity_1.Event,
                category_entity_1.Category,
                candidate_entity_1.Candidate,
                vote_entity_1.Vote,
                transaction_entity_1.Transaction,
                payout_entity_1.Payout,
                audit_log_entity_1.AuditLog,
                otp_entity_1.Otp
            ])
        ],
        providers: [
            {
                provide: 'DATABASE_CONFIG_SERVICE',
                useFactory: () => ({
                    getTypeOrmConfig: () => ({
                        type: 'postgres',
                        host: process.env.DB_HOST || 'localhost',
                        port: parseInt(process.env.DB_PORT || '5432'),
                        username: process.env.DB_USER || 'harrisonessuakwadwobraimah',
                        password: process.env.DB_PASSWORD || '',
                        database: process.env.DB_NAME || 'kcsvoting',
                        entities: [
                            user_entity_1.User,
                            institution_entity_1.Institution,
                            event_entity_1.Event,
                            category_entity_1.Category,
                            candidate_entity_1.Candidate,
                            vote_entity_1.Vote,
                            transaction_entity_1.Transaction,
                            payout_entity_1.Payout,
                            audit_log_entity_1.AuditLog,
                            otp_entity_1.Otp
                        ],
                        synchronize: false,
                        logging: ['error'],
                        ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false
                    })
                })
            }
        ],
        exports: ['DATABASE_CONFIG_SERVICE', typeorm_1.TypeOrmModule]
    })
], DatabaseModule);
//# sourceMappingURL=database.module.js.map