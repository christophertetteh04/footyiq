import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import {
  ApiFootballFixture,
  ApiFootballStatistic,
  ApiFootballEvent,
  FixtureDataAvailability,
} from './api-football.types';

const BASE_URL = 'https://v3.football.api-sports.io';

@Injectable()
export class ApiFootballService {
  private readonly logger = new Logger(ApiFootballService.name);
  private readonly apiKey: string;

  constructor(
    private http: HttpService,
    private config: ConfigService,
  ) {
    this.apiKey = this.config.get<string>('API_FOOTBALL_KEY', '');
    if (!this.apiKey) {
      this.logger.warn(
        'API_FOOTBALL_KEY is not set — calls to API-Football will fail until you add it to .env. ' +
          'See README for where to get a key and known coverage gaps for African leagues.',
      );
    }
  }

  private headers() {
    return { 'x-apisports-key': this.apiKey };
  }

  async getFixture(fixtureId: string): Promise<ApiFootballFixture | null> {
    const { data } = await firstValueFrom(
      this.http.get(`${BASE_URL}/fixtures`, {
        params: { id: fixtureId },
        headers: this.headers(),
      }),
    );
    return data.response?.[0] ?? null;
  }

  async getFixtureStatistics(
    fixtureId: string,
  ): Promise<ApiFootballStatistic[]> {
    const { data } = await firstValueFrom(
      this.http.get(`${BASE_URL}/fixtures/statistics`, {
        params: { fixture: fixtureId },
        headers: this.headers(),
      }),
    );
    return data.response ?? [];
  }

  async getFixtureEvents(fixtureId: string): Promise<ApiFootballEvent[]> {
    const { data } = await firstValueFrom(
      this.http.get(`${BASE_URL}/fixtures/events`, {
        params: { fixture: fixtureId },
        headers: this.headers(),
      }),
    );
    return data.response ?? [];
  }

  /**
   * Checks what actually came back for a fixture, rather than assuming
   * every league returns full data. API-Football's coverage is uneven —
   * top European leagues get full stats/events/lineups, but smaller
   * leagues (including most African leagues outside CAF's top
   * competitions) often return an empty array with a 200 status, not an
   * error. An empty array is easy to miss if you don't check for it
   * explicitly, and this is exactly the gap that matters most for the
   * African Watch feature specifically — verify this against your own
   * API key for GPL/AFCON fixtures before trusting it in production.
   */
  async checkDataAvailability(
    fixtureId: string,
  ): Promise<FixtureDataAvailability> {
    const [stats, events] = await Promise.all([
      this.getFixtureStatistics(fixtureId),
      this.getFixtureEvents(fixtureId),
    ]);
    return {
      hasStatistics: stats.length > 0,
      hasEvents: events.length > 0,
      hasLineups: false, // wire up /fixtures/lineups the same way when that endpoint is needed
      hasPlayerRatings: stats.some((s) =>
        s.statistics.some((st) => st.type === 'rating' && st.value != null),
      ),
    };
  }
}
