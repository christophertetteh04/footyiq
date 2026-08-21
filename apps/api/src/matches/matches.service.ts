import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MatchContextBuilder } from '../match-intelligence/match-context.builder';
import { ExplainerService } from '../match-intelligence/explainer.service';

type MatchTab = 'live' | 'today' | 'tomorrow' | 'finished' | 'favourites';
type MatchFilter =
  | 'all'
  | 'epl'
  | 'champions_league'
  | 'ghana'
  | 'afcon'
  | 'caf'
  | 'europe'
  | 'africa'
  | 'favourites';

type FindManyOptions = {
  date?: string;
  tab?: string;
  filter?: string;
  search?: string;
};

type IntelligenceMatch = {
  id: string;
  competition: string;
  isCompetitive: boolean;
  status: 'SCHEDULED' | 'LIVE' | 'FINISHED';
  kickoff: Date;
  homeScore: number | null;
  awayScore: number | null;
  homeTeam: {
    id: string;
    name: string;
    shortName: string | null;
    logoUrl: string | null;
    country?: string | null;
  };
  awayTeam: {
    id: string;
    name: string;
    shortName: string | null;
    logoUrl: string | null;
    country?: string | null;
  };
  stats?: Array<{
    teamId: string;
    xg: number | null;
    shotsTotal: number | null;
    possession: number | null;
  }>;
  events?: Array<{ minute: number; type: string; detail: string | null }>;
  insight?: {
    simpleSummary: string;
    whyItHappened: string[];
    keyMoment: string | null;
    bestPlayerReason: string | null;
    confidence: string;
  } | null;
};

const MATCH_TABS: MatchTab[] = [
  'live',
  'today',
  'tomorrow',
  'finished',
  'favourites',
];

const MATCH_FILTERS: MatchFilter[] = [
  'all',
  'epl',
  'champions_league',
  'ghana',
  'afcon',
  'caf',
  'europe',
  'africa',
  'favourites',
];

const FAVOURITE_TERMS = [
  'arsenal',
  'ghana',
  'black stars',
  'west ham',
  'kudus',
  'partey',
  'afcon',
];

const AFRICAN_WATCH_TERMS = [
  'ghana',
  'afcon',
  'caf',
  'africa',
  'west ham',
  'napoli',
  'galatasaray',
  'bournemouth',
  'psg',
  'morocco',
  'nigeria',
];

@Injectable()
export class MatchesService {
  constructor(
    private prisma: PrismaService,
    private contextBuilder: MatchContextBuilder,
    private explainer: ExplainerService,
  ) {}

  async findMany(options: FindManyOptions = {}) {
    const activeTab = this.toMatchTab(options.tab);
    const activeFilter = this.toMatchFilter(options.filter);
    const selectedDate = this.resolveDate(options.date, activeTab);
    const matches = (await this.prisma.match.findMany({
      include: {
        homeTeam: true,
        awayTeam: true,
        insight: true,
        stats: true,
        events: { orderBy: { minute: 'desc' }, take: 3 },
      },
      orderBy: { kickoff: activeTab === 'finished' ? 'desc' : 'asc' },
      take: 80,
    })) as IntelligenceMatch[];

    const filtered = matches
      .filter((match) => this.matchesTab(match, activeTab, selectedDate))
      .filter((match) => this.matchesFilter(match, activeFilter))
      .filter((match) => this.matchesSearch(match, options.search));

    return {
      lastUpdated: new Date().toISOString(),
      activeTab,
      activeFilter,
      groups: this.groupMatches(filtered, activeTab),
      fallbackContent: this.fallbackContent(),
    };
  }

  private toMatchTab(value?: string): MatchTab {
    return MATCH_TABS.includes(value as MatchTab)
      ? (value as MatchTab)
      : 'today';
  }

  private toMatchFilter(value?: string): MatchFilter {
    return MATCH_FILTERS.includes(value as MatchFilter)
      ? (value as MatchFilter)
      : 'all';
  }

  private resolveDate(value: string | undefined, tab: MatchTab) {
    const date = value ? new Date(`${value}T12:00:00`) : new Date();
    if (tab === 'tomorrow' && !value) date.setDate(date.getDate() + 1);
    return date;
  }

  private matchesTab(match: IntelligenceMatch, tab: MatchTab, date: Date) {
    if (tab === 'live') return match.status === 'LIVE';
    if (tab === 'finished') return match.status === 'FINISHED';
    if (tab === 'favourites') return this.isFavouriteRelevant(match);
    return this.isSameDay(match.kickoff, date);
  }

