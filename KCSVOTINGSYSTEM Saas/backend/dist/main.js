"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const common_1 = require("@nestjs/common");
const app_module_1 = require("./app.module");
async function bootstrap() {
    console.log('🔄 Starting NestJS application...');
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    console.log('✅ NestJS application created successfully');
    app.enableCors({
        origin: true,
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'Origin', 'X-Requested-With'],
    });
    console.log('✅ CORS enabled');
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
    }));
    console.log('✅ Validation pipe configured');
    app.setGlobalPrefix('api');
    console.log('✅ Global prefix set to /api');
    const port = process.env.PORT || 3001;
    console.log(`🔄 Starting server on port ${port}...`);
    await app.listen(port);
    console.log(`🚀 Application is running on: http://localhost:${port}/api`);
}
bootstrap();
//# sourceMappingURL=main.js.map