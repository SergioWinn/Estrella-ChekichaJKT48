import { supabaseSelect } from "./supabase.ts";
import type {
  ChekichaRow,
  MemberHistoryEntry,
  MemberRecord,
  MemberChekiStats,
  MemberRelation,
  OverviewAssignment,
  OverviewLeaderboardEntry,
  OverviewSnapshot,
  TimelineEvent,
} from "./types.ts";
import { formatMonthLabel } from "./format.ts";
import { EVENT_TEAM_OPTIONS, getEffectiveEventTeam } from "./v2-helpers.ts";

const SPECIAL_EVENT_TYPES = new Set(["Birthday", "Graduation"]);

export function memberSortName(member: Pick<MemberRelation, "full_name" | "nickname">): string {
  return member.full_name || member.nickname || "";
}

export function relationToMember(value: MemberRelation | MemberRelation[] | null | undefined): MemberRelation {
  if (Array.isArray(value)) {
    return value[0] ?? {};
  }

  return value ?? {};
}

export function isShowEvent(eventType: string | null | undefined): boolean {
  return !SPECIAL_EVENT_TYPES.has(eventType ?? "");
}

export function getEventSeries(event: Pick<ChekichaRow, "event_series" | "event_name">): string {
  return (event.event_series || event.event_name || "").trim();
}

/* Chekicha ticket quota: 20 per Show slot, 40 per Birthday or Graduation session. A quota, not a count of
   cheki taken: tickets can go unused (forfeited, photo not saved, app issues). Pending slots still count.
   Each ticket is 30 seconds at a Show and 60 seconds at a Birthday or Graduation, so time is a quota too. */
export const TICKETS_PER_SHOW_SLOT = 20;
export const TICKETS_PER_SPECIAL_SESSION = 40;
export const SECONDS_PER_SHOW_TICKET = 30;
export const SECONDS_PER_SPECIAL_TICKET = 60;

/** The share of a session's quota that belongs to one member: the slots she filled. */
export function memberTicketQuota(row: Pick<ChekichaRow, "event_type" | "slot_mode" | "member_id_a" | "member_id_b">, memberId: string): number {
  if (!isShowEvent(row.event_type)) return row.member_id_a === memberId ? TICKETS_PER_SPECIAL_SESSION : 0;
  const slots = Number(row.member_id_a === memberId) + Number(row.slot_mode === 2 && row.member_id_b === memberId);
  return slots * TICKETS_PER_SHOW_SLOT;
}

/** A member's Chekicha time quota in seconds: her ticket quota at each session times that session's ticket length. */
export function memberChekiSeconds(row: Pick<ChekichaRow, "event_type" | "slot_mode" | "member_id_a" | "member_id_b">, memberId: string): number {
  return memberTicketQuota(row, memberId) * (isShowEvent(row.event_type) ? SECONDS_PER_SHOW_TICKET : SECONDS_PER_SPECIAL_TICKET);
}

/** "2 h 20 min", "40 min", "1 h": whole minutes, rounded down. */
export function formatChekiDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (!hours) return `${minutes} min`;
  return rest ? `${hours} h ${rest} min` : `${hours} h`;
}

export function countPendingSlots(rows: Pick<ChekichaRow, "member_id_a" | "member_id_b" | "slot_mode">[]): number {
  let pending = 0;

  for (const row of rows) {
    const slotMode = row.slot_mode || 1;
    if (!row.member_id_a) {
      pending += 1;
    }
    if (slotMode === 2 && !row.member_id_b) {
      pending += 1;
    }
  }

  return pending;
}

