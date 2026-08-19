import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import { PrismaModule } from "./prisma/prisma.module";
import { FootballDataModule } from "./football-data/football-data.module";
import { MatchIntelligenceModule } from "./match-intelligence/match-intelligence.module";
import { MatchesModule } from "./matches/matches.module";
import { ComparisonsModule } from "./comparisons/comparisons.module";
import { AuthModule } from "./auth/auth.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    FootballDataModule,
    MatchIntelligenceModule,
    MatchesModule,
    ComparisonsModule,
    AuthModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
