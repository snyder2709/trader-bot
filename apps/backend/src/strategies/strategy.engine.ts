import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { BotConfig, StrategyType } from '../bot-config/bot-config.entity';
import { BotConfigService } from '../bot-config/bot-config.service';
import { ExchangeFactory } from '../providers/exchange.factory';
import { RiskService } from '../risk/risk.service';
import { AiSignalFilterService } from '../ai-filter/ai-signal-filter.service';
import { TelegramService } from '../telegram/telegram.service';
import { MtfRsiStrategy } from './safe/mtf-rsi.strategy';
import { DonchianStrategy } from './safe/donchian.strategy';
import { FuturesBreakoutStrategy } from './risky/futures-breakout.strategy';
import { IStrategy, Signal } from './strategy.interface';
import { OrderDirection, ProviderName, Timeframe } from '../providers/types';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import Decimal from 'decimal.js';

@Injectable()
export class StrategyEngine {
  private readonly logger = new Logger(StrategyEngine.name);

  constructor(
    private readonly botConfigService: BotConfigService,
    private readonly exchangeFactory: ExchangeFactory,
    private readonly riskService: RiskService,
    private readonly aiFilter: AiSignalFilterService,
    private readonly telegram: TelegramService,
    private readonly mtfRsi: MtfRsiStrategy,
    private readonly donchian: DonchianStrategy,
    private readonly futuresBreakout: FuturesBreakoutStrategy,
    @InjectRepository(BotConfig)
    private readonly botConfigRepo: Repository<BotConfig>,
  ) {}

  /** Получить стратегию по типу */
  private getStrategy(type: StrategyType): IStrategy {
    switch (type) {
      case StrategyType.MTF_RSI:
        return this.mtfRsi;
      case StrategyType.DONCHIAN:
        return this.donchian;
      case StrategyType.FUTURES_BREAKOUT:
        return this.futuresBreakout;
      default:
        throw new Error(`Unknown strategy type: ${type}`);
    }
  }

  // Safe боты: каждые 15 мин в рабочее время
  @Cron('0 */15 9-23 * * 1-5')
  async runSafeCycle(): Promise<void> {
    this.logger.debug('Running Safe cycle...');
    const bots = await this.botConfigService.getActiveBots();
    const safeBots = bots.filter(
      (b) => b.strategy === StrategyType.MTF_RSI || b.strategy === StrategyType.DONCHIAN,
    );

    for (const bot of safeBots) {
      await this.processBotTick(bot).catch((err: Error) =>
        this.logger.error(`Safe bot ${bot.id} error: ${err.message}`),
      );
    }
  }

  // Risky боты: каждые 15 мин 24/7 (крипта не спит)
  @Cron('0 */15 * * * *')
  async runRiskyCycle(): Promise<void> {
    this.logger.debug('Running Risky cycle...');
    const bots = await this.botConfigService.getActiveBots();
    const riskyBots = bots.filter((b) => b.strategy === StrategyType.FUTURES_BREAKOUT);

    for (const bot of riskyBots) {
      await this.processBotTick(bot).catch((err: Error) =>
        this.logger.error(`Risky bot ${bot.id} error: ${err.message}`),
      );
    }
  }

  /** Обработать одного бота: получить свечи, сигнал, фильтр, ордер */
  private async processBotTick(bot: BotConfig): Promise<void> {
    // 1. Получить провайдера
    const provider = this.exchangeFactory.getProvider(bot.provider as ProviderName);

    // 2. Получить свечи
    const timeframe = (bot.timeframeFast || '15m') as Timeframe;
    const candles = await provider.getCandles(bot.symbol, timeframe, 250);

    // 3. Запустить стратегию → Signal | null
    const strategy = this.getStrategy(bot.strategy);
    const signal = strategy.analyze(candles, bot);

    // 4. Если null → return
    if (!signal) return;

    // 5. Проверить глобальные лимиты
    await this.riskService.checkGlobalLimits();

    // 6. Проверить per-bot лимиты
    await this.riskService.checkBotLimits(bot);

    // 7. Проверить shadow gate
    const isShadow = !bot.isPaper && bot.shadowCompletedTrades < bot.shadowGateRequired;
    if (isShadow) {
      await this.riskService.incrementShadowCounter(bot.id, this.botConfigRepo);
      this.logger.log(`Shadow trade for bot ${bot.id}: ${bot.shadowCompletedTrades + 1}/${bot.shadowGateRequired}`);
      return;
    }

    // 8. AI Signal Filter
    const balance = await provider.getBalance();
    const quote = await provider.getQuote(bot.symbol);
    const openPositions = await provider.getOpenPositions();

    const filterResult = await this.aiFilter.shouldTrade({
      symbol: bot.symbol,
      direction: signal.direction,
      strategyType: bot.strategy,
      provider: bot.provider as ProviderName,
      price: quote.price,
      rsi: new Decimal(50),
      atr: new Decimal(1),
      trend: signal.direction === 'LONG' ? 'up' : 'down',
      openPositions: openPositions.length,
      dailyPnl: new Decimal(0),
    });

    if (filterResult.decision === 'SKIP') {
      this.logger.log(`AI SKIP bot ${bot.id}: ${filterResult.reason}`);
      return;
    }

    // 9. Выставить ордер
    const positionSize = this.riskService.calculatePositionSize(
      balance,
      new Decimal(bot.capitalPct),
    );

    const orderResult = await provider.placeOrder({
      symbol: bot.symbol,
      direction: signal.direction === 'LONG' ? OrderDirection.LONG : OrderDirection.SHORT,
      size: positionSize.dividedBy(quote.price),
      stopLoss: signal.stopLoss,
      takeProfit: signal.takeProfit,
      leverage: bot.leverage,
      marginType: bot.marginType,
      isPaper: bot.isPaper,
    });

    // 10. Логировать решение
    this.logger.log(
      `Order placed: ${bot.name} ${signal.direction} ${bot.symbol} @ ${quote.price.toFixed(2)}, ID: ${orderResult.orderId}`,
    );
  }
}
