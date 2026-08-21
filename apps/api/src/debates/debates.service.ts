import { Injectable } from '@nestjs/common';

type DebateCategory =
  | 'trending'
  | 'players'
  | 'teams'
  | 'managers'
  | 'tactics'
  | 'african_football'
  | 'ghana_football'
  | 'goat_debates'
  | 'transfer_debates'
  | 'fantasy_football';

type DebateType =
  | 'player_debate'
  | 'team_debate'
  | 'match_explanation'
  | 'tactical_debate'
  | 'african_football'
  | 'ghana_football'
  | 'goat_debate'
  | 'transfer_debate'
  | 'fantasy_debate';

const TRENDING = [
  {
    id: 'kudus-underrated',
    question: 'Is Kudus underrated?',
    category: 'african_football',
    preview:
      'Kudus has elite ball-carrying qualities, but consistency and role context make the debate more interesting.',
    tags: ['Kudus', 'African Football'],
    isTrending: true,
    isAfricanRelevant: true,
  },
  {
    id: 'possession-overrated',
    question: 'Why do teams lose despite having more possession?',
    category: 'tactics',
    preview:
      'Possession can be harmless when it does not create dangerous chances or control transitions.',
    tags: ['Tactics', 'Possession'],
    isTrending: true,
  },
  {
    id: 'ghana-build-kudus',
    question: 'Should Ghana build around Kudus?',
    category: 'ghana_football',
    preview:
      'The answer depends on Ghana’s midfield balance, chance creation and the risk of overdependence.',
    tags: ['Ghana', 'Black Stars'],
    isTrending: true,
    isAfricanRelevant: true,
  },
  {
    id: 'haaland-complete',
    question: 'Is Haaland complete or just an elite finisher?',
    category: 'players',
    preview:
      'Haaland’s finishing is historic, but the debate turns on link play, creation and all-phase influence.',
    tags: ['Players', 'Strikers'],
    isTrending: true,
  },
  {
    id: 'drogba-etoo',
    question: 'Was Drogba better than Eto’o?',
    category: 'goat_debates',
    preview:
      'A legacy debate where peak influence, trophies, big-game moments and African context all matter.',
    tags: ['GOAT', 'Africa'],
    isAfricanRelevant: true,
  },
] as const;

@Injectable()
export class DebatesService {
  getTrending() {
    return TRENDING;
  }

  getCategories() {
    return [
      { key: 'trending', label: 'Trending' },
      { key: 'players', label: 'Players' },
      { key: 'tactics', label: 'Tactics' },
      { key: 'african_football', label: 'African Football' },
      { key: 'ghana_football', label: 'Ghana Football' },
      { key: 'goat_debates', label: 'GOAT Debates' },
    ];
  }

  getHistory() {
    return TRENDING.slice(0, 3).map((item) => ({
      ...item,
      createdAt: new Date().toISOString(),
    }));
  }

  findOne(id: string) {
    const debate = TRENDING.find((item) => item.id === id) ?? TRENDING[0];
    return this.generate(debate.question);
  }

  save(id: string) {
    return { id, saved: true, savedAt: new Date().toISOString() };
  }

  generate(
    rawQuestion: string,
    context?: {
      scope?: string;
      preferredTone?: 'balanced' | 'simple' | 'advanced';
      includeAfricanPerspective?: boolean;
      userFavouriteTeams?: string[];
      userFavouritePlayers?: string[];
    },
  ) {
    const question = this.cleanQuestion(rawQuestion);
    const category = this.classify(question);
    const africanAware =
      context?.includeAfricanPerspective ?? this.isAfricanQuestion(question);
    const id = this.slug(question);

    if (this.isAbusive(question)) {
      return this.safetyAnswer(question, id);
    }

    if (category === 'tactical_debate' || category === 'match_explanation') {
      return this.tacticalAnswer(question, id, category);
    }

    if (category === 'ghana_football') {
      return this.ghanaAnswer(question, id);
    }

    if (category === 'african_football' || africanAware) {
      return this.africanAnswer(question, id, category);
    }

    if (category === 'goat_debate') {
      return this.goatAnswer(question, id);
    }

    return this.playerAnswer(question, id, category);
  }

