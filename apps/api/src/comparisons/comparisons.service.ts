import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

type ConfidenceLevel = 'low' | 'medium' | 'medium_high' | 'high';
type ComparisonScope =
  | 'current_season'
  | 'last_5_matches'
  | 'career'
  | 'prime_years'
  | 'same_role'
  | 'attacking_impact'
  | 'creativity'
  | 'defensive_work'
  | 'big_game_impact'
  | 'international_performance'
  | 'fantasy_value'
  | 'custom';

type PlayerProfile = {
  id: string;
  name: string;
  club: string;
  country: string;
  position: string;
  age: number;
  imageUrl: string;
  styleTag: string;
  formTag: string;
  initials: string;
  strengths: string[];
  weaknesses: string[];
  styleDna: Record<string, number>;
  stats: Record<string, number>;
};

const PLAYERS: PlayerProfile[] = [
  {
    id: 'kudus_id',
    name: 'Mohammed Kudus',
    club: 'West Ham',
    country: 'Ghana',
    position: 'RW/AM',
    age: 26,
    imageUrl: '',
    styleTag: 'Ball carrier',
    formTag: 'Explosive',
    initials: 'MK',
    strengths: [
      'Powerful ball carrier',
      'Strong in 1v1 situations',
      'Can play multiple attacking roles',
      'Direct and unpredictable',
      'Difficult to knock off the ball',
    ],
    weaknesses: [
      'Can be inconsistent',
      'Sometimes holds the ball too long',
      'Defensive work can depend on role',
      'End product can fluctuate',
    ],
    styleDna: {
      Finishing: 78,
      Creativity: 80,
      Dribbling: 88,
      Passing: 76,
      'Defensive work': 68,
      Consistency: 74,
      Physicality: 86,
      'Ball carrying': 91,
    },
    stats: {
      Goals: 7,
      Assists: 5,
      Minutes: 2280,
      Shots: 62,
      'Chances created': 42,
      'Successful dribbles': 68,
      'Progressive carries': 91,
      'Key passes': 39,
      'Fouls won': 54,
      'Duels won': 142,
    },
  },
  {
    id: 'saka_id',
    name: 'Bukayo Saka',
    club: 'Arsenal',
    country: 'England',
    position: 'RW',
    age: 24,
    imageUrl: '',
    styleTag: 'Consistent creator',
    formTag: 'Reliable',
    initials: 'BS',
    strengths: [
      'Consistent output',
      'Strong decision-making',
      'Excellent system discipline',
      'Reliable final-third actions',
      'Good balance between scoring and creating',
    ],
    weaknesses: [
      'Can be double-marked out of games',
      'Heavy workload can affect sharpness',
      'Sometimes predictable against deep blocks',
    ],
    styleDna: {
      Finishing: 84,
      Creativity: 88,
      Dribbling: 84,
      Passing: 86,
      'Defensive work': 78,
      Consistency: 91,
      Physicality: 76,
      'Ball carrying': 82,
    },
    stats: {
      Goals: 12,
      Assists: 9,
      Minutes: 2460,
      Shots: 71,
      'Chances created': 56,
      'Successful dribbles': 54,
      'Progressive carries': 74,
      'Key passes': 61,
      'Fouls won': 43,
      'Duels won': 128,
    },
  },
  {
    id: 'haaland_id',
    name: 'Erling Haaland',
    club: 'Manchester City',
    country: 'Norway',
    position: 'ST',
    age: 25,
    imageUrl: '',
    styleTag: 'Elite finisher',
    formTag: 'Clinical',
    initials: 'EH',
    strengths: [
      'Penalty-box movement',
      'Finishing',
      'Aerial threat',
      'Shot volume',
    ],
    weaknesses: [
      'Can be isolated when service is poor',
      'Limited creative volume',
    ],
    styleDna: {
      Finishing: 96,
      Creativity: 62,
      Dribbling: 66,
      Physicality: 90,
      Consistency: 88,
    },
    stats: {
      Goals: 24,
      Assists: 4,
      Minutes: 2500,
      Shots: 102,
      'Touches in box': 221,
    },
  },
  {
    id: 'mbappe_id',
    name: 'Kylian Mbappe',
    club: 'Real Madrid',
    country: 'France',
    position: 'LW/ST',
    age: 27,
    imageUrl: '',
    styleTag: 'Explosive scorer',
    formTag: 'Elite',
    initials: 'KM',
    strengths: [
      'Open-field speed',
      'Finishing',
      'Carry threat',
      'Big-game output',
    ],
    weaknesses: ['Defensive intensity can vary', 'Role fit changes by system'],
    styleDna: {
      Finishing: 92,
      Creativity: 82,
      Dribbling: 90,
      Physicality: 84,
      Consistency: 88,
    },
    stats: {
      Goals: 22,
      Assists: 8,
      Minutes: 2400,
      Shots: 92,
      'Progressive carries': 88,
    },
  },
  {
    id: 'partey_id',
    name: 'Thomas Partey',
    club: 'Arsenal',
    country: 'Ghana',
    position: 'DM/CM',
    age: 33,
    imageUrl: '',
    styleTag: 'Press-resistant controller',
    formTag: 'Context player',
    initials: 'TP',
    strengths: [
      'Press resistance',
      'Line-breaking passes',
      'Defensive positioning',
    ],
    weaknesses: ['Availability concerns', 'Recovery speed can drop'],
    styleDna: {
      Passing: 86,
      'Defensive work': 82,
      Physicality: 78,
      Consistency: 70,
    },
    stats: {
      'Pass accuracy': 88,
      'Progressive passes': 72,
      Tackles: 46,
      Interceptions: 39,
    },
  },
  {
    id: 'rice_id',
    name: 'Declan Rice',
    club: 'Arsenal',
    country: 'England',
    position: 'DM/CM',
    age: 27,
    imageUrl: '',
    styleTag: 'Two-way controller',
    formTag: 'High floor',
    initials: 'DR',
    strengths: [
      'Ball recoveries',
      'Carrying from midfield',
      'Set-piece threat',
      'Availability',
    ],
    weaknesses: ['Can be safer in early buildup', 'Creativity depends on role'],
    styleDna: {
      Passing: 82,
      'Defensive work': 90,
      Physicality: 86,
      Consistency: 89,
    },
    stats: {
      'Pass accuracy': 90,
      'Progressive passes': 68,
      Tackles: 62,
      Interceptions: 51,
    },
  },
  {
    id: 'osimhen_id',
    name: 'Victor Osimhen',
    club: 'Galatasaray',
    country: 'Nigeria',
    position: 'ST',
    age: 27,
    imageUrl: '',
    styleTag: 'Box threat',
    formTag: 'Elite threat',
    initials: 'VO',
    strengths: ['Attacking space', 'Aerial power', 'Penalty-box instincts'],
    weaknesses: ['Link play can vary', 'Needs service to maximize output'],
    styleDna: {
      Finishing: 90,
      Physicality: 91,
      Dribbling: 72,
      Consistency: 84,
    },
    stats: {
      Goals: 19,
      Assists: 3,
      Shots: 84,
      'Touches in box': 177,
    },
  },
  {
    id: 'salah_id',
    name: 'Mohamed Salah',
    club: 'Liverpool',
    country: 'Egypt',
    position: 'RW',
    age: 34,
    imageUrl: '',
    styleTag: 'Output machine',
    formTag: 'Veteran elite',
    initials: 'MS',
    strengths: ['Goals and assists', 'Availability', 'Final-third timing'],
    weaknesses: ['Less explosive than peak years', 'Can force shots'],
    styleDna: {
      Finishing: 90,
      Creativity: 86,
      Consistency: 90,
      'Ball carrying': 78,
    },
    stats: {
      Goals: 18,
      Assists: 12,
      Shots: 82,
      'Chances created': 63,
    },
  },
  {
    id: 'mane_id',
    name: 'Sadio Mane',
    club: 'Al Nassr',
    country: 'Senegal',
    position: 'LW/ST',
    age: 34,
    imageUrl: '',
    styleTag: 'Vertical forward',
    formTag: 'Experienced',
    initials: 'SM',
    strengths: ['Pressing intensity', 'Direct runs', 'Big-match mentality'],
    weaknesses: ['Peak explosiveness has dipped', 'Creative volume varies'],
    styleDna: {
      Finishing: 82,
      Dribbling: 80,
      Physicality: 82,
      Consistency: 78,
    },
    stats: {
      Goals: 13,
      Assists: 6,
      Shots: 61,
      'Chances created': 35,
    },
  },
];

