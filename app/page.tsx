const apps = [
  {
    name: "Pay Of Pi",
    description: "A simple way to exchange and manage Pi payments.",
    href: "https://payofpi.click",
    icon: "/apps/pay-of-pi.png",
    tag: "Payments",
  },
  {
    name: "Chợ Tốt Pi",
    description: "A marketplace connecting buyers and sellers in the Pi community.",
    href: "https://chototpi.site",
    icon: "/apps/cho-tot-pi.png",
    tag: "Marketplace",
  },
  {
    name: "Mobile World",
    description: "Mobile World on Pi Network.",
    href: "https://mobileworld.onlypi.me",
    icon: "/apps/mobile-world.jpg",
    tag: "Marketplace",
  },
  {
    name: "Gold Miner",
    description: "A fun mining game built for the Pi Network community.",
    href: "https://goldminer-kappa.vercel.app/",
    icon: "/apps/gold-miner.png",
    tag: "Game",
  },
  {
    name: "Votely",
    description: "Create polls, share opinions and vote with the community.",
    href: "https://votely-five.vercel.app/",
    icon: "/apps/votely.png",
    tag: "Social",
  },
  {
    name: "Chess",
    description: "Play the classic strategy game of chess.",
    href: "https://chess.onlypi.me",
    icon: "/apps/chess.png",
    tag: "Board game",
  },
  {
    name: "Xiangqi",
    description: "Enjoy Chinese chess and challenge your strategy.",
    href: "https://xiangqi.onlypi.me",
    icon: "/apps/xiangqi.png",
    tag: "Board game",
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#f6f7fb] px-5 py-12 text-slate-900 sm:px-8 sm:py-16">
      <div className="mx-auto max-w-5xl">
        <header className="mx-auto mb-12 max-w-2xl text-center sm:mb-14">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f4b323] text-2xl font-black text-slate-900 shadow-lg shadow-amber-200/60">
            π
          </div>
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.24em] text-amber-600">
            Built for the Pi Network ecosystem
          </p>
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
            Pi App Hub
          </h1>
          <p className="mt-4 text-base leading-7 text-slate-500 sm:text-lg">
            Explore a collection of apps and experiences created for the Pi community.
          </p>
        </header>

        <section aria-label="My applications" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {apps.map((app, index) => (
            <a
              key={app.name}
              href={app.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex min-h-44 items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-amber-300 hover:shadow-xl hover:shadow-slate-200/70 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/50"
              style={{ animationDelay: `${index * 55}ms` }}
            >
              <div className="flex h-[76px] w-[76px] shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-slate-50 ring-1 ring-slate-100">
                {/* Add each app icon to public/apps using the matching filename. */}
                <img
                  src={app.icon}
                  alt=""
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="min-w-0 flex-1">
                <span className="mb-2 inline-flex rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-700">
                  {app.tag}
                </span>
                <h2 className="text-lg font-bold text-slate-900 transition-colors group-hover:text-amber-700">
                  {app.name}
                </h2>
                <p className="mt-1.5 text-sm leading-5 text-slate-500">
                  {app.description}
                </p>
              </div>
              <span aria-hidden="true" className="ml-1 text-xl text-slate-300 transition-all group-hover:translate-x-1 group-hover:text-amber-500">
                ↗
              </span>
            </a>
          ))}
        </section>

        <footer className="mt-14 border-t border-slate-200 pt-6 text-center text-xs text-slate-400">
          © {new Date().getFullYear()} Pi App Hub
        </footer>
      </div>
    </main>
  );
}
