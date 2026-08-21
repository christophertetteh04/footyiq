import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

type FeedMatch = {
  id: string;
  competition: string;
  status: 'SCHEDULED' | 'LIVE' | 'FINISHED';
  kickoff: Date;
  isCompetitive: boolean;
  homeScore: number | null;
  awayScore: number | null;
  homeTeam: { name: string };
  awayTeam: { name: string };
  insight?: {
    simpleSummary: string;
    whyItHappened: string[];
    bestPlayerReason: string | null;
    confidence: string;
  } | null;
};

const FAVORITE_TEAMS = ['Arsenal', 'Ghana', 'Black Stars', 'Asante Kotoko'];
const FAVORITE_PLAYERS = ['Mohammed Kudus', 'Thomas Partey', 'Antoine Semenyo'];

@Injectable()
export class HomeService {
  constructor(private prisma: PrismaService) {}

  async getFeed(userId: string) {
    const [user, matches] = await Promise.all([
      this.prisma.user.findUnique({ where: { id: userId } }),
      this.prisma.match.findMany({
        include: { homeTeam: true, awayTeam: true, insight: true },
        orderBy: { kickoff: 'desc' },
        take: 30,
      }),
    ]);

    const displayName =
      user?.displayName || user?.email?.split('@')[0] || 'Analyst';
    const rankedMatches = [...(matches as FeedMatch[])].sort(
      (a, b) => this.scoreMatch(b) - this.scoreMatch(a),
    );
    const heroMatch =
      rankedMatches.find((m) => m.insight) ??
      rankedMatches.find((m) => m.status === 'LIVE') ??
      rankedMatches.find((m) => m.status === 'SCHEDULED') ??
      rankedMatches[0];

    return {
      greeting: `${this.timeGreeting()}, ${displayName}`,
      subtitle: "Here's what football means today.",
      heroCard: this.buildHeroCard(heroMatch),
      todayMatches: this.buildTodayMatches(rankedMatches),
      aiInsights: this.buildAiInsights(rankedMatches),
      trendingComparisons: this.trendingComparisons(),
      debateOfTheDay: this.debateOfTheDay(),
      dailyFacts: this.dailyFacts(),
      africanWatch: this.africanWatch(),
      savedRecommendations: this.savedRecommendations(),
    };
  }

  private timeGreeting() {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    if (hour < 21) return 'Good evening';
    return 'Good night';
  }

  private scoreMatch(match: FeedMatch) {
    const teams = `${match.homeTeam.name} ${match.awayTeam.name}`.toLowerCase();
    const favoriteBoost = FAVORITE_TEAMS.some((team) =>
      teams.includes(team.toLowerCase()),
    )
      ? 100
      : 0;
    const statusBoost =
      match.status === 'LIVE' ? 80 : match.status === 'FINISHED' ? 50 : 35;
    const insightBoost = match.insight ? 35 : 0;
    const competitiveBoost = match.isCompetitive ? 20 : 0;
    const recencyPenalty =
      Math.abs(Date.now() - match.kickoff.getTime()) / (1000 * 60 * 60 * 24);

    return (
      favoriteBoost +
      statusBoost +
      insightBoost +
      competitiveBoost -
      recencyPenalty
    );
  }

  private buildHeroCard(match?: FeedMatch) {
    if (!match) {
      return {
        type: 'trending_debate',
        title: 'Should Ghana build around Kudus?',
        description:
          'FootyIQ looks at ball carrying, chance creation and tactical fit before the next Black Stars window.',
        ctaLabel: 'View Verdict',
      };
    }

    const score = this.scoreline(match);
    if (match.insight) {
      return {
        type: 'ai_match_insight',
        matchId: match.id,
        title: `${match.homeTeam.name} ${score} ${match.awayTeam.name}`,
        description: match.insight.simpleSummary,
        ctaLabel: 'Read Breakdown',
      };
    }

    if (match.status === 'LIVE') {
      return {
        type: 'live_match',
        matchId: match.id,
        title: `${match.homeTeam.name} ${score} ${match.awayTeam.name}`,
        description:
          'Live intelligence is tracking momentum, chance quality and the tactical question shaping the match.',
        ctaLabel: 'Follow Live Insight',
      };
    }

    return {
      type: 'match_preview',
      matchId: match.id,
      title: `${match.homeTeam.name} vs ${match.awayTeam.name}`,
      description:
        'Five match facts, key players to watch, head-to-head context and the tactical question that could decide it.',
      ctaLabel: 'View Match Facts',
    };
  }

