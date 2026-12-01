import { connection } from "next/server"
import AvailabilityDashboard from "@/components/AvailabilityDashboard"
import { getTeamMembers } from "@/lib/team"

export default async function HomePage() {
  // Availability is operational data, so every page request reads the latest
  // saved records rather than serving an old build-time snapshot.
  await connection()
  const members = await getTeamMembers()

  return <AvailabilityDashboard initialMembers={members} />
}