  private playerAnswer(question: string, id: string, category: DebateType) {
    return this.answer({
      id,
      question,
      category,
      verdictFirst:
        'The balanced answer is that the safer player depends on the role: consistency and repeatable output matter, but ball-carrying, chaos creation and tactical fit can make the debate closer.',
      quickSummary:
        'Do not judge the debate only by goals or assists. Look at role, team structure, minutes, decision-making and whether the player creates value in ways raw numbers miss.',
      statsCase:
        'The output case usually favors the more consistent player in the stronger attacking structure. The counter-case is that dribbling, progression, chance creation and defensive role can change the meaning of the numbers.',
      eyeTestCase:
        'The eye-test asks who changes the game. One player may look calmer and more reliable; the other may create more chaos by carrying through pressure or forcing defenders to react.',
      contextCase:
        'System context matters. A player in a structured team can repeat patterns more easily, while a player in a less dominant side may need to create more individually.',
      counterargument:
        'The strongest counterargument is that raw output can hide role difficulty. A player asked to progress the ball alone may look less consistent while still being extremely valuable.',
      finalVerdict:
        'If the question is reliability in a structured role, favor the player with repeatable output. If the question is individual progression and unpredictability, the chaos creator has a strong case.',
      shareSummary:
        'Reliability and output matter, but role fit, ball progression and context decide the smarter football answer.',
      relatedActions: [
        {
          label: 'Open Full Comparison',
          target: 'comparison',
          payload: {
            playerAId: 'kudus_id',
            playerBId: 'saka_id',
            context: question,
          },
        },
        {
          label: 'Generate Debate Card',
          target: 'share_card',
          payload: { debateId: id },
        },
      ],
      followUpSuggestions: [
        'Compare their dribbling impact',
        'Who fits Arsenal better?',
        'Who is better for Ghana’s system?',
        'Turn this into a creator post',
      ],
    });
  }

  private tacticalAnswer(question: string, id: string, category: DebateType) {
    return this.answer({
      id,
      question,
      category,
      verdictFirst:
        'Possession is useful only when it creates control: territory, chance quality, counter-pressing security and repeatable access to dangerous areas.',
      quickSummary:
        'A team can have more of the ball and still be less dangerous. The real question is whether possession creates chances and prevents counters.',
      statsCase:
        'When exact data is limited, the useful indicators are shots from dangerous areas, xG, touches in the box, turnovers after losing the ball and transition chances conceded.',
      eyeTestCase:
        'Harmless possession looks slow and predictable. Real control looks like the opponent cannot escape pressure and every attack has a clear route to danger.',
      contextCase:
        'Low blocks often invite possession and protect central spaces. That can make a possession team look dominant while the defending team controls the best chances.',
      counterargument:
        'The counterargument is that possession can reduce opponent attacks and create fatigue. It is not overrated when it has tempo, structure and counter-pressing behind it.',
      finalVerdict:
        'Possession is not overrated; empty possession is. Control means creating danger while stopping transitions, not simply having the ball longer.',
      shareSummary:
        'Possession only matters when it becomes control: chance quality, territory and transition security.',
      relatedActions: [
        {
          label: 'View Related Facts',
          target: 'facts',
          payload: { topic: 'possession_vs_control' },
        },
        {
          label: 'Show Football Example',
          target: 'facts',
          payload: { topic: 'low_blocks' },
        },
      ],
      followUpSuggestions: [
        'Explain possession vs control',
        'What is xG?',
        'Why are low blocks difficult?',
        'What is a transition?',
      ],
    });
  }