  private buildTodayMatches(matches: FeedMatch[]) {
    const ranked = matches.length > 0 ? matches : [];
    const feedMatches = ranked.slice(0, 6).map((match) => ({
      id: match.id,
      matchId: match.id,
      competition: match.competition,
      teamA: match.homeTeam.name,
      teamB: match.awayTeam.name,
      kickoffOrScore:
        match.status === 'SCHEDULED'
          ? this.formatKickoff(match.kickoff)
          : this.scoreline(match),
      status: this.statusLabel(match.status),
      insightTag: this.matchInsightTag(match),
      ctaLabel:
        match.status === 'FINISHED'
          ? 'Explain Match'
          : match.status === 'LIVE'
            ? 'Follow Live Insight'
            : 'View Preview',
    }));

    if (feedMatches.length > 0) return feedMatches;

    return [
      {
        id: 'quiet-rivalry-preview',
        competition: 'International',
        teamA: 'Ghana',
        teamB: 'Nigeria',
        kickoffOrScore: 'Today, 7:00 PM',
        status: 'Preview',
        insightTag: 'High-pressure rivalry match',
        ctaLabel: 'View Match Facts',
      },
    ];
  }

  private buildAiInsights(matches: FeedMatch[]) {
    const insightCards = matches
      .filter((match) => match.insight)
      .slice(0, 5)
      .map((match) => ({
        id: `insight-${match.id}`,
        matchId: match.id,
        label: 'AI Insight',
        title: this.finishedTitle(match),
        explanation: match.insight?.simpleSummary ?? '',
        tags: ['Tactical', 'Post-match', match.competition],
        ctaLabel: 'Read Analysis',
      }));

    if (insightCards.length > 0) return insightCards;

    return [
      {
        id: 'possession-control',
        label: 'AI Insight',
        title: 'Why teams lose with more possession',
        explanation:
          'Slow possession can look dominant while failing to create dangerous chances. FootyIQ separates control from harmless ball circulation.',
        tags: ['Tactical', 'Explainer', 'Football IQ'],
        ctaLabel: 'Explain More',
      },
    ];
  }

  private trendingComparisons() {
    return [
      {
        id: 'kudus-saka',
        playerA: { name: 'Kudus', initials: 'MK' },
        playerB: { name: 'Saka', initials: 'BS' },
        topic: 'Right-wing impact this season',
        verdictPreview:
          'Saka leads in consistency. Kudus leads in ball-carrying and unpredictability.',
        ctaLabel: 'Compare Now',
      },
      {
        id: 'partey-rice',
        playerA: { name: 'Partey', initials: 'TP' },
        playerB: { name: 'Rice', initials: 'DR' },
        topic: 'Midfield control and progression',
        verdictPreview:
          'Rice brings availability and duels. Partey still changes buildup rhythm when fit.',
        ctaLabel: 'Compare Now',
      },
      {
        id: 'osimhen-gyokeres',
        playerA: { name: 'Osimhen', initials: 'VO' },
        playerB: { name: 'Gyokeres', initials: 'VG' },
        topic: 'Penalty-box threat vs all-phase forward play',
        verdictPreview:
          'Osimhen attacks space better. Gyokeres adds more carrying and linking volume.',
        ctaLabel: 'Compare Now',
      },
    ];
  }

  private debateOfTheDay() {
    return {
      id: 'ghana-kudus-core',
      question: 'Should Ghana build around Kudus?',
      preview:
        'The strongest case is not just talent. It is chance creation, ball carrying, and how much defensive attention he attracts.',
      primaryCtaLabel: 'View Verdict',
      secondaryCtaLabel: 'Ask Your Take',
    };
  }

