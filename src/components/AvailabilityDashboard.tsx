"use client"

import { useMemo, useState } from "react"
import type { TeamMemberView } from "@/lib/team"

type Filter = "all" | "available" | "unavailable"

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()
}

function Icon({
  name,
  className = "h-5 w-5",
}: {
  name: "check" | "clock" | "search" | "users" | "x"
  className?: string
}) {
  const paths = {
    check: <path d="m5 12 4 4L19 6" />,
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </>
    ),
    users: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </>
    ),
    x: <path d="m7 7 10 10M17 7 7 17" />,
  }

  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  )
}

export default function AvailabilityDashboard({
  initialMembers,
}: {
  initialMembers: TeamMemberView[]
}) {
  const [members, setMembers] = useState(initialMembers)
  const [filter, setFilter] = useState<Filter>("all")
  const [query, setQuery] = useState("")
  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set())
  const [error, setError] = useState("")

  const stats = useMemo(() => {
    const available = members.filter((member) => member.available).length
    return {
      total: members.length,
      available,
      unavailable: members.length - available,
    }
  }, [members])

  const visibleMembers = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()

    return members.filter((member) => {
      const matchesFilter =
        filter === "all" ||
        (filter === "available" && member.available) ||
        (filter === "unavailable" && !member.available)
      const matchesQuery =
        !normalizedQuery ||
        member.name.toLowerCase().includes(normalizedQuery) ||
        member.role.toLowerCase().includes(normalizedQuery)

      return matchesFilter && matchesQuery
    })
  }, [filter, members, query])

  // Optimistically updates the row, saves through the API, and restores the
  // previous value if the server rejects the request.
  async function toggleAvailability(member: TeamMemberView) {
    if (pendingIds.has(member.id)) return

    const nextAvailable = !member.available
    setError("")
    setPendingIds((current) => new Set(current).add(member.id))
    setMembers((current) =>
      current.map((item) =>
        item.id === member.id ? { ...item, available: nextAvailable } : item,
      ),
    )

    try {
      const response = await fetch(`/api/team/${member.id}/availability`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ available: nextAvailable }),
      })
      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || "The update could not be saved.")
      }

      setMembers((current) =>
        current.map((item) => (item.id === member.id ? result : item)),
      )
    } catch (caughtError) {
      setMembers((current) =>
        current.map((item) =>
          item.id === member.id ? { ...item, available: member.available } : item,
        ),
      )
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "The update could not be saved.",
      )
    } finally {
      setPendingIds((current) => {
        const next = new Set(current)
        next.delete(member.id)
        return next
      })
    }
  }

  const filters: { id: Filter; label: string }[] = [
    { id: "all", label: "All members" },
    { id: "available", label: "Available" },
    { id: "unavailable", label: "Unavailable" },
  ]

  return (
    <main className="min-h-screen bg-[#f6f7f9] text-[#16211b]">
      <header className="border-b border-[#dfe4e1] bg-white">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-4 sm:px-8 lg:px-12">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#193f2b] text-white shadow-sm">
              <Icon name="users" className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[15px] font-semibold tracking-[-0.01em]">TeamFlow</p>
              <p className="text-xs text-[#7d8781]">People & availability</p>
            </div>
          </div>
          <div className="hidden items-center gap-2 rounded-full border border-[#dce3df] bg-[#f8faf9] px-3 py-1.5 text-xs font-medium text-[#526159] sm:flex">
            <span className="h-2 w-2 rounded-full bg-[#37a568]" />
            Live workspace
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1440px] px-5 py-8 sm:px-8 sm:py-10 lg:px-12 lg:py-12">
        <section className="mb-9">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#4f7e63]">
            Team overview
          </p>
          <h1 className="max-w-3xl text-3xl font-semibold tracking-[-0.04em] text-[#13251a] sm:text-4xl lg:text-[46px] lg:leading-[1.08]">
            Know who&apos;s available, at a glance.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-[#66736c] sm:text-base">
            Keep your team aligned with a clear, up-to-date view of everyone&apos;s
            current availability.
          </p>
        </section>

        <section aria-label="Team statistics" className="grid gap-4 sm:grid-cols-3">
          {[
            {
              label: "Total members",
              value: stats.total,
              icon: "users" as const,
              tone: "bg-[#edf1ef] text-[#41564a]",
            },
            {
              label: "Available",
              value: stats.available,
              icon: "check" as const,
              tone: "bg-[#e5f5eb] text-[#248050]",
            },
            {
              label: "Unavailable",
              value: stats.unavailable,
              icon: "clock" as const,
              tone: "bg-[#f3eeea] text-[#8b5c46]",
            },
          ].map((stat) => (
            <article
              key={stat.label}
              className="rounded-2xl border border-[#e1e5e2] bg-white p-5 shadow-[0_1px_2px_rgba(20,40,28,0.03)] sm:p-6"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-[#738078]">{stat.label}</p>
                  <p className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-[#1d2b23]">
                    {stat.value}
                  </p>
                </div>
                <div className={`grid h-10 w-10 place-items-center rounded-xl ${stat.tone}`}>
                  <Icon name={stat.icon} className="h-5 w-5" />
                </div>
              </div>
            </article>
          ))}
        </section>

        <section className="mt-8 overflow-hidden rounded-2xl border border-[#dfe4e1] bg-white shadow-[0_8px_28px_rgba(29,48,37,0.05)]">
          <div className="border-b border-[#e5e9e6] px-5 py-5 sm:px-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="text-lg font-semibold tracking-[-0.02em]">Team members</h2>
                <p className="mt-1 text-sm text-[#7a867f]">
                  Search, filter, and update availability.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <label className="relative block">
                  <span className="sr-only">Search by name or role</span>
                  <Icon
                    name="search"
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#849087]"
                  />
                  <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search name or role..."
                    className="h-10 w-full rounded-xl border border-[#dbe1dd] bg-[#fafbfa] pl-10 pr-10 text-sm outline-none transition placeholder:text-[#9aa39e] focus:border-[#679078] focus:ring-3 focus:ring-[#dfece4] sm:w-64"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery("")}
                      aria-label="Clear search"
                      className="absolute right-2.5 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-md text-[#89938d] hover:bg-[#edf1ee] hover:text-[#34453b]"
                    >
                      <Icon name="x" className="h-3.5 w-3.5" />
                    </button>
                  )}
                </label>
                <div className="flex rounded-xl bg-[#f0f3f1] p-1">
                  {filters.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setFilter(item.id)}
                      className={`rounded-lg px-3 py-2 text-xs font-semibold transition sm:px-4 ${
                        filter === item.id
                          ? "bg-white text-[#244332] shadow-sm"
                          : "text-[#77827c] hover:text-[#334a3d]"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mx-5 mt-5 flex items-center gap-3 rounded-xl border border-[#f0d0c7] bg-[#fff7f4] px-4 py-3 text-sm text-[#914d3b] sm:mx-6"
            >
              <Icon name="x" className="h-4 w-4 shrink-0" />
              <span>{error}</span>
              <button
                type="button"
                onClick={() => setError("")}
                className="ml-auto text-xs font-semibold underline underline-offset-2"
              >
                Dismiss
              </button>
            </div>
          )}

          <div className="hidden grid-cols-[1.5fr_1fr_1fr_auto] gap-5 border-b border-[#edf0ee] bg-[#fbfcfb] px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8a948e] md:grid">
            <span>Member</span>
            <span>Role</span>
            <span>Status</span>
            <span className="w-12 text-center">Toggle</span>
          </div>

          <div className="divide-y divide-[#ebefec]">
            {visibleMembers.map((member, index) => {
              const isPending = pendingIds.has(member.id)
              const avatarTones = [
                "bg-[#dcebe2] text-[#2e6847]",
                "bg-[#e7e3f2] text-[#615782]",
                "bg-[#f3e5da] text-[#865d42]",
                "bg-[#dfe9f1] text-[#42657f]",
              ]

              return (
                <article
                  key={member.id}
                  className="grid gap-4 px-5 py-5 transition hover:bg-[#fbfcfb] md:grid-cols-[1.5fr_1fr_1fr_auto] md:items-center md:gap-5 md:px-6"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <div
                      className={`grid h-11 w-11 shrink-0 place-items-center rounded-full text-sm font-bold ${avatarTones[index % avatarTones.length]}`}
                    >
                      {initials(member.name)}
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-semibold text-[#26362d]">
                        {member.name}
                      </h3>
                      <a
                        href={`mailto:${member.email}`}
                        className="mt-1 block truncate text-xs text-[#818c85] hover:text-[#386b4d] hover:underline"
                      >
                        {member.email}
                      </a>
                    </div>
                  </div>
                  <p className="text-sm text-[#5f6d65]">{member.role}</p>
                  <div>
                    <span
                      className={`inline-flex items-center gap-2 rounded-full px-2.5 py-1.5 text-xs font-semibold ${
                        member.available
                          ? "bg-[#e7f6ec] text-[#267c4e]"
                          : "bg-[#f0f1f0] text-[#6f7873]"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          member.available ? "bg-[#39a96b]" : "bg-[#949d98]"
                        }`}
                      />
                      {member.available ? "Available" : "Unavailable"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between md:justify-center">
                    <span className="text-xs font-medium text-[#7b8680] md:hidden">
                      Update availability
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={member.available}
                      aria-label={`Set ${member.name} ${
                        member.available ? "unavailable" : "available"
                      }`}
                      disabled={isPending}
                      onClick={() => toggleAvailability(member)}
                      className={`relative h-7 w-12 rounded-full transition duration-200 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#bdd9c8] disabled:cursor-wait disabled:opacity-60 ${
                        member.available ? "bg-[#369c62]" : "bg-[#c9cfcb]"
                      }`}
                    >
                      <span
                        className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                          member.available ? "translate-x-6" : "translate-x-1"
                        }`}
                      />
                    </button>
                  </div>
                </article>
              )
            })}
          </div>

          {visibleMembers.length === 0 && (
            <div className="px-6 py-16 text-center">
              <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[#edf2ef] text-[#587063]">
                <Icon name="search" />
              </div>
              <h3 className="mt-4 text-sm font-semibold">No matching team members</h3>
              <p className="mt-1 text-sm text-[#7a867f]">
                Try a different search or availability filter.
              </p>
            </div>
          )}

          <footer className="border-t border-[#e8ece9] bg-[#fbfcfb] px-5 py-3 text-xs text-[#808b84] sm:px-6">
            Showing {visibleMembers.length} of {members.length} team members
          </footer>
        </section>
      </div>
    </main>
  )
}
