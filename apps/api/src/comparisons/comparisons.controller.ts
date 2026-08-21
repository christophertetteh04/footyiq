import {
  Controller,
  Get,
  Query,
  BadRequestException,
  Post,
  Body,
  Param,
} from '@nestjs/common';
import { ComparisonsService } from './comparisons.service';

@Controller('comparisons')
export class ComparisonsController {
  constructor(private comparisons: ComparisonsService) {}

  @Get('trending')
  trending() {
    return this.comparisons.getTrendingComparisons();
  }

  @Post('player')
  generatePlayerComparison(
    @Body()
    body: {
      playerAId?: string;
      playerBId?: string;
      context?: string;
      scope?: string;
    },
  ) {
    if (!body.playerAId || !body.playerBId) {
      throw new BadRequestException('playerAId and playerBId are required');
    }

    return this.comparisons.generatePlayerComparison({
      playerAId: body.playerAId,
      playerBId: body.playerBId,
      context: body.context ?? 'right-wing impact this season',
      scope: body.scope ?? 'current_season',
    });
  }

  @Get('player')
  compare(
    @Query('playerAId') playerAId: string,
    @Query('playerBId') playerBId: string,
    @Query('season') season: string,
  ) {
    if (!playerAId || !playerBId || !season) {
      throw new BadRequestException(
        'playerAId, playerBId and season are all required',
      );
    }
    return this.comparisons.compare(playerAId, playerBId, season);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.comparisons.getComparison(id);
  }

  @Post(':id/save')
  save(@Param('id') id: string) {
    return this.comparisons.saveComparison(id);
  }
}