  private dailyFacts() {
    return [
      {
        id: 'possession-control-fact',
        category: 'Tactical Fact',
        title: 'Possession does not always mean control.',
        explanation:
          'A team can dominate the ball but still fail to create dangerous chances.',
        ctaLabel: 'Explain More',
      },
      {
        id: 'transition-fact',
        category: 'Match Reading',
        title: 'The first pass after a turnover can decide the attack.',
        explanation:
          'Fast, clean exits turn defensive wins into high-value chances before the opponent resets.',
        ctaLabel: 'Explain More',
      },
      {
        id: 'pressing-fact',
        category: 'Tactical Lesson',
        title: 'A press is only strong if the second wave is close.',
        explanation:
          'The first presser creates pressure. The supporting players decide whether it becomes a regain.',
        ctaLabel: 'Explain More',
      },
    ];
  }

  private africanWatch() {
    return [
      {
        id: 'mohammed-kudus',
        playerName: 'Mohammed Kudus',
        club: 'West Ham',
        country: 'Ghana',
        summary:
          'Latest form: strong ball carrying, chance creation and repeated pressure through the right half-space.',
        formTag: 'Rising',
        ctaLabel: 'View Player Report',
      },
      {
        id: 'antoine-semenyo',
        playerName: 'Antoine Semenyo',
        club: 'Bournemouth',
        country: 'Ghana',
        summary:
          'Direct running and improved shot selection keep him relevant in transition-heavy matches.',
        formTag: 'In form',
        ctaLabel: 'View Player Report',
      },
      {
        id: 'victor-osimhen',
        playerName: 'Victor Osimhen',
        club: 'Galatasaray',
        country: 'Nigeria',
        summary:
          'Still one of Africa’s sharpest penalty-box movers, especially attacking crosses and loose balls.',
        formTag: 'Elite threat',
        ctaLabel: 'View Player Report',
      },
    ];
  }

  private savedRecommendations() {
    return [
      {
        id: 'saved-kudus-saka',
        title: 'Revisit Kudus vs Saka',
        description:
          'Your comparison interest suggests a deeper look at right-wing impact and chance creation.',
        ctaLabel: 'Continue',
      },
      {
        id: 'saved-afcon-lesson',
        title: 'AFCON tactical lesson',
        description:
          'Why compact mid-blocks can make tournament football feel lower scoring but more volatile.',
        ctaLabel: 'Read',
      },
    ];
  }

  private matchInsightTag(match: FeedMatch) {
    if (match.status === 'LIVE') {
      return 'Momentum and chance quality are being tracked';
    }
    if (match.status === 'FINISHED') {
      return match.insight
        ? `${match.insight.confidence} confidence breakdown ready`
        : 'Breakdown can explain why the result happened';
    }
    return match.isCompetitive
      ? 'Tactical question could decide the game'
      : 'Player roles matter more than the result';
  }

  private finishedTitle(match: FeedMatch) {
    const home = match.homeTeam.name;
    const away = match.awayTeam.name;
    const winner =
      (match.homeScore ?? 0) > (match.awayScore ?? 0)
        ? home
        : (match.awayScore ?? 0) > (match.homeScore ?? 0)
          ? away
          : 'the match';
    return `Why ${winner} ${winner === 'the match' ? 'ended level' : 'won'}`;
  }

  private scoreline(match: FeedMatch) {
    if (match.homeScore == null || match.awayScore == null) return '-';
    return `${match.homeScore}-${match.awayScore}`;
  }

  private statusLabel(status: FeedMatch['status']) {
    if (status === 'LIVE') return 'Live';
    if (status === 'FINISHED') return 'Full Time';
    return 'Preview';
  }

  private formatKickoff(kickoff: Date) {
    return new Intl.DateTimeFormat('en', {
      weekday: 'short',
      hour: 'numeric',
      minute: '2-digit',
    }).format(kickoff);
  }
}
