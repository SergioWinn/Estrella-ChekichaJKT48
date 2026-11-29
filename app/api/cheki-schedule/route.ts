import { getChekiScheduleTeamLabel, type ChekiScheduleShow } from "@/lib/cheki-schedule.ts";
import { createAdminSupabaseClient } from "@/lib/supabase-admin.ts";

interface CachedShow {
  id: string;
  show_date: string;
  show_time: string | null;
  title: string;
  lineup: string[];
  team: string | null;
}

export async function GET() {
  try {
    const { data, error } = await createAdminSupabaseClient().rpc("read_cheki_lineup_cache");
    if (error) throw error;
    if (!data) return Response.json({ error: "The schedule cache is waiting for its first sync." }, { status: 503 });

    if (!Array.isArray(data)) throw new Error("Invalid Cheki lineup cache");
    const shows: ChekiScheduleShow[] = (data as CachedShow[]).map((show) => ({
      id: show.id,
      date: show.show_date,
      time: show.show_time,
      title: show.title,
      lineup: show.lineup,
      team: getChekiScheduleTeamLabel(show.title, show.team),
    }));
    return Response.json(shows, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Could not read the Cheki lineup cache", error);
    return Response.json({ error: "Could not load upcoming shows." }, { status: 502 });
  }
}
