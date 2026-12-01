export default function Loading() {
  return (
    <main className="min-h-screen bg-[#f6f7f9] px-5 py-10 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[1344px] animate-pulse">
        <div className="h-3 w-28 rounded bg-[#dce3df]" />
        <div className="mt-5 h-10 max-w-xl rounded-lg bg-[#e2e7e4]" />
        <div className="mt-4 h-4 max-w-md rounded bg-[#e5e9e6]" />
        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <div key={item} className="h-32 rounded-2xl bg-white" />
          ))}
        </div>
        <div className="mt-8 h-96 rounded-2xl bg-white" />
      </div>
      <p className="sr-only">Loading team availability…</p>
    </main>
  )
}
