"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const database_module_1 = require("./database/database.module");
const redis_module_1 = require("./redis/redis.module");
const auth_module_1 = require("./auth/auth.module");
const users_module_1 = require("./users/users.module");
const institutions_module_1 = require("./institutions/institutions.module");
const events_module_1 = require("./events/events.module");
const votes_module_1 = require("./votes/votes.module");
const payments_module_1 = require("./payments/payments.module");
const dashboard_module_1 = require("./dashboard/dashboard.module");
const audit_module_1 = require("./audit/audit.module");
const otp_module_1 = require("./otp/otp.module");
const qr_code_module_1 = require("./qr-code/qr-code.module");
const websocket_module_1 = require("./websocket/websocket.module");
const dev_module_1 = require("./dev/dev.module");
const app_controller_1 = require("./app.controller");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                envFilePath: ['.env', '../.env']
            }),
            typeorm_1.TypeOrmModule.forRootAsync({
                imports: [database_module_1.DatabaseModule],
                useFactory: (db) => db.getTypeOrmConfig(),
                inject: ["DATABASE_CONFIG_SERVICE"]
            }),
            database_module_1.DatabaseModule,
            redis_module_1.RedisModule,
            auth_module_1.AuthModule,
            users_module_1.UsersModule,
            institutions_module_1.InstitutionsModule,
            events_module_1.EventsModule,
            votes_module_1.VotesModule,
            payments_module_1.PaymentsModule,
            dashboard_module_1.DashboardModule,
            audit_module_1.AuditModule,
            otp_module_1.OtpModule,
            qr_code_module_1.QrCodeModule,
            websocket_module_1.WebSocketModule,
            ...(process.env.NODE_ENV === 'development' ? [dev_module_1.DevModule] : [])
        ],
        controllers: [app_controller_1.AppController]
    })
], AppModule);
//# sourceMappingURL=app.module.js.map