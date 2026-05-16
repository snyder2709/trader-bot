import { Injectable, OnModuleInit, Inject } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ExchangeProvider } from './entities/exchange-provider.entity';
import { TradingStrategy } from './entities/trading-strategy.entity';
import { ProviderStrategy } from './entities/provider-strategy.entity';
import { TradingSymbol } from './entities/trading-symbol.entity';
import { IExchangeProvider } from '../providers/exchange.interface';
import { IStrategy } from '../strategies/strategy.interface';
import { TRADERNET_PROVIDER, BINANCE_PROVIDER } from '../providers/exchange.factory';
import { ProviderName } from '../providers/types';

const SYMBOL_SEED: Array<{ code: string; title: string; description: string; providerCode: string }> = [
  { code: 'AAPL.US',  title: 'Apple Inc.',              description: 'Акции Apple, NASDAQ',            providerCode: 'tradernet' },
  { code: 'MSFT.US',  title: 'Microsoft Corp.',          description: 'Акции Microsoft, NASDAQ',        providerCode: 'tradernet' },
  { code: 'TSLA.US',  title: 'Tesla Inc.',               description: 'Акции Tesla, NASDAQ',            providerCode: 'tradernet' },
  { code: 'HSBK.KZ',  title: 'Halyk Bank',               description: 'Акции Halyk Bank, KASE',         providerCode: 'tradernet' },
  { code: 'KKGB.KZ',  title: 'KazakhGold',               description: 'Акции KazakhGold, KASE',         providerCode: 'tradernet' },
  { code: 'KZTK.KZ',  title: 'Казахтелеком',             description: 'Акции Казахтелеком, KASE',       providerCode: 'tradernet' },
  { code: 'BTC/USDT:USDT', title: 'Bitcoin Perpetual',   description: 'BTC USDM бессрочный фьючерс',    providerCode: 'binance' },
  { code: 'ETH/USDT:USDT', title: 'Ethereum Perpetual',  description: 'ETH USDM бессрочный фьючерс',    providerCode: 'binance' },
  { code: 'SOL/USDT:USDT', title: 'Solana Perpetual',    description: 'SOL USDM бессрочный фьючерс',    providerCode: 'binance' },
];

@Injectable()
export class RegistryService implements OnModuleInit {
  constructor(
    @InjectRepository(ExchangeProvider)
    private readonly providerRepo: Repository<ExchangeProvider>,
    @InjectRepository(TradingStrategy)
    private readonly strategyRepo: Repository<TradingStrategy>,
    @InjectRepository(ProviderStrategy)
    private readonly providerStrategyRepo: Repository<ProviderStrategy>,
    @InjectRepository(TradingSymbol)
    private readonly symbolRepo: Repository<TradingSymbol>,
    @Inject(TRADERNET_PROVIDER) private readonly tradernet: IExchangeProvider,
    @Inject(BINANCE_PROVIDER) private readonly binance: IExchangeProvider,
    @Inject('STRATEGY_LIST') private readonly strategies: IStrategy[],
  ) {}

  /** Зарегистрировать провайдеры, стратегии и символы при старте */
  async onModuleInit() {
    const providers = [this.tradernet, this.binance];

    // Upsert провайдеров
    const providerEntities: ExchangeProvider[] = [];
    for (const p of providers) {
      const entity = await this.upsertProvider(p);
      providerEntities.push(entity);
    }

    // Upsert стратегий
    const strategyEntities: TradingStrategy[] = [];
    for (const s of this.strategies) {
      const entity = await this.upsertStrategy(s);
      strategyEntities.push(entity);
    }

    // Создать связи provider_strategies
    for (const strategy of this.strategies) {
      for (const providerEntity of providerEntities) {
        const matches =
          strategy.requiredProvider === 'any' ||
          strategy.requiredProvider === providerEntity.code;

        if (matches) {
          const strategyEntity = strategyEntities.find((s) => s.code === strategy.name);
          if (!strategyEntity) continue;

          const exists = await this.providerStrategyRepo.findOne({
            where: { provider: { id: providerEntity.id }, strategy: { id: strategyEntity.id } },
            relations: ['provider', 'strategy'],
          });

          if (!exists) {
            await this.providerStrategyRepo.save(
              this.providerStrategyRepo.create({ provider: providerEntity, strategy: strategyEntity }),
            );
          }
        }
      }
    }

    // Seed символов
    for (const sym of SYMBOL_SEED) {
      const providerEntity = providerEntities.find((p) => p.code === sym.providerCode);
      if (!providerEntity) continue;

      const exists = await this.symbolRepo.findOne({
        where: { code: sym.code, provider: { id: providerEntity.id } },
        relations: ['provider'],
      });

      if (!exists) {
        await this.symbolRepo.save(
          this.symbolRepo.create({ ...sym, provider: providerEntity }),
        );
      }
    }
  }

  private async upsertProvider(p: IExchangeProvider): Promise<ExchangeProvider> {
    const existing = await this.providerRepo.findOne({ where: { code: p.name } });
    if (existing) {
      existing.title = p.title;
      existing.description = p.description;
      return this.providerRepo.save(existing);
    }
    return this.providerRepo.save(
      this.providerRepo.create({ code: p.name, title: p.title, description: p.description }),
    );
  }

  private async upsertStrategy(s: IStrategy): Promise<TradingStrategy> {
    const existing = await this.strategyRepo.findOne({ where: { code: s.name } });
    if (existing) {
      existing.title = s.title;
      existing.description = s.description;
      existing.riskLevel = s.riskLevel;
      existing.defaultParams = s.defaultParams;
      return this.strategyRepo.save(existing);
    }
    return this.strategyRepo.save(
      this.strategyRepo.create({
        code: s.name, title: s.title, description: s.description,
        riskLevel: s.riskLevel, defaultParams: s.defaultParams,
      }),
    );
  }

  /** Получить все провайдеры со стратегиями */
  async getAllProviders(): Promise<ExchangeProvider[]> {
    return this.providerRepo.find({
      where: { isActive: true },
      relations: ['providerStrategies', 'providerStrategies.strategy'],
    });
  }

  /** Получить стратегии провайдера */
  async getStrategiesByProvider(code: string): Promise<TradingStrategy[]> {
    const provider = await this.providerRepo.findOne({
      where: { code },
      relations: ['providerStrategies', 'providerStrategies.strategy'],
    });
    return provider?.providerStrategies.map((ps) => ps.strategy) ?? [];
  }

  /** Получить символы провайдера */
  async getSymbolsByProvider(code: string): Promise<TradingSymbol[]> {
    return this.symbolRepo.find({
      where: { isActive: true, provider: { code } },
      relations: ['provider'],
    });
  }

  /** Получить все стратегии */
  async getAllStrategies(): Promise<TradingStrategy[]> {
    return this.strategyRepo.find({ where: { isActive: true } });
  }

  /** Получить параметры стратегии по коду */
  async getStrategyParams(code: string): Promise<Record<string, unknown>> {
    const strategy = await this.strategyRepo.findOne({ where: { code } });
    return strategy?.defaultParams ?? {};
  }
}
