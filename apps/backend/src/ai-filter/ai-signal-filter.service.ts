import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import Anthropic from '@anthropic-ai/sdk';
import { TradeContext, buildSignalFilterPrompt } from './prompts/signal-filter.prompt';
import { AiFilterLog } from './ai-filter-log.entity';

export interface FilterResult {
  decision: 'TRADE' | 'SKIP';
  reason: string;
  confidence: number;
  riskFlags: string[];
}

const AI_TIMEOUT_MS = 5000;
const DEFAULT_MODEL = 'claude-haiku-4-5-20251001';

@Injectable()
export class AiSignalFilterService {
  private readonly logger = new Logger(AiSignalFilterService.name);
  private readonly client: Anthropic;
  private readonly isEnabled: boolean;
  private readonly model: string;

  constructor(
    private readonly configService: ConfigService,
    @InjectRepository(AiFilterLog)
    private readonly logRepo: Repository<AiFilterLog>,
  ) {
    this.client = new Anthropic({
      apiKey: this.configService.get<string>('ANTHROPIC_API_KEY', ''),
    });
    this.isEnabled = this.configService.get<string>('AI_FILTER_ENABLED', 'true') === 'true';
    this.model = this.configService.get<string>('AI_FILTER_MODEL', DEFAULT_MODEL);
  }

  /** Спросить Claude стоит ли открывать позицию */
  async shouldTrade(context: TradeContext): Promise<FilterResult> {
    if (!this.isEnabled) {
      return { decision: 'TRADE', reason: 'AI filter disabled', confidence: 1, riskFlags: [] };
    }

    const startTime = Date.now();

    try {
      const prompt = buildSignalFilterPrompt(context);

      const timeoutPromise = new Promise<FilterResult>((resolve) =>
        setTimeout(
          () => resolve({ decision: 'TRADE', reason: 'AI timeout - fail open', confidence: 0.5, riskFlags: ['TIMEOUT'] }),
          AI_TIMEOUT_MS,
        ),
      );

      const aiPromise = this.callClaude(prompt, startTime, context);

      return await Promise.race([aiPromise, timeoutPromise]);
    } catch (err) {
      this.logger.error(`AI filter error: ${(err as Error).message}`);
      return { decision: 'TRADE', reason: 'AI error - fail open', confidence: 0.5, riskFlags: ['ERROR'] };
    }
  }

  private async callClaude(prompt: string, startTime: number, context: TradeContext): Promise<FilterResult> {
    const response = await this.client.messages.create({
      model: this.model,
      max_tokens: 256,
      messages: [{ role: 'user', content: prompt }],
    });

    const latencyMs = Date.now() - startTime;
    const content = response.content[0];
    const text = content.type === 'text' ? content.text : '{}';

    let result: FilterResult;
    try {
      const parsed = JSON.parse(text) as { decision: 'TRADE' | 'SKIP'; reason: string; confidence: number; risk_flags: string[] };
      result = {
        decision: parsed.decision,
        reason: parsed.reason,
        confidence: parsed.confidence,
        riskFlags: parsed.risk_flags ?? [],
      };
    } catch {
      result = { decision: 'TRADE', reason: 'Parse error - fail open', confidence: 0.5, riskFlags: ['PARSE_ERROR'] };
    }

    await this.logRepo.save(
      this.logRepo.create({
        symbol: context.symbol,
        direction: context.direction,
        decision: result.decision,
        reason: result.reason,
        confidence: result.confidence.toString(),
        riskFlags: result.riskFlags,
        tokensUsed: response.usage.input_tokens + response.usage.output_tokens,
        latencyMs,
      }),
    );

    return result;
  }
}
