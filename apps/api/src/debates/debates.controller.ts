import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { DebatesService } from './debates.service';

@Controller('debates')
export class DebatesController {
  constructor(private debates: DebatesService) {}

  @Get('trending')
  trending() {
    return this.debates.getTrending();
  }

  @Get('categories')
  categories() {
    return this.debates.getCategories();
  }

  @Get('history')
  history() {
    return this.debates.getHistory();
  }

  @Post()
  generate(
    @Body()
    body: {
      question?: string;
      context?: {
        scope?: string;
        preferredTone?: 'balanced' | 'simple' | 'advanced';
        includeAfricanPerspective?: boolean;
        userFavouriteTeams?: string[];
        userFavouritePlayers?: string[];
      };
    },
  ) {
    return this.debates.generate(body.question ?? '', body.context);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.debates.findOne(id);
  }

  @Post(':id/save')
  save(@Param('id') id: string) {
    return this.debates.save(id);
  }
}
