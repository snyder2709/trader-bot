import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import Anthropic from '@anthropic-ai/sdk';
import { ConfigService } from '@nestjs/config';
import { BotConfigService } from '../bot-config/bot-config.service';
import { TelegramService } from '../telegram/telegram.service';

interface PortfolioHealth {
  winRate: number;
  weeklyPnl: number;
  currentDrawdown: number;
  losingStreak: number;
  openPositions: number;
}

interface RiskAgentResult {
  action: 'OK' | 'PAUSE' | 'STOP';
  reason: string;
  severity: 'low' | 'medium' | 'high';
}

@Injectable()
export class AgnoRiskService {
  private readonly logger = new Logger(AgnoRiskService.name);
  private readonly client: Anthropic;

  constructor(
    private readonly configService: ConfigService,
    private readonly botConfigService: BotConfigService,
    private readonly telegram: TelegramService,
  ) {
    this.client = new Anthropic({
      apiKey: this.configService.get<string>('ANTHROPIC_API_KEY', ''),
    });
  }

  // Запускается каждые 15 минут
  @Cron('0 */15 * * * *')
  /** Проверить здоровье портфеля и остановить ботов при аномалии */
  async monitorPortfolioHealth(): Promise<void> {
    const health = await this.collectHealthMetrics();
    const result = await this.assessWithClaude(health);

    this.logger.log(`Portfolio health: ${result.action} - ${result.reason}`);

    if (result.action === 'PAUSE') {
      await this.botConfigService.pauseAllBots();
      await this.telegram.sendUrgentAlert(`🟡 Risk Agent PAUSE: ${result.reason}`);
    } else if (result.action === 'STOP') {
      await this.botConfigService.stopAllBots();
      await this.telegram.sendUrgentAlert(`🔴 Risk Agent STOP: ${result.reason}`);
    }
  }

  private async collectHealthMetrics(): Promise<PortfolioHealth> {
    // В реальной реализации — из БД за последние 7 дней
    return {
      winRate: 0.52,
      weeklyPnl: -0.02,
      currentDrawdown: 0.08,
      losingStreak: 2,
      openPositions: 3,
    };
  }

  private async assessWithClaude(health: PortfolioHealth): Promise<RiskAgentResult> {
    const prompt = `Ты risk-агент торгового бота. Оцени здоровье портфеля и ответь ТОЛЬКО JSON без markdown:
{ "action": "OK" | "PAUSE" | "STOP", "reason": "объяснение", "severity": "low" | "medium" | "high" }

PAUSE если: winRate < 40% или weeklyPnl < -5% или losingStreak >= 5
STOP если: drawdown > 20% или weeklyPnl < -10%

Метрики:
- Win Rate: ${(health.winRate * 100).toFixed(1)}%
- Weekly PnL: ${(health.weeklyPnl * 100).toFixed(2)}%
- Drawdown: ${(health.currentDrawdown * 100).toFixed(2)}%
- Losing streak: ${health.losingStreak}
- Open positions: ${health.openPositions}`;

    try {
      const response = await this.client.messages.create({
        model: this.configService.get<string>('AI_FILTER_MODEL', 'claude-haiku-4-5-20251001'),
        max_tokens: 256,
        messages: [{ role: 'user', content: prompt }],
      });

      const content = response.content[0];
      const text = content.type === 'text' ? content.text : '{}';
      return JSON.parse(text) as RiskAgentResult;
    } catch {
      return { action: 'OK', reason: 'AI assessment failed - defaulting to OK', severity: 'low' };
    }
  }
}
