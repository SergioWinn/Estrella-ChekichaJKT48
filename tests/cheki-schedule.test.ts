import assert from "node:assert/strict";
import { test } from "node:test";

import { getChekiScheduleTeamLabel, getLineupComparison } from "../lib/cheki-schedule.ts";

test("labels fixed-team setlists and uses the recorded team for shared setlists", () => {
  assert.equal(getChekiScheduleTeamLabel("KIRA-KIRA GIRLS", null), "Trainee");
  assert.equal(getChekiScheduleTeamLabel("Cara Meminum Ramune", "DREAM"), "Team Dream");
  assert.equal(getChekiScheduleTeamLabel("Cara Meminum Ramune", "LOVE"), "Team Love");
  assert.equal(getChekiScheduleTeamLabel("Cara Meminum Ramune", null), null);
});

test("compares only the selected lineup and keeps ambiguous or missing members visible", () => {
  const members = [
    { id: "first", full_name: "Adeline Wijaya", nickname: "Adeline", showEventCheki: 3, lastShowEventTime: "2026-11-30T12:00:00Z" },
    { id: "second", full_name: "Marsha Lenathea", nickname: "Marsha", showEventCheki: 0, lastShowEventTime: null },
    { id: "outside", full_name: "Another Member", nickname: "Adeline", showEventCheki: 8, lastShowEventTime: "2026-11-29T12:00:00Z" },
  ];

  const comparison = getLineupComparison(["  ADELINE   WIJAYA", "Marsha", "Adeline", "New Member", "Marsha Lenathea"], members);
  assert.deepEqual(comparison.map((member) => [member.id, member.showEventCheki]), [
    ["second", 0],
    ["first", 3],
    ["lineup:Adeline", null],
    ["lineup:New Member", null],
  ]);
});
