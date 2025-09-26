import { Module } from '@nestjs/common';
import { DevController } from './dev.controller';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [JwtModule.register({}), ConfigModule],
  controllers: [DevController],
})
export class DevModule {}
