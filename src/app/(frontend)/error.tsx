"use client"

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="grid min-h-screen place-items-center bg-[#f6f7f9] px-5">
      <section className="w-full max-w-md rounded-2xl border border-[#e3e7e4] bg-white p-8 text-center shadow-[0_8px_28px_rgba(29,48,37,0.06)]">
        <div className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-[#fff0eb] text-lg font-semibold text-[#a5523c]">
          !
        </div>
        <h1 className="mt-5 text-xl font-semibold tracking-[-0.02em]">
          We couldn&apos;t load the team
        </h1>
        <p className="mt-2 text-sm leading-6 text-[#738078]">
          Check your connection and try loading the availability dashboard again.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 rounded-xl bg-[#193f2b] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#24553b] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#b9d5c4]"
        >
          Try again
        </button>
      </section>
    </main>
  )
}
