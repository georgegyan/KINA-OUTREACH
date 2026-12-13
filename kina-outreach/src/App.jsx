
import { ArrowRight, HeartHandshake, ShieldCheck } from 'lucide-react'

function App() {
  return (
    <main className="min-h-screen bg-[#F8FAF8]">
      <header className="border-b border-green-100 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-800 text-white">
              <HeartHandshake size={25} />
            </div>

            <div>
              <h1 className="text-lg font-bold text-green-950">
                KINA Outreach
              </h1>
              <p className="text-xs text-gray-500">
                Registration Portal
              </p>
            </div>
          </div>

          <span className="rounded-full bg-green-50 px-4 py-2 text-sm font-medium text-green-800">
            Registration Portal
          </span>
        </div>
      </header>

      <section className="mx-auto grid min-h-[75vh] max-w-7xl items-center gap-12 px-6 py-16 md:grid-cols-2">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-green-100 px-4 py-2 text-sm font-medium text-green-800">
            <ShieldCheck size={16} />
            Official Registration Portal
          </span>

          <h2 className="mt-7 text-4xl font-bold leading-tight tracking-tight text-green-950 md:text-6xl">
            Be Part of the Mission.
          </h2>

          <p className="mt-6 max-w-lg text-lg leading-8 text-gray-600">
            Join us for the KINA Outreach programme.
            Register your details and become part of
            the mission to make a difference.
          </p>

          <button
            type="button"
            disabled
            className="mt-8 inline-flex cursor-not-allowed items-center gap-3 rounded-lg bg-green-800 px-7 py-4 font-semibold text-white opacity-80"
          >
            Registration Coming Soon
            <ArrowRight size={18} />
          </button>

          <p className="mt-4 text-sm text-gray-500">
            Registration will be available once the form is ready.
          </p>
        </div>

        <div className="rounded-3xl bg-green-900 p-8 text-white shadow-xl md:p-12">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10">
            <HeartHandshake size={30} />
          </div>

          <h3 className="mt-8 text-2xl font-bold">
            One Mission. One Purpose.
          </h3>

          <p className="mt-4 leading-7 text-green-100">
            A platform dedicated to making outreach
            registration simple, accessible and
            organized for every participant.
          </p>

          <div className="mt-10 border-t border-white/20 pt-6">
            <p className="text-sm text-green-200">
              KINA Outreach
            </p>
            <p className="mt-1 text-lg font-semibold">
              Participant Registration System
            </p>
          </div>
        </div>
      </section>

      <footer className="border-t border-green-100 bg-white px-6 py-6 text-center text-sm text-gray-500">
        © {new Date().getFullYear()} KINA Outreach. All rights reserved.
      </footer>
    </main>
  )
}

export default App
