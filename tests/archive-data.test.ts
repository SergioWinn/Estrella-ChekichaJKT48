import test from "node:test";
import assert from "node:assert/strict";

import { buildMemberArchive, buildOverviewSnapshot, compareMembersByLastCheki, formatChekiDuration, getMemberChekiSummary, memberChekiSeconds, memberSortName, memberTicketQuota } from "../lib/archive-data.ts";

test("buildOverviewSnapshot counts sessions, pending slots, ranks ties, and limits recent assignments", () => {
  const rows = [
    {
      id: "evt-1",
      event_name: "Show Alpha",
      event_type: "Roulette",
      start_time: "2026-07-07T10:00:00+07:00",
      slot_mode: 2,
      member_id_a: "michi",
      member_id_b: "grace",
      member_a: { nickname: "Michie", avatar_url: "a.jpg", generasi: 10 },
      member_b: { nickname: "Gracie", avatar_url: "b.jpg", generasi: 11 },
    },
    {
      id: "evt-2",
      event_name: "Birthday Gala",
      event_type: "Birthday",
      start_time: "2026-07-06T10:00:00+07:00",
      slot_mode: 1,
      member_id_a: "fritzy",
      member_id_b: null,
      member_a: { nickname: "Fritzy", avatar_url: "c.jpg", generasi: 12 },
      member_b: null,
    },
    {
      id: "evt-3",
      event_name: "Show Beta",
      event_type: "Roulette",
      start_time: "2026-07-05T09:00:00+07:00",
      slot_mode: 2,
      member_id_a: "grace",
      member_id_b: null,
      member_a: { nickname: "Gracie", avatar_url: "b2.jpg", generasi: 11 },
      member_b: null,
    },
    {
      id: "evt-4",
      event_name: "Graduation Night",
      event_type: "Graduation",
      start_time: "2026-07-04T09:00:00+07:00",
      slot_mode: 1,
      member_id_a: null,
      member_id_b: null,
      member_a: null,
      member_b: null,
    },
    {
      id: "evt-5",
      event_name: "Show Gamma",
      event_type: "Roulette",
      start_time: "2026-07-03T09:00:00+07:00",
      slot_mode: 1,
      member_id_a: "michi",
      member_id_b: null,
      member_a: { nickname: "Michie", avatar_url: "a2.jpg", generasi: 10 },
      member_b: null,
    },
    {
      id: "evt-6",
      event_name: "Show Delta",
      event_type: "Roulette",
      start_time: "2026-07-02T09:00:00+07:00",
      slot_mode: 1,
      member_id_a: "fritzy",
      member_id_b: null,
      member_a: { nickname: "Fritzy", avatar_url: "c2.jpg", generasi: 12 },
      member_b: null,
    },
    {
      id: "evt-7",
      event_name: "Show Epsilon",
      event_type: "Roulette",
      start_time: "2026-07-01T09:00:00+07:00",
      slot_mode: 1,
      member_id_a: "fritzy",
      member_id_b: null,
      member_a: { nickname: "Fritzy", avatar_url: "c3.jpg", generasi: 12 },
      member_b: null,
    },
    {
      id: "evt-8",
      event_name: "Show Zeta",
      event_type: "Roulette",
      start_time: "2026-06-30T09:00:00+07:00",
      slot_mode: 1,
      member_id_a: "guest",
      member_id_b: null,
      member_a: { nickname: "Guest", avatar_url: null, generasi: null },
      member_b: null,
    },
    {
      id: "evt-9",
      event_name: "Show Eta",
      event_type: "Roulette",
      start_time: "2026-06-29T09:00:00+07:00",
      slot_mode: 1,
      member_id_a: "late",
      member_id_b: null,
      member_a: { nickname: "Late", avatar_url: null, generasi: null },
      member_b: null,
    },
  ];

  const snapshot = buildOverviewSnapshot(rows, 6);

  assert.equal(snapshot.show_event_sessions, 7);
  assert.equal(snapshot.birthday_sessions, 1);
  assert.equal(snapshot.graduation_sessions, 1);
  assert.equal(snapshot.assigned_show_event_slots, 8);
  assert.deepEqual(snapshot.team_counts, { ALL: 7, LOVE: 0, DREAM: 0, PASSION: 0, TRAINEE: 0 });
  assert.equal(snapshot.pending_slots, 2);
  assert.deepEqual(
    snapshot.leaderboard.map((row) => ({
      nickname: row.nickname,
      count: row.count,
      rank: row.rank,
    })),
    [
      { nickname: "Gracie", count: 2, rank: 1 },
      { nickname: "Michie", count: 2, rank: 1 },
      { nickname: "Fritzy", count: 2, rank: 1 },
      { nickname: "Guest", count: 1, rank: 4 },
      { nickname: "Late", count: 1, rank: 4 },
    ],
  );
  assert.equal(snapshot.recent_assignments.length, 6);
  assert.deepEqual(
    snapshot.recent_assignments.map((row) => row.event_name),
    ["Show Alpha", "Show Alpha", "Show Beta", "Show Gamma", "Show Delta", "Show Epsilon"],
  );
});

