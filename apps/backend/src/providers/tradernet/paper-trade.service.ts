import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import Decimal from 'decimal.js';
import { PaperPosition } from './paper-position.entity';
import { OrderParams, OrderResult, OrderStatus, Position } from '../types';

@Injectable()
export class PaperTradeService {
  constructor(
    @InjectRepository(PaperPosition)
    private readonly paperPositionRepo: Repository<PaperPosition>,
  ) {}

  /** Симулировать исполнение ордера по текущей рыночной цене */
  async simulateOrder(params: OrderParams, currentPrice: Decimal): Promise<OrderResult> {
    const position = this.paperPositionRepo.create({
      symbol: params.symbol,
      direction: params.direction,
      size: params.size.toString(),
      entryPrice: currentPrice.toString(),
      stopLoss: params.stopLoss.toString(),
      takeProfit: params.takeProfit.toString(),
      isOpen: true,
    });

    const saved = await this.paperPositionRepo.save(position);

    return {
      orderId: `paper-${saved.id}`,
      symbol: params.symbol,
      direction: params.direction,
      size: params.size,
      price: currentPrice,
      status: OrderStatus.FILLED,
      timestamp: Date.now(),
    };
  }

  /** Рассчитать виртуальный PnL по открытым позициям */
  async calculateVirtualPnl(symbol: string, currentPrice: Decimal): Promise<Decimal> {
    const positions = await this.paperPositionRepo.find({
      where: { symbol, isOpen: true },
    });

    let totalPnl = new Decimal(0);
    for (const pos of positions) {
      const entry = new Decimal(pos.entryPrice);
      const size = new Decimal(pos.size);
      const pnl = currentPrice.minus(entry).times(size);
      totalPnl = totalPnl.plus(pnl);
    }

    return totalPnl;
  }

  /** Закрыть виртуальную позицию по TP или SL */
  async closePosition(positionId: number, exitPrice: Decimal): Promise<Decimal> {
    const position = await this.paperPositionRepo.findOneOrFail({
      where: { id: positionId },
    });

    const entry = new Decimal(position.entryPrice);
    const size = new Decimal(position.size);
    const pnl = exitPrice.minus(entry).times(size);

    position.isOpen = false;
    position.exitPrice = exitPrice.toString();
    position.realizedPnl = pnl.toString();
    await this.paperPositionRepo.save(position);

    return pnl;
  }

  /** Получить все открытые виртуальные позиции */
  async getOpenPositions(): Promise<Position[]> {
    const positions = await this.paperPositionRepo.find({
      where: { isOpen: true },
    });

    return positions.map((p) => ({
      symbol: p.symbol,
      direction: p.direction,
      size: new Decimal(p.size),
      entryPrice: new Decimal(p.entryPrice),
      unrealizedPnl: new Decimal(0),
    }));
  }
}
