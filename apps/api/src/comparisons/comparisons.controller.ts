import { Controller, Get, Query, BadRequestException } from "@nestjs/common";
import { ComparisonsService } from "./comparisons.service";

@Controller("comparisons")
export class ComparisonsController {
  constructor(private comparisons: ComparisonsService) {}

  @Get("player")
  compare(
    @Query("playerAId") playerAId: string,
    @Query("playerBId") playerBId: string,
    @Query("season") season: string,
  ) {
    if (!playerAId || !playerBId || !season) {
      throw new BadRequestException("playerAId, playerBId and season are all required");
    }
    return this.comparisons.compare(playerAId, playerBId, season);
  }
}
