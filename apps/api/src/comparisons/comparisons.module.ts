import { Module } from '@nestjs/common';
import { ComparisonsController } from './comparisons.controller';
import { ComparisonsService } from './comparisons.service';
import { PlayersController } from './players.controller';

@Module({
  controllers: [ComparisonsController, PlayersController],
  providers: [ComparisonsService],
})
export class ComparisonsModule {}
