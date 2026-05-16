import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BacktestResult } from './backtest-result.entity';
import { RebacktestScheduler } from './rebacktest.scheduler';
import { BacktestController } from './backtest.controller';
import { BacktestService } from './backtest.service';
import { BotConfigModule } from '../bot-config/bot-config.module';
import { TelegramModule } from '../telegram/telegram.module';

@Module({
  imports: [TypeOrmModule.forFeature([BacktestResult]), BotConfigModule, TelegramModule],
  providers: [BacktestService, RebacktestScheduler],
  controllers: [BacktestController],
  exports: [BacktestService],
})
export class BacktestModule {}
