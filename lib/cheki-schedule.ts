import { compareMembersByLastCheki } from "./archive-data.ts";
import type { MemberChekiStats, MemberRecord } from "./types.ts";
import { getFixedEventTeam, normalizeEventTeam, type EventTeam } from "./v2-helpers.ts";

export interface ChekiScheduleShow {
  id: string;
  date: string;
  time: string | null;
  title: string;
  lineup: string[];
  team: string | null;
}

const teamLabels: Record<Exclude<EventTeam, "ALL">, string> = { DREAM: "Team Dream", LOVE: "Team Love", PASSION: "Team Passion", TRAINEE: "Trainee" };

export function getChekiScheduleTeamLabel(title: string, recordedTeam: string | null) {
  const fixedTeam = getFixedEventTeam(title);
  const team = fixedTeam && fixedTeam !== "ALL" ? fixedTeam : normalizeEventTeam(recordedTeam);
  return team === "ALL" ? null : teamLabels[team];
}

type ComparisonMember = MemberRecord & MemberChekiStats;

export function getLineupComparison(lineup: string[], members: ComparisonMember[]) {
  const normalize = (name?: string | null) => name?.normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase();
  const matched = new Map<string, ComparisonMember>();
  const unmatched: string[] = [];

  for (const name of lineup) {
    const key = normalize(name);
    const fullNameMatches = members.filter((member) => normalize(member.full_name) === key);
    const candidates = fullNameMatches.length ? fullNameMatches : members.filter((member) => normalize(member.nickname) === key);
    if (candidates.length === 1) {
      matched.set(candidates[0].id, candidates[0]);
    } else {
      unmatched.push(name);
    }
  }

  return [
    ...[...matched.values()].sort(compareMembersByLastCheki),
    ...unmatched.map((name) => ({ id: `lineup:${name}`, full_name: name, nickname: null, lastShowEventTime: null, showEventCheki: null })),
  ];
}