const TRENDING = [
  ['kudus_id', 'saka_id', 'Right-wing impact this season'],
  ['haaland_id', 'mbappe_id', 'Elite finishing vs all-zone threat'],
  ['partey_id', 'rice_id', 'Midfield control and progression'],
  ['osimhen_id', 'haaland_id', 'Penalty-box threat and striker value'],
  ['salah_id', 'mane_id', 'African wide-forward legacy'],
] as const;

@Injectable()
export class ComparisonsService {
  constructor(private prisma: PrismaService) {}

  searchPlayers(query: string) {
    const normalized = query.trim().toLowerCase();
    const results = normalized
      ? PLAYERS.filter((player) =>
          `${player.name} ${player.club} ${player.country} ${player.position} ${player.styleTag}`
            .toLowerCase()
            .includes(normalized),
        )
      : PLAYERS.slice(0, 6);

    return results.slice(0, 10).map((player) => this.toSearchResult(player));
  }

  getTrendingComparisons() {
    return TRENDING.map(([playerAId, playerBId, context]) => {
      const playerA = this.findPlayer(playerAId);
      const playerB = this.findPlayer(playerBId);
      return {
        id: `${playerA.id}_${playerB.id}`,
        playerA: this.toSearchResult(playerA),
        playerB: this.toSearchResult(playerB),
        context,
        preview: this.preview(playerA, playerB),
        ctaLabel: 'Compare Now',
      };
    });
  }

