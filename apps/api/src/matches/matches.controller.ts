import { Controller, Get, Post, Param, Query } from '@nestjs/common';
import { MatchesService } from './matches.service';

@Controller('matches')
export class MatchesController {
  constructor(private matches: MatchesService) {}

  @Get()
  findMany(
    @Query('date') date?: string,
    @Query('tab') tab?: string,
    @Query('filter') filter?: string,
    @Query('search') search?: string,
  ) {
    return this.matches.findMany({ date, tab, filter, search });
  }

  @Get('live')
  findLive() {
    return this.matches.findMany({ tab: 'live', filter: 'all' });
  }

  @Get('favourites')
  findFavourites(
    @Query('date') date?: string,
    @Query('filter') filter?: string,
  ) {
    return this.matches.findMany({
      date,
      tab: 'favourites',
      filter: filter ?? 'favourites',
    });
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.matches.findOne(id);
  }

  @Get(':id/insight')
  getInsight(@Param('id') id: string) {
    return this.matches.getInsight(id);
  }

  @Post(':id/generate-insight')
  generateInsight(@Param('id') id: string) {
    return this.matches.generateInsight(id);
  }
}