  private ghanaAnswer(question: string, id: string) {
    return this.answer({
      id,
      question,
      category: 'ghana_football',
      verdictFirst:
        'Ghana should build around Kudus as a major attacking hub, but not as the only plan. The team needs structure around him so his strengths do not become overdependence.',
      quickSummary:
        'Kudus gives Ghana ball carrying, pressure resistance and final-third unpredictability. The question is how Ghana supports him with midfield control and runners around him.',
      statsCase:
        'Reliable Ghana-specific advanced data can be limited, so the case should lean on role, chance creation, ball progression and international impact rather than pretending every metric is complete.',
      eyeTestCase:
        'Kudus looks most valuable when he receives between lines or wide enough to attack defenders. He can carry Ghana up the pitch when the team struggles to progress cleanly.',
      contextCase:
        'The Black Stars need balance: midfield security, runners beyond the ball and a striker profile that benefits from Kudus attracting defenders.',
      counterargument:
        'The risk is predictability. If Ghana force everything through Kudus, opponents can crowd him and make the team easier to defend.',
      finalVerdict:
        'Build around Kudus as the main creative threat, but build a system, not a dependency. Ghana need structure that lets him decide games without carrying every attack alone.',
      shareSummary:
        'Ghana should empower Kudus, but not depend on him alone. Structure around him is the key.',
      relatedActions: [
        {
          label: 'Open African Watch',
          target: 'african_watch',
          payload: { playerId: 'kudus_id' },
        },
        {
          label: 'View AFCON Context',
          target: 'african_watch',
          payload: { team: 'ghana' },
        },
      ],
      followUpSuggestions: [
        'Who should lead Ghana’s midfield?',
        'What type of striker does Ghana need?',
        'Should Kudus play RW or AM for Ghana?',
        'Can Ghana win AFCON again?',
      ],
    });
  }

  private africanAnswer(question: string, id: string, category: DebateType) {
    return this.answer({
      id,
      question,
      category,
      verdictFirst:
        'Africa’s best-player debates should balance club form, international influence, consistency, big-game impact and how much responsibility the player carries.',
      quickSummary:
        'The debate is rarely one metric. Salah, Osimhen, Hakimi, Kudus and others can all have different cases depending on form, role and competition level.',
      statsCase:
        'Output matters for attackers, but defenders and midfielders need role-specific evidence: duels, progression, defensive security, creation and availability.',
      eyeTestCase:
        'The eye-test should ask who bends games. Some players dominate through goals; others through carrying, control, defensive authority or tactical flexibility.',
      contextCase:
        'African players often carry different burdens for club and country. AFCON context, national-team support and club role all affect the debate.',
      counterargument:
        'The counterargument against picking only the biggest name is that current form and international importance can change the ranking quickly.',
      finalVerdict:
        'The smartest answer is category-based: best scorer, best creator, best defender, best current form and best African-team influence may not be the same player.',
      shareSummary:
        'Africa’s best-player debate depends on role: output, form, influence and international context all matter.',
      relatedActions: [
        { label: 'Open African Watch', target: 'african_watch' },
        {
          label: 'View Rising Talents',
          target: 'african_watch',
          payload: { view: 'rising' },
        },
      ],
      followUpSuggestions: [
        'Is Osimhen Africa’s best striker?',
        'Is Salah Africa’s greatest Premier League player?',
        'Kudus vs Olise: who has higher ceiling?',
        'Who is Ghana’s most important player right now?',
      ],
    });
  }

  private goatAnswer(question: string, id: string) {
    return this.answer({
      id,
      question,
      category: 'goat_debate',
      verdictFirst:
        'Historical debates need categories: peak level, longevity, trophies, big-game impact, international legacy and influence.',
      quickSummary:
        'A GOAT argument is weak if it only counts trophies or only uses eye-test. The best answer explains what each player was greater at.',
      statsCase:
        'Career output and trophies matter, but historic data can be uneven. Use available numbers carefully and avoid pretending every era is measured equally.',
      eyeTestCase:
        'The eye-test captures fear factor, technical level, match influence and whether opponents changed plans because of the player.',
      contextCase:
        'Era, team strength, league environment, national-team role and tactical systems all shape legacy debates.',
      counterargument:
        'The counterargument is that emotional memories often overrate iconic moments and underrate season-by-season consistency.',
      finalVerdict:
        'The best historical verdict should name the category winner, not force a lazy single answer where the evidence is genuinely split.',
      shareSummary:
        'GOAT debates need categories: peak, legacy, trophies, influence and context.',
      relatedActions: [
        {
          label: 'Generate Debate Card',
          target: 'share_card',
          payload: { debateId: id },
        },
      ],
      followUpSuggestions: [
        'Drogba vs Eto’o: who had the greater career?',
        'Salah vs Mane: who is the bigger African icon?',
        'Is Messi still the GOAT?',
      ],
    });
  }

