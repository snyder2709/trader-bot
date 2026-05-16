import { Controller, Get, Param } from '@nestjs/common';
import { RegistryService } from './registry.service';

@Controller()
export class RegistryController {
  constructor(private readonly registryService: RegistryService) {}

  /** Получить все активные провайдеры со стратегиями */
  @Get('providers')
  getAllProviders() {
    return this.registryService.getAllProviders();
  }

  /** Получить стратегии конкретного провайдера */
  @Get('providers/:code/strategies')
  getStrategiesByProvider(@Param('code') code: string) {
    return this.registryService.getStrategiesByProvider(code);
  }

  /** Получить символы конкретного провайдера */
  @Get('providers/:code/symbols')
  getSymbolsByProvider(@Param('code') code: string) {
    return this.registryService.getSymbolsByProvider(code);
  }

  /** Получить все активные стратегии */
  @Get('strategies')
  getAllStrategies() {
    return this.registryService.getAllStrategies();
  }

  /** Получить дефолтные параметры стратегии */
  @Get('strategies/:code/params')
  getStrategyParams(@Param('code') code: string) {
    return this.registryService.getStrategyParams(code);
  }
}
