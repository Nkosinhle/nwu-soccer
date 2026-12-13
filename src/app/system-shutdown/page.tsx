export const metadata = {
  title: 'System Shut Down | NWU Soccer Institute',
  description: 'The NWU Soccer Institute system is temporarily unavailable.',
}

export default function SystemShutdownPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-5 py-12">
      <section className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white px-7 py-12 text-center shadow-xl sm:px-14 sm:py-16">
        <img
          src="/nwu-soccer-logo.webp"
          alt="NWU Soccer Institute"
          className="mx-auto mb-8 h-auto w-full max-w-xs object-contain"
        />
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          System Shut Down
        </h1>
        <div className="mx-auto my-7 h-1 w-16 rounded-full bg-[#4B0082]" />
        <p className="text-base leading-7 text-slate-600 sm:text-lg">
          System shut down, contact system administrator.
        </p>
      </section>
    </main>
  )
}
