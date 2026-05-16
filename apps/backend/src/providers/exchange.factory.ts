import { Injectable, Inject } from '@nestjs/common';
import { IExchangeProvider } from './exchange.interface';
import { ProviderName } from './types';

export const TRADERNET_PROVIDER = 'TRADERNET_PROVIDER';
export const BINANCE_PROVIDER = 'BINANCE_PROVIDER';

@Injectable()
export class ExchangeFactory {
  private readonly providers: Map<ProviderName, IExchangeProvider>;

  constructor(
    @Inject(TRADERNET_PROVIDER) private readonly tradernetProvider: IExchangeProvider,
    @Inject(BINANCE_PROVIDER) private readonly binanceProvider: IExchangeProvider,
  ) {
    this.providers = new Map([
      [ProviderName.TRADERNET, this.tradernetProvider],
      [ProviderName.BINANCE, this.binanceProvider],
    ]);
  }

  /** Получить провайдера по имени биржи */
  getProvider(name: ProviderName): IExchangeProvider {
    const provider = this.providers.get(name);
    if (!provider) {
      throw new Error(`Provider ${name} not found`);
    }
    return provider;
  }
}