test("buildMemberArchive groups duplicate slots once per event and caps recent history at 12", () => {
  const rows = [
    {
      id: "evt-13",
      event_name: "Newest",
      event_type: "Roulette",
      start_time: "2026-07-13T09:00:00+07:00",
      slot_mode: 2,
      member_id_a: "double",
      member_id_b: "double",
    },
    ...Array.from({ length: 12 }, (_, index) => ({
      id: `evt-${12 - index}`,
      event_name: `Event ${12 - index}`,
      event_type: "Roulette",
      start_time: `2026-07-${String(12 - index).padStart(2, "0")}T09:00:00+07:00`,
      slot_mode: 1,
      member_id_a: "double",
      member_id_b: null,
    })),
  ];

  const { limitedHistoryMap, totalMap } = buildMemberArchive(rows);

  assert.equal(totalMap.double, 13);
  assert.equal(limitedHistoryMap.double.length, 12);
  assert.equal(limitedHistoryMap.double[0].event_name, "Newest");
  assert.equal(limitedHistoryMap.double.at(-1)?.event_name, "Event 2");
});


test("member ranking counts both show slots and excludes members with only special events", () => {
  const rows = [
    { id: "show", start_time: "2026-10-10T10:00:00+07:00", event_type: "Roulette", event_name: "Show A", event_series: " Series A ", slot_mode: 2, member_id_a: "member", member_id_b: "member" },
    { id: "older-show", start_time: "2026-09-01T10:00:00+07:00", event_name: "Legacy Show", slot_mode: 2, member_id_a: "other-member", member_id_b: "member" },
    { id: "other-show", start_time: "2026-10-09T11:00:00+07:00", event_type: "Special Show", member_id_a: "member" },
    { id: "birthday", start_time: "2026-10-09T10:00:00+07:00", event_type: "Birthday", member_id_a: "member" },
    { id: "graduation", start_time: "2026-10-08T10:00:00+07:00", event_type: "Graduation", member_id_a: "graduation-only" },
    { id: "other-birthday", start_time: "2026-10-07T10:00:00+07:00", event_type: "Birthday", member_id_a: "birthday-only" },
  ];
  const { leaderboard } = buildOverviewSnapshot(rows);
  assert.deepEqual(leaderboard.map(({ member_id, count, rank, roulette_series }) => ({ member_id, count, rank, roulette_series })), [
    { member_id: "member", count: 4, rank: 1, roulette_series: ["series a", "legacy show"] },
    { member_id: "other-member", count: 1, rank: 2, roulette_series: ["legacy show"] },
  ]);
  assert.equal(buildMemberArchive(rows).totalMap.member, 4);
});

test("show/event comparison counts active slots and finds latest dates without special events or history limits", () => {
  const rows = [
    { id: "old", start_time: "2026-01-01T12:00:00+07:00", event_type: "Roulette", member_id_a: "a" },
    { id: "birthday", start_time: "2026-10-11T12:00:00+07:00", event_type: "Birthday", member_id_a: "a" },
    { id: "graduation", start_time: "2026-10-10T12:00:00+07:00", event_type: "Graduation", member_id_a: "special-only" },
    { id: "double", start_time: "2026-02-01T12:00:00+07:00", event_type: "Roulette", slot_mode: 2, member_id_a: "a", member_id_b: "a" },
    { id: "earlier", start_time: "2026-01-30T12:00:00+07:00", event_type: "Roulette", slot_mode: 1, member_id_a: "a", member_id_b: "inactive-slot" },
    { id: "bad-date", start_time: "invalid", event_type: "Roulette", member_id_a: "a" },
    ...Array.from({ length: 13 }, (_, index) => ({ id: `history-${index}`, start_time: "2026-01-02T12:00:00+07:00", event_type: "Roulette", member_id_a: "b" })),
  ];
  const { showEventStatsMap, limitedHistoryMap } = buildMemberArchive(rows);
  assert.deepEqual(showEventStatsMap.a, { showEventCheki: 5, lastShowEventTime: "2026-02-01T12:00:00+07:00" });
  assert.equal(showEventStatsMap.b.showEventCheki, 13);
  assert.equal(limitedHistoryMap.b.length, 12);
  assert.equal(showEventStatsMap["special-only"], undefined);
  assert.equal(showEventStatsMap["inactive-slot"], undefined);
});

