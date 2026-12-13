
import { HeartHandshake } from 'lucide-react'

function Footer() {
  return (
    <footer className="bg-[#0B2D22] text-white">
      <div className="mx-auto max-w-7xl px-5 py-14 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10">
                <HeartHandshake size={25} />
              </div>

              <div>
                <h2 className="text-lg font-bold">
                  KINA Outreach
                </h2>
                <p className="text-xs text-green-300">
                  Participant Registration Portal
                </p>
              </div>
            </div>

            <p className="mt-6 max-w-md text-sm leading-7 text-green-100/75">
              A platform for individuals to register
              and participate in the KINA Outreach
              programme.
            </p>
          </div>

          <div className="md:text-right">
            <h3 className="font-semibold">Quick Links</h3>

            <div className="mt-5 flex flex-col gap-3 text-sm text-green-100/75 md:items-end">
              <a href="#home" className="hover:text-white">Home</a>
              <a href="#about" className="hover:text-white">About Us</a>
              <a href="#mission" className="hover:text-white">Our Mission</a>
              <a href="#register" className="hover:text-white">Register</a>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-white/15 pt-7 text-center text-sm text-green-100/60">
          © {new Date().getFullYear()} KINA Outreach.
          All rights reserved.
        </div>
      </div>
    </footer>
  )
}

export default Footer