  private matchesFilter(match: IntelligenceMatch, filter: MatchFilter) {
    if (filter === 'all') return true;
    if (filter === 'favourites') return this.isFavouriteRelevant(match);
    if (filter === 'africa') return this.isAfricanWatchRelevant(match);

    const text = this.matchText(match);
    const filterTerms: Record<
      Exclude<MatchFilter, 'all' | 'favourites' | 'africa'>,
      string[]
    > = {
      epl: ['premier league', 'epl', 'arsenal', 'chelsea', 'west ham'],
      champions_league: ['champions league'],
      ghana: [
        'ghana',
        'black stars',
        'ghana premier league',
        'kotoko',
        'hearts',
      ],
      afcon: ['afcon', 'africa cup'],
      caf: ['caf', 'confederation of african football'],
      europe: [
        'premier league',
        'champions league',
        'europa',
        'laliga',
        'serie a',
      ],
    };

    return filterTerms[filter].some((term) => text.includes(term));
  }

  private matchesSearch(match: IntelligenceMatch, query?: string) {
    const normalized = query?.trim().toLowerCase();
    if (!normalized) return true;

    const playerClubMap: Record<string, string[]> = {
      kudus: ['west ham', 'ghana'],
      partey: ['arsenal', 'ghana'],
      saka: ['arsenal', 'england'],
      osimhen: ['napoli', 'galatasaray', 'nigeria'],
      salah: ['liverpool', 'egypt'],
      hakimi: ['psg', 'morocco'],
      sememyo: ['bournemouth', 'ghana'],
      semenyo: ['bournemouth', 'ghana'],
    };
    const expandedTerms = [normalized, ...(playerClubMap[normalized] ?? [])];
    const text = this.matchText(match);
    return expandedTerms.some((term) => text.includes(term));
  }

  private groupMatches(matches: IntelligenceMatch[], activeTab: MatchTab) {
    const ranked = [...matches].sort(
      (a, b) => this.scoreMatch(b) - this.scoreMatch(a),
    );
    const groupDefs = [
      {
        title: 'Your Matches',
        description:
          'Matches connected to your teams, players and competitions',
        predicate: (match: IntelligenceMatch) =>
          this.isFavouriteRelevant(match),
      },
      {
        title: 'Live Now',
        description: 'Current match stories and momentum shifts',
        predicate: (match: IntelligenceMatch) => match.status === 'LIVE',
      },
      {
        title: 'African Watch',
        description: 'Matches involving African players, teams or competitions',
        predicate: (match: IntelligenceMatch) =>
          this.isAfricanWatchRelevant(match),
      },
      {
        title:
          activeTab === 'finished'
            ? 'Finished With AI Breakdown'
            : 'Top Matches Today',
        description: 'The highest-context fixtures in this view',
        predicate: (match: IntelligenceMatch) =>
          activeTab === 'finished'
            ? match.status === 'FINISHED'
            : match.status !== 'FINISHED',
      },
      {
        title: 'Major European Matches',
        description: 'High-interest fixtures from major European competitions',
        predicate: (match: IntelligenceMatch) =>
          this.matchesFilter(match, 'europe'),
      },
      {
        title: 'Upcoming This Week',
        description: 'Pre-match facts and tactical questions to watch',
        predicate: (match: IntelligenceMatch) => match.status === 'SCHEDULED',
      },
    ];

    const used = new Set<string>();
    const groups = groupDefs
      .map((group) => {
        const items = ranked
          .filter((match) => !used.has(match.id) && group.predicate(match))
          .slice(0, 8);
        items.forEach((match) => used.add(match.id));
        return {
          title: group.title,
          description: group.description,
          items: items.map((match) => this.toMatchCard(match)),
        };
      })
      .filter((group) => group.items.length > 0);

    const remaining = ranked
      .filter((match) => !used.has(match.id))
      .slice(0, 10);
    if (remaining.length > 0) {
      groups.push({
        title: 'More Match Intelligence',
        description: 'Additional fixtures with context worth checking',
        items: remaining.map((match) => this.toMatchCard(match)),
      });
    }

    return groups;
  }

