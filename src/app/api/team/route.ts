import { getTeamMembers } from "@/lib/team"

export const dynamic = "force-dynamic"

export async function GET() {
  try {
    return Response.json(await getTeamMembers())
  } catch {
    return Response.json(
      { error: "We couldn't load the team right now." },
      { status: 500 },
    )
  }
}