export function buildOverviewSnapshot(eventRows: ChekichaRow[], recentLimit = 6): OverviewSnapshot {
  let showEventSessions = 0;
  let birthdaySessions = 0;
  let graduationSessions = 0;
  let pendingSlots = 0;
  let latestShowEvent: Date | null = null;
  const assignments: (OverviewAssignment & { roulette_series: string })[] = [];
  const teamCounts = Object.fromEntries(EVENT_TEAM_OPTIONS.map((team) => [team, 0]));

  for (const row of eventRows) {
    const eventType = row.event_type;
    const rouletteSeries = (eventType || "Roulette") === "Roulette" ? getEventSeries(row).toLocaleLowerCase() : "";
    const slotMode = row.slot_mode || 1;
    const startTime = new Date(row.start_time);
    const eventTeam = getEffectiveEventTeam(row.event_name, eventType, row.event_team);

    if (eventType === "Birthday") {
      birthdaySessions += 1;
    } else if (eventType === "Graduation") {
      graduationSessions += 1;
    } else {
      showEventSessions += 1;
      teamCounts[eventTeam] += 1;
      if (!latestShowEvent || startTime > latestShowEvent) {
        latestShowEvent = startTime;
      }
    }

    const memberA = relationToMember(row.member_a);
    const memberB = relationToMember(row.member_b);

    if (!row.member_id_a) {
      pendingSlots += 1;
    } else if (isShowEvent(eventType)) {
      assignments.push({
        member_id: row.member_id_a || row.id || row.event_name || "unknown-a",
        nickname: memberA.nickname || "Unknown member",
        avatar_url: memberA.avatar_url,
        generasi: memberA.generasi,
        event_name: row.event_name || "Untitled event",
        event_team: eventTeam,
        event_type: eventType || "Roulette",
        roulette_series: rouletteSeries,
        full_name: memberA.full_name,
        start_time: row.start_time,
        start_dt: startTime,
        slot_key: "A",
      });
    }

    if (slotMode === 2) {
      if (!row.member_id_b) {
        pendingSlots += 1;
      } else if (isShowEvent(eventType)) {
        assignments.push({
          member_id: row.member_id_b || row.id || row.event_name || "unknown-b",
          nickname: memberB.nickname || "Unknown member",
          avatar_url: memberB.avatar_url,
          generasi: memberB.generasi,
          event_name: row.event_name || "Untitled event",
          event_team: eventTeam,
          event_type: eventType || "Roulette",
          roulette_series: rouletteSeries,
          full_name: memberB.full_name,
          start_time: row.start_time,
          start_dt: startTime,
          slot_key: "B",
        });
      }
    }
  }

  const leaderboardMap = new Map<string, Omit<OverviewLeaderboardEntry, "rank">>();
  for (const item of assignments) {
    const existing = leaderboardMap.get(item.member_id);
    if (!existing) {
      leaderboardMap.set(item.member_id, {
        member_id: item.member_id,
        nickname: item.nickname,
        avatar_url: item.avatar_url,
        generasi: item.generasi,
        full_name: item.full_name,
        count: 1,
        roulette_series: item.roulette_series ? [item.roulette_series] : [],
        last_seen: item.start_dt,
      });
      continue;
    }

    existing.count += 1;
    if (item.roulette_series && !existing.roulette_series.includes(item.roulette_series)) {
      existing.roulette_series.push(item.roulette_series);
    }
    if (item.start_dt > existing.last_seen) {
      existing.last_seen = item.start_dt;
      existing.avatar_url = item.avatar_url;
      existing.generasi = item.generasi;
      existing.full_name = item.full_name;
      existing.nickname = item.nickname;
    }
  }

  const leaderboard = Array.from(leaderboardMap.values())
    .toSorted((left, right) => {
      if (right.count !== left.count) {
        return right.count - left.count;
      }
      if (right.last_seen.getTime() !== left.last_seen.getTime()) {
        return right.last_seen.getTime() - left.last_seen.getTime();
      }
      return memberSortName(left).localeCompare(memberSortName(right));
    })
    .map((item) => ({ ...item, rank: 0 }));

  let lastCount: number | null = null;
  let lastRank = 0;
  leaderboard.forEach((item, index) => {
    if (item.count !== lastCount) {
      lastRank = index + 1;
      lastCount = item.count;
    }
    item.rank = lastRank;
  });

  const recentAssignments = assignments
    .toSorted((left, right) => right.start_dt.getTime() - left.start_dt.getTime())
    .slice(0, recentLimit);

  return {
    show_event_sessions: showEventSessions,
    birthday_sessions: birthdaySessions,
    graduation_sessions: graduationSessions,
    assigned_show_event_slots: assignments.length,
    pending_slots: pendingSlots,
    latest_show_event: latestShowEvent,
    leaderboard,
    recent_assignments: recentAssignments,
    team_counts: teamCounts,
  };
}

export function groupTimelineByMonth(events: TimelineEvent[]): Array<[string, TimelineEvent[]]> {
  const grouped = new Map<string, TimelineEvent[]>();

  for (const event of events) {
    const monthLabel = formatMonthLabel(event.start_time);
    const list = grouped.get(monthLabel) ?? [];
    list.push(event);
    grouped.set(monthLabel, list);
  }

  return Array.from(grouped.entries());
}

export function memberMatchesQuery(member: MemberRecord, query: string): boolean {
  const haystack = [
    member.nickname || "",
    member.full_name || "",
    member.status || "",
    String(member.generasi || ""),
  ]
    .join(" ")
    .toLowerCase();

  return haystack.includes(query.trim().toLowerCase());
}

