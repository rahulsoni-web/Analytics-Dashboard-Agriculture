import {
  Bell,
  CalendarDays,
  ChevronDown,
  CircleHelp,
  LayoutDashboard,
  MapPinned,
  PackageCheck,
  Sprout,
  Wheat,
  UsersRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { DashboardDataPanel } from "@/components/dashboard/dashboard-data-panel";

const navigation = [
  { label: "Overview", icon: LayoutDashboard, href: "#overview", active: true },
  { label: "Harvest", icon: Wheat, href: "#harvest", active: false },
  { label: "Deliveries", icon: PackageCheck, href: "#deliveries", active: false },
  { label: "Farmers", icon: UsersRound, href: "#farmers", active: false },
  { label: "Regions", icon: MapPinned, href: "#regions", active: false },
];

function Sidebar() {
  return (
    <aside className="hidden w-[248px] shrink-0 border-r border-[#e8ebe4] bg-white lg:flex lg:flex-col">
      <a href="#overview" className="flex h-[76px] items-center gap-3 border-b border-[#eef0ea] px-6" aria-label="Fieldwise home">
        <span className="flex size-10 items-center justify-center rounded-xl bg-[#e7f0e5] text-[#356843]">
          <Sprout className="size-5" aria-hidden="true" />
        </span>
        <span>
          <span className="block text-[15px] font-bold tracking-tight text-[#23372b]">fieldwise</span>
          <span className="block text-[10px] font-semibold tracking-[0.16em] text-[#879286] uppercase">Grow together</span>
        </span>
      </a>

      <div className="px-4 pt-7">
        <p className="px-3 text-[10px] font-bold tracking-[0.15em] text-[#9ba398] uppercase">Workspace</p>
        <nav className="mt-3 space-y-1" aria-label="Main navigation">
          {navigation.map(({ label, icon: Icon, href, active }) => (
            <a
              key={label}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex h-10 items-center gap-3 rounded-lg px-3 text-[13px] font-medium transition-colors ${
                active
                  ? "bg-[#eaf2e8] text-[#2e6840]"
                  : "text-[#69736a] hover:bg-[#f5f7f3] hover:text-[#314b38]"
              }`}
            >
              <Icon className="size-[17px]" aria-hidden="true" />
              {label}
            </a>
          ))}
        </nav>
      </div>

      <div className="mt-auto p-4">
        <div className="rounded-xl border border-[#e9ede5] bg-[#f7f9f5] p-4">
          <div className="flex size-8 items-center justify-center rounded-lg bg-white text-[#4c7653] shadow-sm">
            <CircleHelp className="size-4" aria-hidden="true" />
          </div>
          <p className="mt-3 text-xs font-semibold text-[#35463a]">Need a hand?</p>
          <p className="mt-1 text-[11px] leading-5 text-[#788176]">Your cooperative dashboard, all in one place.</p>
          <a href="#help" className="mt-3 inline-flex text-xs font-semibold text-[#397248] hover:underline">
            Visit help center
          </a>
        </div>
        <div className="mt-4 flex items-center gap-3 border-t border-[#e8ebe4] px-1 pt-4">
          <div className="flex size-9 items-center justify-center rounded-full bg-[#dce9d8] text-xs font-bold text-[#3a6844]" aria-hidden="true">
            AK
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-[#354238]">Anita Kumar</p>
            <p className="mt-0.5 text-[10px] text-[#899187]">Organization admin</p>
          </div>
          <ChevronDown className="size-4 text-[#899187]" aria-hidden="true" />
        </div>
      </div>
    </aside>
  );
}

export function DashboardShell() {
  return (
    <div id="overview" className="flex min-h-screen bg-[#f7f8f5] text-[#25372a]">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex min-h-[76px] items-center justify-between gap-4 border-b border-[#e8ebe4] bg-white/95 px-4 backdrop-blur sm:px-7 lg:px-9">
          <div className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-xl bg-[#e7f0e5] text-[#356843] lg:hidden">
              <Sprout className="size-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-[10px] font-semibold tracking-[0.13em] text-[#8c968b] uppercase">Farmer-producer organization</p>
              <p className="mt-1 text-sm font-semibold text-[#2e3f32]">Analytics overview</p>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <span className="hidden items-center gap-2 rounded-full border border-[#ecefe9] bg-[#fbfcfa] px-3 py-2 text-[11px] font-medium text-[#6e7c6f] sm:inline-flex">
              <CalendarDays className="size-3.5" aria-hidden="true" />
              Dec 01 – Dec 14, 2026
              <ChevronDown className="size-3.5" aria-hidden="true" />
            </span>
            <Button variant="outline" size="icon" aria-label="Notifications" className="relative size-9 rounded-xl border-[#e8ebe4] text-[#68756a]">
              <Bell aria-hidden="true" />
              <span className="absolute right-2 top-2 size-1.5 rounded-full bg-[#d8874d]" />
            </Button>
            <div className="hidden size-9 items-center justify-center rounded-full bg-[#dce9d8] text-xs font-bold text-[#3a6844] sm:flex" aria-label="Signed in as Anita Kumar">
              AK
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-7 sm:py-8 lg:px-9">
          <div className="mb-5 overflow-x-auto lg:hidden">
            <nav className="flex min-w-max gap-2" aria-label="Mobile navigation">
              {navigation.map(({ label, href, active }) => (
                <a key={label} href={href} aria-current={active ? "page" : undefined} className={`rounded-full px-3.5 py-2 text-xs font-medium ${
                  active ? "bg-[#e7f0e5] text-[#356843]" : "bg-white text-[#728072]"
                }`}>
                  {label}
                </a>
              ))}
            </nav>
          </div>

          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#809080]">Friday, December 18, 2026</p>
              <h1 className="mt-1 text-[25px] font-semibold tracking-tight text-[#27392c] sm:text-[30px]">Good morning, Anita <span aria-hidden="true">🌱</span></h1>
              <p className="mt-1.5 max-w-xl text-xs leading-5 text-[#7e887d]">Here’s how your cooperative’s harvest and sales are looking.</p>
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-[#e6eae2] bg-white px-3 py-2 text-[11px] text-[#69766b] sm:hidden" aria-label="Selected date range: December 1 to December 14, 2026">
              <CalendarDays className="size-3.5" aria-hidden="true" />
              Dec 01 – Dec 14, 2026
            </div>
          </div>

          <DashboardDataPanel />
          <p className="mt-5 text-center text-[10px] text-[#a0a79d]">Dashboard data is provided by the sample agriculture API.</p>
        </main>

        <footer className="border-t border-[#e8ebe4] px-4 py-4 text-center text-[10px] text-[#9aa197] sm:px-7 lg:px-9">
          Fieldwise Analytics · Demo workspace
        </footer>
      </div>
    </div>
  );
}
