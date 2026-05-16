import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BotConfig } from './bot-config.entity';
import { BotConfigService } from './bot-config.service';
import { BotConfigController } from './bot-config.controller';

@Module({
  imports: [TypeOrmModule.forFeature([BotConfig])],
  providers: [BotConfigService],
  controllers: [BotConfigController],
  exports: [BotConfigService, TypeOrmModule],
})
export class BotConfigModule {}