  getComparison(id: string) {
    const trending = this.getTrendingComparisons().find(
      (item) => item.id === id,
    );
    if (!trending) {
      return this.generatePlayerComparison({
        playerAId: 'kudus_id',
        playerBId: 'saka_id',
        context: 'right-wing impact this season',
        scope: 'current_season',
      });
    }

    return this.generatePlayerComparison({
      playerAId: trending.playerA.id,
      playerBId: trending.playerB.id,
      context: trending.context,
      scope: 'current_season',
    });
  }

  saveComparison(id: string) {
    return { id, saved: true, savedAt: new Date().toISOString() };
  }

  async generatePlayerComparison(input: {
    playerAId: string;
    playerBId: string;
    context: string;
    scope: string;
  }) {
    const playerA = this.findPlayer(input.playerAId);
    const playerB = this.findPlayer(input.playerBId);
    const scope = this.toScope(input.scope);
    const aName = this.shortName(playerA.name);
    const bName = this.shortName(playerB.name);

    return {
      id: `${playerA.id}_${playerB.id}`,
      title: `${playerA.name} vs ${playerB.name}`,
      context: input.context,
      scope,
      players: {
        playerA: this.toSearchResult(playerA),
        playerB: this.toSearchResult(playerB),
      },
      quickVerdict: `${bName} has the edge in consistency, output and system reliability. ${aName} has the edge in ball-carrying, physicality and unpredictability.`,
      categoryWinners: this.categoryWinners(playerA, playerB),
      stats: this.buildStats(playerA, playerB),
      styleDna: {
        playerA: this.toStyleDna(playerA),
        playerB: this.toStyleDna(playerB),
      },
      strengths: {
        playerA: playerA.strengths,
        playerB: playerB.strengths,
      },
      weaknesses: {
        playerA: playerA.weaknesses,
        playerB: playerB.weaknesses,
      },
      bestUseCase: {
        playerA: `Choose ${aName} if your team needs ${playerA.styleTag.toLowerCase()}, power, versatility and unpredictability.`,
        playerB: `Choose ${bName} if your team needs ${playerB.styleTag.toLowerCase()}, repeatable output and cleaner role discipline.`,
      },
      contextExplanation: `${playerB.name} plays in a more structured ${playerB.club} environment, which can make patterns and output more repeatable. ${playerA.name} often creates more individually, which gives him higher chaos value but can make output less stable. That context matters before declaring either player simply better.`,
      finalVerdict: `${bName} is currently ahead if the question is reliability in a structured system. ${aName} has a strong case if the question is individual progression, power and chaos creation. The better choice depends on the role: structure and repeatability favors ${bName}; ball-carrying and unpredictability favors ${aName}.`,
      shareSummary: `${bName} leads in consistency and output. ${aName} leads in ball-carrying and unpredictability.`,
      dataUsed: {
        period: this.periodForScope(scope),
        lastUpdated: new Date().toISOString(),
        confidence: 'medium_high' as ConfidenceLevel,
        missingDataNote:
          'Some advanced pressing and tracking data may not be available.',
      },
    };
  }