test("member card summaries switch counts and last dates without relying on limited special-event history", () => {
  const member = {
    totalCheki: 14,
    history: Array.from({ length: 12 }, (_, index) => ({ id: `birthday-${index}`, event_type: "Birthday", start_time: "2026-10-11T12:00:00+07:00" })),
    showEventCheki: 3,
    lastShowEventTime: "2026-01-01T12:00:00+07:00",
  };
  assert.deepEqual(getMemberChekiSummary(member, false), { count: 14, lastTime: "2026-10-11T12:00:00+07:00" });
  assert.deepEqual(getMemberChekiSummary(member, true), { count: 3, lastTime: member.lastShowEventTime });
  const unrecorded = { totalCheki: 0, history: [], showEventCheki: 0, lastShowEventTime: null };
  assert.deepEqual(getMemberChekiSummary(unrecorded, false), { count: 0, lastTime: null });
  assert.deepEqual(getMemberChekiSummary({ ...member, showEventCheki: 0, lastShowEventTime: null }, true), { count: 0, lastTime: null });
});

test("longest-since-chekicha sort puts unrecorded members first, dates ascending and tied names alphabetically", () => {
  const members = [
    { id: "recent", nickname: "Recent", showEventCheki: 1, lastShowEventTime: "2026-10-01T12:00:00+07:00" },
    { id: "old-b", nickname: "B", showEventCheki: 2, lastShowEventTime: "2026-01-01T05:00:00Z" },
    { id: "never-z", nickname: "Z", showEventCheki: 0, lastShowEventTime: null },
    { id: "old-a", nickname: "A", showEventCheki: 3, lastShowEventTime: "2026-01-01T12:00:00+07:00" },
    { id: "never-a", nickname: "A", showEventCheki: 0, lastShowEventTime: null },
  ];
  assert.deepEqual(members.toSorted(compareMembersByLastCheki).map((member) => member.id), ["never-a", "never-z", "old-a", "old-b", "recent"]);
  assert.equal(members[0].id, "recent");
});

test("member lists and comparison ties use full names before nicknames", () => {
  const members = [
    { id: "a", nickname: "Zee", full_name: "Alya Rahma", showEventCheki: 1, lastShowEventTime: "2026-01-01T12:00:00+07:00" },
    { id: "b", nickname: "Ayu", full_name: "Zahra Putri", showEventCheki: 1, lastShowEventTime: "2026-01-01T12:00:00+07:00" },
  ];
  assert.deepEqual(members.toSorted((left, right) => memberSortName(left).localeCompare(memberSortName(right))).map((member) => member.id), ["a", "b"]);
  assert.deepEqual(members.toSorted(compareMembersByLastCheki).map((member) => member.id), ["a", "b"]);
});

test("a member's ticket quota counts only the slots she filled", () => {
  const show = { event_type: "Roulette", slot_mode: 2, member_id_a: "michi", member_id_b: "grace" };
  assert.equal(memberTicketQuota(show, "michi"), 20);
  assert.equal(memberTicketQuota({ ...show, member_id_b: "michi" }, "michi"), 40);
  assert.equal(memberTicketQuota({ ...show, slot_mode: 1, member_id_b: "michi" }, "michi"), 20);
  assert.equal(memberTicketQuota(show, "alya"), 0);
  assert.equal(memberTicketQuota({ event_type: "Birthday", slot_mode: 1, member_id_a: "alya", member_id_b: null }, "alya"), 40);

  const { ticketQuotaMap } = buildMemberArchive([
    { id: "1", start_time: "2026-07-01T10:00:00+07:00", ...show },
    { id: "2", start_time: "2026-07-02T10:00:00+07:00", event_type: "Birthday", slot_mode: 1, member_id_a: "michi", member_id_b: null },
  ]);
  assert.deepEqual(ticketQuotaMap, { michi: 60, grace: 20 });
});

test("cheki time is 30 seconds per show ticket and 60 per birthday or graduation ticket", () => {
  const show = { event_type: "Roulette", slot_mode: 2, member_id_a: "michi", member_id_b: "michi" };
  assert.equal(memberChekiSeconds(show, "michi"), 40 * 30);
  assert.equal(memberChekiSeconds({ event_type: "Graduation", slot_mode: 1, member_id_a: "michi", member_id_b: null }, "michi"), 40 * 60);
  assert.equal(memberChekiSeconds(show, "grace"), 0);

  const { chekiSecondsMap } = buildMemberArchive([
    { id: "1", start_time: "2026-07-01T10:00:00+07:00", event_type: "Roulette", slot_mode: 1, member_id_a: "michi", member_id_b: null },
    { id: "2", start_time: "2026-07-02T10:00:00+07:00", event_type: "Birthday", slot_mode: 1, member_id_a: "michi", member_id_b: null },
  ]);
  assert.equal(chekiSecondsMap.michi, 10 * 60 + 40 * 60);

  assert.equal(formatChekiDuration(0), "0 min");
  assert.equal(formatChekiDuration(40 * 60), "40 min");
  assert.equal(formatChekiDuration(60 * 60), "1 h");
  assert.equal(formatChekiDuration(140 * 60 + 30), "2 h 20 min");
});