  private safetyAnswer(question: string, id: string) {
    return this.answer({
      id,
      question,
      category: 'player_debate',
      verdictFirst:
        'Let’s keep the debate football-focused. I can compare performance, style, stats and context without attacking anyone personally.',
      quickSummary:
        'Football arguments are better when they focus on decisions, roles, systems and match impact.',
      statsCase:
        'Use football evidence: output, chance creation, role, minutes and team context.',
      eyeTestCase:
        'Talk about technique, movement, decisions and tactical influence, not insults.',
      contextCase:
        'Every player performs inside a role, team structure and pressure environment.',
      counterargument:
        'Strong criticism can still be fair when it is specific and performance-based.',
      finalVerdict:
        'Ask the question in football terms and FootyIQ will give you a sharper answer.',
      shareSummary: 'Smart football debates focus on performance, not abuse.',
      relatedActions: [{ label: 'Ask Another Debate', target: 'facts' }],
      followUpSuggestions: [
        'Compare performance and context',
        'What does this player do well?',
        'What tactical role fits them?',
      ],
    });
  }

  private answer(input: {
    id: string;
    question: string;
    category: DebateType;
    verdictFirst: string;
    quickSummary: string;
    statsCase: string;
    eyeTestCase: string;
    contextCase: string;
    counterargument: string;
    finalVerdict: string;
    shareSummary: string;
    relatedActions: Array<{
      label: string;
      target: string;
      payload?: Record<string, unknown>;
    }>;
    followUpSuggestions: string[];
  }) {
    return {
      ...input,
      dataUsed: {
        period: '2025/26 context sample',
        lastUpdated: new Date().toISOString(),
        confidence: 'medium_high',
        missingDataNote:
          'Some advanced event, pressing and historical data may not be available.',
      },
    };
  }

  private classify(question: string): DebateType {
    const text = question.toLowerCase();
    if (text.includes('ghana') || text.includes('black stars'))
      return 'ghana_football';
    if (this.isAfricanQuestion(question)) return 'african_football';
    if (
      text.includes('goat') ||
      text.includes('drogba') ||
      text.includes('eto')
    )
      return 'goat_debate';
    if (
      text.includes('possession') ||
      text.includes('low block') ||
      text.includes('press') ||
      text.includes('xg') ||
      text.includes('tactic')
    ) {
      return 'tactical_debate';
    }
    if (text.includes('why did') || text.includes('lose despite'))
      return 'match_explanation';
    if (
      text.includes('arsenal') ||
      text.includes('chelsea') ||
      text.includes('city')
    )
      return 'team_debate';
    return 'player_debate';
  }

  private isAfricanQuestion(question: string) {
    const text = question.toLowerCase();
    return [
      'africa',
      'african',
      'afcon',
      'caf',
      'kudus',
      'osimhen',
      'salah',
      'mane',
      'hakimi',
      'ghana',
      'drogba',
      'eto',
    ].some((term) => text.includes(term));
  }

  private isAbusive(question: string) {
    const text = question.toLowerCase();
    return ['trash', 'idiot', 'stupid', 'hate'].some((term) =>
      text.includes(term),
    );
  }

  private cleanQuestion(question: string) {
    const trimmed = question.trim();
    return trimmed || 'Why do teams lose with more possession?';
  }

  private slug(value: string) {
    return `debate_${value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 48)}`;
  }
}
