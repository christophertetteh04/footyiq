import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

/**
 * Seeds the same two real, verified matches used throughout planning
 * (Arsenal 4-1 Girona pre-season friendly, Medeama 5-2 Heart of Lions GPL
 * title decider) — real results, not invented, so that once you run
 * `POST /matches/:id/generate-insight` against a seeded match, you're
 * testing the Explainer against ground truth you can check yourself.
 */
async function main() {
  const girona = await prisma.team.upsert({
    where: { provider_providerTeamId: { provider: "manual_seed", providerTeamId: "girona" } },
    update: {},
    create: { provider: "manual_seed", providerTeamId: "girona", name: "Girona" },
  });
  const arsenal = await prisma.team.upsert({
    where: { provider_providerTeamId: { provider: "manual_seed", providerTeamId: "arsenal" } },
    update: {},
    create: { provider: "manual_seed", providerTeamId: "arsenal", name: "Arsenal" },
  });
  const medeama = await prisma.team.upsert({
    where: { provider_providerTeamId: { provider: "manual_seed", providerTeamId: "medeama" } },
    update: {},
    create: { provider: "manual_seed", providerTeamId: "medeama", name: "Medeama SC" },
  });
  const heartOfLions = await prisma.team.upsert({
    where: { provider_providerTeamId: { provider: "manual_seed", providerTeamId: "heart_of_lions" } },
    update: {},
    create: { provider: "manual_seed", providerTeamId: "heart_of_lions", name: "Heart of Lions" },
  });

  const arsenalMatch = await prisma.match.upsert({
    where: { provider_providerFixtureId: { provider: "manual_seed", providerFixtureId: "girona_arsenal_20260801" } },
    update: {},
    create: {
      provider: "manual_seed",
      providerFixtureId: "girona_arsenal_20260801",
      competition: "Pre-season friendly",
      isCompetitive: false,
      status: "FINISHED",
      kickoff: new Date("2026-08-01T18:00:00Z"),
      homeTeamId: girona.id,
      awayTeamId: arsenal.id,
      homeScore: 1,
      awayScore: 4,
      events: {
        create: [
          { teamId: arsenal.id, minute: 16, type: "goal", playerName: "Kai Havertz" },
          { teamId: arsenal.id, minute: 39, type: "goal", playerName: "Christos Tzolis" },
          { teamId: girona.id, minute: 50, type: "goal", playerName: "Arnau Martinez" },
          { teamId: arsenal.id, minute: 53, type: "goal", playerName: "Max Dowman" },
          { teamId: arsenal.id, minute: 55, type: "goal", playerName: "Gabriel Jesus" },
          { teamId: arsenal.id, minute: 62, type: "substitution", playerName: null, detail: "Mass substitutions" },
        ],
      },
      // NOTE: no MatchStatistic rows for this one on purpose — the real
      // reporting we verified didn't include possession/xG for this
      // friendly, so the seed reflects that gap rather than papering
      // over it. This match should score "Basic" confidence.
    },
  });

  const medeamaMatch = await prisma.match.upsert({
    where: {
      provider_providerFixtureId: { provider: "manual_seed", providerFixtureId: "medeama_hol_20260517" },
    },
    update: {},
    create: {
      provider: "manual_seed",
      providerFixtureId: "medeama_hol_20260517",
      competition: "Ghana Premier League — Title decider",
      isCompetitive: true,
      status: "FINISHED",
      kickoff: new Date("2026-05-17T15:00:00Z"),
      homeTeamId: medeama.id,
      awayTeamId: heartOfLions.id,
      homeScore: 5,
      awayScore: 2,
      events: {
        create: [
          { teamId: medeama.id, minute: 18, type: "goal", playerName: "Kelvin Obeng" },
          { teamId: medeama.id, minute: 44, type: "goal", playerName: "Kelvin Obeng" },
          { teamId: heartOfLions.id, minute: 51, type: "goal", playerName: null },
          { teamId: medeama.id, minute: 60, type: "goal", playerName: "Derrick Fordjour" },
          { teamId: medeama.id, minute: 70, type: "goal", playerName: "Prince Owusu" },
          { teamId: heartOfLions.id, minute: 82, type: "goal", playerName: "Etse Dogli", detail: "penalty" },
        ],
      },
    },
  });

  console.log("Seeded matches:", { arsenalMatch: arsenalMatch.id, medeamaMatch: medeamaMatch.id });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
