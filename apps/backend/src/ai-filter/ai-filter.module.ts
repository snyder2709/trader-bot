import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AiSignalFilterService } from './ai-signal-filter.service';
import { AiFilterLog } from './ai-filter-log.entity';

@Module({
  imports: [TypeOrmModule.forFeature([AiFilterLog])],
  providers: [AiSignalFilterService],
  exports: [AiSignalFilterService],
})
export class AiFilterModule {}
