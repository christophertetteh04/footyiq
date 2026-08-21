import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { HomeService } from './home.service';

@UseGuards(JwtAuthGuard)
@Controller('home')
export class HomeController {
  constructor(private home: HomeService) {}

  @Get()
  getFeed(@Req() req: { user: { userId: string; email: string } }) {
    return this.home.getFeed(req.user.userId);
  }
}
