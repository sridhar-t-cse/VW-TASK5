import config from "@payload-config"
import { getPayload } from "payload"

export async function PATCH(
  request: Request,
  context: RouteContext<"/api/team/[id]/availability">,
) {
  const { id } = await context.params

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 })
  }

  if (
    typeof body !== "object" ||
    body === null ||
    !("available" in body) ||
    typeof body.available !== "boolean"
  ) {
    return Response.json(
      { error: "The available field must be true or false." },
      { status: 400 },
    )
  }

  try {
    const payload = await getPayload({ config })
    const member = await payload.update({
      collection: "team-members",
      id,
      overrideAccess: false,
      data: { available: body.available },
    })

    return Response.json({
      id: String(member.id),
      name: member.name,
      email: member.email,
      role: member.role,
      available: Boolean(member.available),
      createdAt: member.createdAt,
    })
  } catch (error) {
    const status =
      typeof error === "object" &&
      error !== null &&
      "status" in error &&
      error.status === 404
        ? 404
        : 500

    return Response.json(
      {
        error:
          status === 404
            ? "That team member does not exist."
            : "We couldn't save this availability change.",
      },
      { status },
    )
  }
}
