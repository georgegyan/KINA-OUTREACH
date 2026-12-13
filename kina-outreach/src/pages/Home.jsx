
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  HeartHandshake,
  HandHeart,
  Users,
  Globe2,
  ShieldCheck,
  Church,
  Sparkles,
} from 'lucide-react'

import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

const benefits = [
  {
    icon: HeartHandshake,
    title: 'Serve with Purpose',
    description:
      'Be part of a team committed to serving others and making a meaningful difference.',
  },
  {
    icon: BookOpen,
    title: 'Grow Spiritually',
    description:
      'Strengthen your faith and deepen your understanding through fellowship and service.',
  },
  {
    icon: Users,
    title: 'Build Connections',
    description:
      'Connect with other believers who share a passion for outreach and the Gospel.',
  },
]

function Home() {
  return (
    <>
      <Navbar />

      <main>
        {/* HERO SECTION */}
        <section
          id="home"
          className="relative overflow-hidden bg-[#103C2D] text-white"
        >
          <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-green-500/10 blur-3xl" />
          <div className="absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-emerald-400/10 blur-3xl" />

          <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-24 md:grid-cols-2 md:py-32 lg:px-8">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-green-100">
                <Sparkles size={15} />
                KINA Outreach Registration
              </div>

              <h1 className="mt-8 max-w-xl text-5xl font-bold leading-[1.12] tracking-tight md:text-6xl lg:text-7xl">
                Be Part of the
                <span className="mt-2 block text-green-300">
                  Mission.
                </span>
              </h1>

              <p className="mt-7 max-w-lg text-base leading-8 text-green-100 md:text-lg">
                Your willingness to serve can make a difference.
                Join the KINA Outreach programme and be part
                of a mission driven by faith, service and purpose.
              </p>

              <div className="mt-9 flex flex-col gap-4 sm:flex-row">
                <a
                  href="#register"
                  className="inline-flex items-center justify-center gap-3 rounded-lg bg-white px-7 py-4 font-semibold text-green-950 transition hover:bg-green-100"
                >
                  Register for Outreach
                  <ArrowRight size={19} />
                </a>

                <a
                  href="#about"
                  className="inline-flex items-center justify-center rounded-lg border border-white/30 px-7 py-4 font-semibold text-white transition hover:bg-white/10"
                >
                  Learn More
                </a>
              </div>

              <div className="mt-12 flex items-center gap-3 text-sm text-green-100">
                <ShieldCheck size={19} />
                <span>Simple and secure participant registration</span>
              </div>
            </div>

            <div className="relative">
              <div className="rounded-3xl border border-white/15 bg-white/10 p-5 shadow-2xl backdrop-blur-sm md:p-8">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-green-300 text-green-950">
                  <HeartHandshake size={30} />
                </div>

                <p className="mt-9 text-sm font-semibold uppercase tracking-[0.2em] text-green-300">
                  Our Purpose
                </p>

                <h2 className="mt-4 text-3xl font-bold leading-snug md:text-4xl">
                  Faith in Action.
                  <br />
                  Love in Service.
                </h2>

                <p className="mt-5 leading-8 text-green-100">
                  Every willing heart has a role to play.
                  Together, we can serve communities,
                  share hope and make an impact.
                </p>

                <div className="mt-8 flex items-center justify-between border-t border-white/15 pt-6">
                  <span className="text-sm text-green-200">
                    KINA Outreach
                  </span>
                  <Church size={23} className="text-green-300" />
                </div>
              </div>

              <div className="absolute -bottom-5 -right-3 z-0 h-24 w-24 rounded-2xl bg-green-400/20 blur-xl" />
            </div>
          </div>
        </section>

        {/* INTRODUCTION */}
        <section id="about" className="bg-white py-24">
          <div className="mx-auto grid max-w-7xl gap-14 px-5 md:grid-cols-2 md:items-center lg:px-8">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-green-700">
                About KINA Outreach
              </p>

              <h2 className="mt-5 text-3xl font-bold leading-tight text-green-950 md:text-5xl">
                A Calling to Serve.
                <span className="block text-green-700">
                  An Opportunity to Make an Impact.
                </span>
              </h2>

              <p className="mt-7 leading-8 text-gray-600">
                KINA Outreach brings together individuals who
                are willing to participate in a shared mission
                of faith, service and community impact.
              </p>

              <p className="mt-4 leading-8 text-gray-600">
                Whether you are a student, professional,
                church worker or someone willing to serve,
                your participation matters.
              </p>

              <a
                href="#register"
                className="mt-8 inline-flex items-center gap-2 font-semibold text-green-800 hover:text-green-950"
              >
                Become a participant
                <ArrowUpRight size={18} />
              </a>
            </div>

            <div className="rounded-3xl bg-green-50 p-8 md:p-12">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-green-800 text-white">
                <Globe2 size={28} />
              </div>

              <h3 className="mt-7 text-2xl font-bold text-green-950">
                United for a Greater Purpose
              </h3>

              <p className="mt-4 leading-8 text-gray-600">
                Outreach is more than participation. It is
                about showing up, serving with compassion,
                building relationships and contributing
                positively to the lives of others.
              </p>
            </div>
          </div>
        </section>

        {/* MISSION */}
        <section id="mission" className="bg-[#F4F8F5] py-24">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-green-700">
                Why Join Us?
              </p>

              <h2 className="mt-4 text-3xl font-bold text-green-950 md:text-5xl">
                Be Part of Something Meaningful
              </h2>

              <p className="mt-5 leading-8 text-gray-600">
                Your participation is an opportunity to
                contribute, grow and connect with others.
              </p>
            </div>

            <div className="mt-14 grid gap-6 md:grid-cols-3">
              {benefits.map((benefit, index) => {
                const Icon = benefit.icon

                return (
                  <article
                    key={benefit.title}
                    className="rounded-2xl border border-green-100 bg-white p-8 transition hover:-translate-y-1 hover:shadow-lg"
                  >
                    <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-green-100 text-green-800">
                      <Icon size={27} />
                    </div>

                    <p className="mt-7 text-sm font-semibold text-green-700">
                      0{index + 1}
                    </p>

                    <h3 className="mt-2 text-xl font-bold text-green-950">
                      {benefit.title}
                    </h3>

                    <p className="mt-4 leading-7 text-gray-600">
                      {benefit.description}
                    </p>
                  </article>
                )
              })}
            </div>
          </div>
        </section>

        {/* REGISTRATION CTA */}
        <section id="register" className="bg-white px-5 py-24">
          <div className="mx-auto max-w-5xl overflow-hidden rounded-3xl bg-green-900 px-7 py-16 text-center text-white md:px-16">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10">
              <HandHeart size={34} />
            </div>

            <h2 className="mt-7 text-3xl font-bold md:text-5xl">
              Ready to Be Part of the Mission?
            </h2>

            <p className="mx-auto mt-6 max-w-2xl leading-8 text-green-100">
              Take the first step towards participating
              in KINA Outreach. Complete your registration
              and join the team.
            </p>

            <button
              type="button"
              disabled
              className="mt-9 inline-flex cursor-not-allowed items-center gap-3 rounded-lg bg-white px-7 py-4 font-semibold text-green-950 opacity-80"
            >
              Registration Coming Soon
              <ArrowRight size={19} />
            </button>

            <p className="mt-5 text-sm text-green-200">
              The registration form will be available soon.
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </>
  )
}

export default Home