  private toMatchCard(match: IntelligenceMatch) {
    const status = this.toCardStatus(match);
    const ctas = this.getMatchCtas(status);
    const homeStats = match.stats?.find(
      (stat) => stat.teamId === match.homeTeam.id,
    );
    const awayStats = match.stats?.find(
      (stat) => stat.teamId === match.awayTeam.id,
    );

    return {
      id: match.id,
      competition: {
        id: this.slug(match.competition),
        name: match.competition,
        country: this.competitionCountry(match.competition),
        logoUrl: '',
      },
      homeTeam: this.toTeamSummary(match.homeTeam),
      awayTeam: this.toTeamSummary(match.awayTeam),
      status,
      minute: status === 'LIVE' ? this.liveMinute(match) : null,
      kickoffTime: match.kickoff.toISOString(),
      score: {
        home: match.homeScore,
        away: match.awayScore,
      },
      statsPreview: {
        xgHome: homeStats?.xg ?? undefined,
        xgAway: awayStats?.xg ?? undefined,
        shotsHome: homeStats?.shotsTotal ?? undefined,
        shotsAway: awayStats?.shotsTotal ?? undefined,
        possessionHome: homeStats?.possession ?? undefined,
        possessionAway: awayStats?.possession ?? undefined,
      },
      aiTag: this.aiTag(match, status),
      primaryCta: ctas.primary,
      secondaryCta: ctas.secondary,
      bestPlayer: this.bestPlayer(match),
      keyTurningPoint: this.keyTurningPoint(match),
      latestEvent: this.latestEvent(match),
      keyPlayerToWatch: this.keyPlayerToWatch(match),
      tacticalQuestion: this.tacticalQuestion(match),
      hasInsight: Boolean(match.insight),
      isFavouriteRelevant: this.isFavouriteRelevant(match),
      isAfricanWatchRelevant: this.isAfricanWatchRelevant(match),
      notificationEnabled: false,
    };
  }

  private toCardStatus(match: IntelligenceMatch) {
    if (match.status === 'SCHEDULED') return 'UPCOMING';
    if (match.status === 'FINISHED') return 'FT';
    const minute = this.liveMinute(match);
    if (minute >= 45 && minute <= 55) return 'HT';
    return 'LIVE';
  }

  private getMatchCtas(status: string) {
    switch (status) {
      case 'UPCOMING':
        return { primary: 'View Preview', secondary: '5 Match Facts' };
      case 'LIVE':
        return { primary: 'Follow Live Insight', secondary: 'View Stats' };
      case 'HT':
        return { primary: 'Read HT Breakdown', secondary: 'View Lineups' };
      case 'FT':
        return { primary: 'Explain Match', secondary: 'Share Result' };
      case 'POSTPONED':
      case 'CANCELLED':
        return { primary: 'Notify Me When Rescheduled', secondary: undefined };
      default:
        return { primary: 'View Match', secondary: undefined };
    }
  }

  private aiTag(match: IntelligenceMatch, status: string) {
    if (match.insight?.simpleSummary) return match.insight.simpleSummary;
    if (status === 'UPCOMING')
      return `${this.keyPlayerToWatch(match)} could shape the tactical story`;
    if (status === 'LIVE') {
      return 'Momentum is being read through chance quality, territory and transitions';
    }
    if (status === 'HT') {
      return 'HT analysis ready: first-half control, chance quality and tactical fixes';
    }
    if (status === 'FT')
      return 'AI explainer can show why the scoreline happened';
    return 'Match status changed - enable notifications for updates';
  }

  private fallbackContent() {
    return {
      dailyFact: {
        title: 'Possession does not always mean control',
        description:
          'A team can dominate the ball but still create fewer dangerous chances.',
      },
      trendingComparison: {
        title: 'Kudus vs Saka',
        description: 'Right-wing impact this season',
      },
      debateOfTheDay: {
        question: 'Why do teams lose with more possession?',
      },
      africanWatch: {
        title: 'Semenyo performance report',
        description:
          'Direct running and transition threat remain his biggest weapons.',
      },
    };
  }

  private scoreMatch(match: IntelligenceMatch) {
    return (
      (this.isFavouriteRelevant(match) ? 80 : 0) +
      (this.isAfricanWatchRelevant(match) ? 60 : 0) +
      (match.status === 'LIVE' ? 70 : 0) +
      (match.insight ? 45 : 0) +
      (match.isCompetitive ? 20 : 0)
    );
  }

  private isSameDay(a: Date, b: Date) {
    return (
      a.getFullYear() === b.getFullYear() &&
      a.getMonth() === b.getMonth() &&
      a.getDate() === b.getDate()
    );
  }

  private isFavouriteRelevant(match: IntelligenceMatch) {
    const text = this.matchText(match);
    return FAVOURITE_TERMS.some((term) => text.includes(term));
  }

  private isAfricanWatchRelevant(match: IntelligenceMatch) {
    const text = this.matchText(match);
    return AFRICAN_WATCH_TERMS.some((term) => text.includes(term));
  }

  private matchText(match: IntelligenceMatch) {
    return `${match.competition} ${match.homeTeam.name} ${match.awayTeam.name} ${match.homeTeam.country ?? ''} ${match.awayTeam.country ?? ''}`.toLowerCase();
  }