export function buildMemberArchive(rows: MemberHistoryEntry[]) {
  const historyMap: Record<string, MemberHistoryEntry[]> = {};
  const showEventStatsMap: Record<string, MemberChekiStats> = {};
  const ticketQuotaMap: Record<string, number> = {};
  const chekiSecondsMap: Record<string, number> = {};

  for (const row of rows) {
    const memberIds = new Set([row.member_id_a, row.member_id_b].filter(Boolean) as string[]);
    for (const memberId of memberIds) {
      historyMap[memberId] ??= [];
      historyMap[memberId].push(row);
      ticketQuotaMap[memberId] = (ticketQuotaMap[memberId] ?? 0) + memberTicketQuota(row, memberId);
      chekiSecondsMap[memberId] = (chekiSecondsMap[memberId] ?? 0) + memberChekiSeconds(row, memberId);
      if (isShowEvent(row.event_type)) {
        const count = Number(row.member_id_a === memberId) + Number((row.slot_mode || 1) === 2 && row.member_id_b === memberId);
        if (!count) continue;
        const stats = showEventStatsMap[memberId] ??= { showEventCheki: 0, lastShowEventTime: null };
        stats.showEventCheki += count;
        const timestamp = Date.parse(row.start_time);
        if (Number.isFinite(timestamp) && (!stats.lastShowEventTime || timestamp > Date.parse(stats.lastShowEventTime))) {
          stats.lastShowEventTime = row.start_time;
        }
      }
    }
  }

  const totalMap: Record<string, number> = {};
  const limitedHistoryMap: Record<string, MemberHistoryEntry[]> = {};
  for (const [memberId, memberRows] of Object.entries(historyMap)) {
    totalMap[memberId] = memberRows.length;
    limitedHistoryMap[memberId] = memberRows.slice(0, 12);
  }

  return { limitedHistoryMap, totalMap, showEventStatsMap, ticketQuotaMap, chekiSecondsMap };
}

export function getMemberChekiSummary(
  member: MemberChekiStats & { totalCheki: number; history: MemberHistoryEntry[] },
  showEventOnly: boolean,
) {
  return showEventOnly
    ? { count: member.showEventCheki, lastTime: member.lastShowEventTime }
    : { count: member.totalCheki, lastTime: member.history[0]?.start_time ?? null };
}

export function compareMembersByLastCheki(left: MemberRecord & MemberChekiStats, right: MemberRecord & MemberChekiStats): number {
  if (!left.lastShowEventTime && right.lastShowEventTime) return -1;
  if (left.lastShowEventTime && !right.lastShowEventTime) return 1;
  const dateOrder = left.lastShowEventTime && right.lastShowEventTime
    ? Date.parse(left.lastShowEventTime) - Date.parse(right.lastShowEventTime)
    : 0;
  return dateOrder || memberSortName(left).localeCompare(memberSortName(right));
}

export async function loadOverviewRows(): Promise<ChekichaRow[]> {
  return supabaseSelect<ChekichaRow>(
    "chekicha",
    "id,event_type,event_team,event_name,start_time,slot_mode,member_id_a,member_id_b,member_a:member_id_a(full_name,nickname,avatar_url,generasi),member_b:member_id_b(full_name,nickname,avatar_url,generasi)",
  );
}

export async function loadTimelineRows(): Promise<TimelineEvent[]> {
  return supabaseSelect<TimelineEvent>(
    "chekicha",
    "id,start_time,end_time,event_name,event_series,event_team,event_type,event_image_url,slot_mode,member_id_a,member_id_b,member_a:member_id_a(full_name,nickname,avatar_url,status),member_b:member_id_b(full_name,nickname,avatar_url,status)",
    { orderBy: "start_time", orderDirection: "desc" },
  );
}

export async function loadMembers(): Promise<MemberRecord[]> {
  return supabaseSelect<MemberRecord>(
    "members",
    "id,nickname,full_name,status,generasi,avatar_url",
    { orderBy: "full_name", orderDirection: "asc" },
  );
}

export async function loadMemberArchiveRows(): Promise<MemberHistoryEntry[]> {
  return supabaseSelect<MemberHistoryEntry>(
    "chekicha",
    "id,event_name,event_series,event_team,event_type,start_time,event_image_url,slot_mode,member_id_a,member_id_b,member_a:member_id_a(full_name,nickname,avatar_url,generasi),member_b:member_id_b(full_name,nickname,avatar_url,generasi)",
    { orderBy: "start_time", orderDirection: "desc" },
  );
}
