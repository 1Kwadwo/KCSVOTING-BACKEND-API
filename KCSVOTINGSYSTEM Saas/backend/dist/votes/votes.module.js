"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.VotesModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const vote_entity_1 = require("../database/entities/vote.entity");
const event_entity_1 = require("../database/entities/event.entity");
const candidate_entity_1 = require("../database/entities/candidate.entity");
const transaction_entity_1 = require("../database/entities/transaction.entity");
const votes_service_1 = require("./votes.service");
const votes_controller_1 = require("./votes.controller");
const payments_module_1 = require("../payments/payments.module");
const websocket_module_1 = require("../websocket/websocket.module");
let VotesModule = class VotesModule {
};
exports.VotesModule = VotesModule;
exports.VotesModule = VotesModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([vote_entity_1.Vote, event_entity_1.Event, candidate_entity_1.Candidate, transaction_entity_1.Transaction]),
            payments_module_1.PaymentsModule,
            (0, common_1.forwardRef)(() => websocket_module_1.WebSocketModule)
        ],
        providers: [votes_service_1.VotesService],
        controllers: [votes_controller_1.VotesController],
        exports: [votes_service_1.VotesService],
    })
], VotesModule);
//# sourceMappingURL=votes.module.js.map