  async compare(playerAId: string, playerBId: string, season: string) {
    const [a, b] = await Promise.all([
      this.prisma.playerSeasonStat.findUnique({
        where: { playerId_season: { playerId: playerAId, season } },
      }),
      this.prisma.playerSeasonStat.findUnique({
        where: { playerId_season: { playerId: playerBId, season } },
      }),
    ]);
    if (!a || !b) {
      throw new NotFoundException(
        `Season stats not found for one or both players in ${season}`,
      );
    }
    return { season, playerA: a, playerB: b };
  }

  private findPlayer(id: string) {
    const player = PLAYERS.find((candidate) => candidate.id === id);
    if (!player) throw new NotFoundException(`Player ${id} not found`);
    return player;
  }

  private toSearchResult(player: PlayerProfile) {
    return {
      id: player.id,
      name: player.name,
      club: player.club,
      country: player.country,
      position: player.position,
      age: player.age,
      imageUrl: player.imageUrl,
      styleTag: player.styleTag,
      formTag: player.formTag,
      initials: player.initials,
    };
  }

  private buildStats(playerA: PlayerProfile, playerB: PlayerProfile) {
    const keys = Array.from(
      new Set([...Object.keys(playerA.stats), ...Object.keys(playerB.stats)]),
    ).slice(0, 10);

    return keys.map((metric) => {
      const playerAValue = playerA.stats[metric] ?? 0;
      const playerBValue = playerB.stats[metric] ?? 0;
      return {
        metric,
        playerAValue,
        playerBValue,
        winner:
          playerAValue > playerBValue
            ? 'playerA'
            : playerBValue > playerAValue
              ? 'playerB'
              : 'tie',
      };
    });
  }

  private categoryWinners(playerA: PlayerProfile, playerB: PlayerProfile) {
    const categories = [
      ['Output', 'Goals'],
      ['Creativity', 'Creativity'],
      ['Dribbling', 'Dribbling'],
      ['Consistency', 'Consistency'],
      ['Physicality', 'Physicality'],
      ['Ball carrying', 'Ball carrying'],
    ];

    return categories.map(([category, key]) => {
      const a = playerA.stats[key] ?? playerA.styleDna[key] ?? 0;
      const b = playerB.stats[key] ?? playerB.styleDna[key] ?? 0;
      const diff = Math.abs(a - b);
      return {
        category,
        winner:
          diff < 4
            ? 'Tie'
            : a > b
              ? this.shortName(playerA.name)
              : this.shortName(playerB.name),
        confidence: diff > 12 ? 'high' : diff > 6 ? 'medium_high' : 'medium',
      };
    });
  }

  private toStyleDna(player: PlayerProfile) {
    return Object.entries(player.styleDna).map(([label, score]) => ({
      label,
      score,
    }));
  }

  private preview(playerA: PlayerProfile, playerB: PlayerProfile) {
    return `${this.shortName(playerB.name)} brings repeatable output. ${this.shortName(playerA.name)} brings ${playerA.styleTag.toLowerCase()} value.`;
  }

  private shortName(name: string) {
    return name.split(' ').at(-1) ?? name;
  }

  private toScope(value: string): ComparisonScope {
    const scopes: ComparisonScope[] = [
      'current_season',
      'last_5_matches',
      'career',
      'prime_years',
      'same_role',
      'attacking_impact',
      'creativity',
      'defensive_work',
      'big_game_impact',
      'international_performance',
      'fantasy_value',
      'custom',
    ];
    return scopes.includes(value as ComparisonScope)
      ? (value as ComparisonScope)
      : 'current_season';
  }

  private periodForScope(scope: ComparisonScope) {
    if (scope === 'last_5_matches') return 'Last 5 matches';
    if (scope === 'career') return 'Career sample';
    if (scope === 'prime_years') return 'Prime years sample';
    return '2025/26 league season';
  }
}
