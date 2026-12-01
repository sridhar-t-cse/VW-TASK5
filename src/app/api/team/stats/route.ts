import { getTeamMembers, getTeamStats } from "@/lib/team"

export const dynamic = "force-dynamic"

export async function GET() {
  try {
    return Response.json(getTeamStats(await getTeamMembers()))
  } catch {
    return Response.json(
      { error: "We couldn't load team statistics right now." },
      { status: 500 },
    )
  }
}
