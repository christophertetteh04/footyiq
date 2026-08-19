import { Controller, Get, Post, Param } from "@nestjs/common";
import { MatchesService } from "./matches.service";

@Controller("matches")
export class MatchesController {
  constructor(private matches: MatchesService) {}

  @Get()
  findMany() {
    return this.matches.findMany();
  }

  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.matches.findOne(id);
  }

  @Get(":id/insight")
  getInsight(@Param("id") id: string) {
    return this.matches.getInsight(id);
  }

  @Post(":id/generate-insight")
  generateInsight(@Param("id") id: string) {
    return this.matches.generateInsight(id);
  }
}
