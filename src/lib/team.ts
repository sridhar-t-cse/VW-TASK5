import config from "@payload-config"
import { getPayload } from "payload"

export type TeamMemberView = {
  id: string
  name: string
  email: string
  role: string
  available: boolean
  createdAt: string
}

export async function getTeamMembers(): Promise<TeamMemberView[]> {
  const payload = await getPayload({ config })
  const result = await payload.find({
    collection: "team-members",
    overrideAccess: false,
    depth: 0,
    limit: 100,
    sort: "name",
  })

  return result.docs.map((member) => ({
    id: String(member.id),
    name: member.name,
    email: member.email,
    role: member.role,
    available: Boolean(member.available),
    createdAt: member.createdAt,
  }))
}

export function getTeamStats(members: TeamMemberView[]) {
  const available = members.filter((member) => member.available).length

  return {
    total: members.length,
    available,
    unavailable: members.length - available,
  }
}