  private toTeamSummary(team: IntelligenceMatch['homeTeam']) {
    return {
      id: team.id,
      name: team.name,
      shortName: team.shortName ?? this.initials(team.name),
      logoUrl: team.logoUrl ?? '',
    };
  }

  private bestPlayer(match: IntelligenceMatch) {
    if (!match.insight?.bestPlayerReason) return undefined;
    return {
      id: this.slug(
        match.insight.bestPlayerReason.split(' ')[0] ?? 'best-player',
      ),
      name: match.insight.bestPlayerReason.split(/[.-]/)[0].slice(0, 48),
    };
  }

  private keyTurningPoint(match: IntelligenceMatch) {
    return match.insight?.keyMoment ?? this.latestEvent(match) ?? undefined;
  }

  private latestEvent(match: IntelligenceMatch) {
    const event = match.events?.[0];
    if (!event) return undefined;
    const detail = event.detail ? ` - ${event.detail}` : '';
    return `${event.minute}' ${event.type.replace(/_/g, ' ')}${detail}`;
  }

  private keyPlayerToWatch(match: IntelligenceMatch) {
    const text = this.matchText(match);
    if (text.includes('west ham') || text.includes('ghana'))
      return 'Mohammed Kudus';
    if (text.includes('arsenal')) return 'Bukayo Saka';
    if (text.includes('napoli') || text.includes('galatasaray'))
      return 'Victor Osimhen';
    return match.homeTeam.name;
  }

  private tacticalQuestion(match: IntelligenceMatch) {
    if (this.isAfricanWatchRelevant(match)) {
      return 'Can transition defending stop the key African attacker from carrying into space?';
    }
    return 'Which team controls the dangerous spaces, not just possession?';
  }

  private liveMinute(match: IntelligenceMatch) {
    const elapsed = Math.floor((Date.now() - match.kickoff.getTime()) / 60000);
    return Math.max(1, Math.min(90, elapsed));
  }

  private competitionCountry(competition: string) {
    const text = competition.toLowerCase();
    if (text.includes('ghana')) return 'Ghana';
    if (text.includes('afcon') || text.includes('caf')) return 'Africa';
    if (text.includes('premier league')) return 'England';
    if (text.includes('champions league')) return 'Europe';
    return undefined;
  }

  private initials(value: string) {
    return value
      .split(/\s+/)
      .map((word) => word[0])
      .join('')
      .slice(0, 3)
      .toUpperCase();
  }

  private slug(value: string) {
    return value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '');
  }

  async findOne(id: string) {
    const match = await this.prisma.match.findUnique({
      where: { id },
      include: {
        homeTeam: true,
        awayTeam: true,
        stats: true,
        events: true,
        insight: true,
      },
    });
    if (!match) throw new NotFoundException(`Match ${id} not found`);
    return match;
  }

  async getInsight(matchId: string) {
    const insight = await this.prisma.matchInsight.findUnique({
      where: { matchId },
    });
    if (!insight)
      throw new NotFoundException(
        `No insight generated yet for match ${matchId}`,
      );
    return insight;
  }

  /**
   * This is the server-side enforcement of the "explain, don't predict"
   * rule — the mobile app's UI already hides the Explain button for
   * unstarted fixtures, but that's a UX nicety, not a guarantee. A
   * request forged directly against this endpoint for a SCHEDULED match
   * must still be rejected here, or the rule only exists in the app, not
   * in the product.
   */
  async generateInsight(matchId: string) {
    const match = await this.prisma.match.findUnique({
      where: { id: matchId },
      include: { homeTeam: true, awayTeam: true, stats: true, events: true },
    });
    if (!match) throw new NotFoundException(`Match ${matchId} not found`);
    if (match.status !== 'FINISHED') {
      throw new BadRequestException(
        "FootyIQ only explains finished matches — this fixture hasn't been played yet.",
      );
    }

    const existing = await this.prisma.matchInsight.findUnique({
      where: { matchId },
    });
    if (existing) {
      throw new ConflictException(
        'Insight already exists for this match — delete it first to regenerate.',
      );
    }

    const context = this.contextBuilder.build(match as any);
    const result = await this.explainer.generateInsight(context);

    return this.prisma.matchInsight.create({
      data: {
        matchId,
        simpleSummary: result.insight.simpleSummary,
        whyItHappened: result.insight.whyItHappened,
        keyMoment: result.insight.keyMoment,
        bestPlayerReason: result.insight.bestPlayerReason,
        confidence: result.confidence,
        dataCompleteness: context.dataAvailability as any,
        generatedByModel: result.model,
      },
    });
  }
}
