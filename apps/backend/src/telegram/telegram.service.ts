import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Cron } from '@nestjs/schedule';
import Decimal from 'decimal.js';
import { Order } from '../providers/types';
import { BacktestResult } from '../backtest/backtest-result.entity';

@Injectable()
export class TelegramService {
  private readonly logger = new Logger(TelegramService.name);
  private readonly botToken: string;
  private readonly chatId: string;
  private readonly username: string;

  constructor(private readonly configService: ConfigService) {
    this.botToken = this.configService.get<string>('TELEGRAM_BOT_TOKEN', '');
    this.chatId = this.configService.get<string>('TELEGRAM_CHAT_ID', '');
    this.username = this.configService.get<string>('TELEGRAM_USERNAME', '');
  }

  /** Отправить сообщение в Telegram */
  private async send(text: string): Promise<void> {
    if (!this.botToken || !this.chatId) {
      this.logger.warn('Telegram not configured, skipping message');
      return;
    }

    try {
      const url = `https://api.telegram.org/bot${this.botToken}/sendMessage`;
      await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: this.chatId,
          text,
          parse_mode: 'HTML',
        }),
      });
    } catch (err) {
      this.logger.error(`Telegram send error: ${(err as Error).message}`);
    }
  }

  /** Отправить срочный алерт */
  async sendUrgentAlert(message: string): Promise<void> {
    const mention = this.username ? `@${this.username} ` : '';
    await this.send(`${mention}${message}`);
  }

  /** Отправить информационное сообщение */
  async sendInfo(message: string): Promise<void> {
    await this.send(message);
  }

  /** Отправить уведомление об открытии Safe ордера */
  async notifyOrderOpened(order: Order, positionSizeUsd: Decimal, balancePct: Decimal): Promise<void> {
    const dir = order.direction === 'LONG' ? '📈 ЛОНГ' : '📉 ШОРТ';
    const slPct = order.entryPrice.minus(order.stopLoss).dividedBy(order.entryPrice).times(100).abs().toFixed(1);
    const tpPct = order.takeProfit.minus(order.entryPrice).dividedBy(order.entryPrice).times(100).abs().toFixed(1);
    const text = `${dir} ${order.symbol}
Вход: $${order.entryPrice.toFixed(2)}
SL: $${order.stopLoss.toFixed(2)} (-${slPct}%)
TP: $${order.takeProfit.toFixed(2)} (+${tpPct}%)
Размер: $${positionSizeUsd.toFixed(0)} (${balancePct.times(100).toFixed(0)}% депо)
${order.isPaper ? '📋 PAPER' : '🔴 LIVE'}`;
    await this.send(text);
  }

  /** Отправить уведомление о закрытии ордера по TP */
  async notifyTakeProfit(order: Order, pnl: Decimal): Promise<void> {
    const pnlStr = pnl.greaterThan(0) ? `+$${pnl.toFixed(2)}` : `-$${pnl.abs().toFixed(2)}`;
    await this.send(`✅ TP ${order.symbol}\nПрибыль: ${pnlStr}\n${order.isPaper ? '📋 PAPER' : '🔴 LIVE'}`);
  }

  /** Отправить уведомление о закрытии ордера по SL */
  async notifyStopLoss(order: Order, pnl: Decimal): Promise<void> {
    const pnlStr = `-$${pnl.abs().toFixed(2)}`;
    await this.send(`🛑 SL ${order.symbol}\nУбыток: ${pnlStr}\n${order.isPaper ? '📋 PAPER' : '🔴 LIVE'}`);
  }

  /** Отправить уведомление об открытии фьючерсного ордера */
  async notifyFuturesOpened(order: Order, leverage: number, liquidationPrice: Decimal, positionSizeUsd: Decimal): Promise<void> {
    const dir = order.direction === 'LONG' ? '📈 ЛОНГ' : '📉 ШОРТ';
    const slPct = order.entryPrice.minus(order.stopLoss).dividedBy(order.entryPrice).times(100 * leverage).abs().toFixed(1);
    const tpPct = order.takeProfit.minus(order.entryPrice).dividedBy(order.entryPrice).times(100 * leverage).abs().toFixed(1);
    const text = `⚡ FUTURES ${dir} ${order.symbol}
Вход: $${order.entryPrice.toFixed(2)}
Плечо: x${leverage} ISOLATED
SL: $${order.stopLoss.toFixed(2)} (-${slPct}% с плечом)
TP: $${order.takeProfit.toFixed(2)} (+${tpPct}% с плечом)
Ликвидация: $${liquidationPrice.toFixed(2)}
Размер: $${positionSizeUsd.toFixed(0)}
${order.isPaper ? '📋 PAPER' : '🔴 LIVE'}`;
    await this.send(text);
  }

  /** Отправить критический алерт о ликвидации */
  async notifyLiquidation(order: Order, lossAmount: Decimal): Promise<void> {
    const mention = this.username ? `@${this.username} ` : '';
    await this.send(`${mention}💀 ЛИКВИДАЦИЯ ${order.symbol}
Потеряно: $${lossAmount.toFixed(2)}
Risky боты остановлены на 24ч`);
  }

  /** Отправить предупреждение о высоком funding rate */
  async notifyHighFundingRate(symbol: string, rate: number): Promise<void> {
    const ratePct = (rate * 100).toFixed(4);
    await this.send(`⚠️ Высокий funding rate ${symbol}: ${ratePct}%\nПревышает лимит 0.1%. Сигнал пропущен.`);
  }

  /** Отправить алерт об остановке по дневному лимиту */
  async notifyDailyLimitReached(portfolio: 'safe' | 'risky', pnl: Decimal): Promise<void> {
    const emoji = portfolio === 'risky' ? '🔴' : '🟡';
    const pnlPct = pnl.times(100).toFixed(2);
    await this.send(`${emoji} Дневной лимит убытка достигнут!\nПортфель: ${portfolio.toUpperCase()}\nPnL: ${pnlPct}%\nБоты остановлены до завтра.`);
  }

  /** Отправить алерт о пропуске сигнала AI фильтром */
  async notifyAiSkip(symbol: string, reason: string, confidence: number): Promise<void> {
    await this.send(`🤖 AI SKIP ${symbol}\nПричина: ${reason}\nУверенность: ${(confidence * 100).toFixed(0)}%`);
  }

  /** Отправить результат ребэктеста */
  async sendRebacktestResult(result: BacktestResult): Promise<void> {
    const status = result.passed ? '✅' : '❌';
    const pf = parseFloat(result.profitFactor).toFixed(2);
    const dd = (parseFloat(result.maxDrawdown) * 100).toFixed(1);
    const wr = (parseFloat(result.winRate) * 100).toFixed(1);
    await this.send(`${status} Ребэктест ${result.strategy} (${result.provider})
Profit Factor: ${pf}
Max Drawdown: ${dd}%
Trades: ${result.totalTrades}
Win Rate: ${wr}%
Статус: ${result.passed ? 'ПРОЙДЕН' : 'ПРОВАЛЕН'}`);
  }

  /** Отправить ежедневный отчёт */
  @Cron('0 20 * * *')
  async sendDailyReport(): Promise<void> {
    await this.send(`📊 Ежедневный отчёт (${new Date().toLocaleDateString('ru-RU')})
Данные загружаются из БД...
(Реализовать агрегацию сделок за день)`);
  }

  /** Отправить еженедельный отчёт */
  @Cron('0 18 * * 0')
  async sendWeeklyReport(): Promise<void> {
    await this.send(`📈 Еженедельный отчёт (неделя ${new Date().toLocaleDateString('ru-RU')})
Данные загружаются из БД...
AI Filter: статистика за неделю
(Реализовать агрегацию)`);
  }
}
