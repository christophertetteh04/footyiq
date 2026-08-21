import { Controller, Get, Query } from '@nestjs/common';
import { ComparisonsService } from './comparisons.service';

@Controller('players')
export class PlayersController {
  constructor(private comparisons: ComparisonsService) {}

  @Get('search')
  search(@Query('q') query = '') {
    return this.comparisons.searchPlayers(query);
  }
}
