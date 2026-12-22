import {
  ChevronDown,
  CircleHelp,
  Sprout,
} from "lucide-react";
import { DashboardDataPanel } from "@/components/dashboard/dashboard-data-panel";
import { DashboardNavigation } from "@/components/dashboard/dashboard-navigation";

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
        <DashboardNavigation />
      </div>

      <div className="mt-auto p-4">
        <div className="rounded-xl border border-[#e9ede5] bg-[#f7f9f5] p-4">
          <div className="flex size-8 items-center justify-center rounded-lg bg-white text-[#4c7653] shadow-sm">
            <CircleHelp className="size-4" aria-hidden="true" />
          </div>
          <p className="mt-3 text-xs font-semibold text-[#35463a]">Sample workspace</p>
          <p className="mt-1 text-[11px] leading-5 text-[#788176]">
            Explore harvest, farmer, delivery, and regional summaries using illustrative data.
          </p>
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
            <div className="flex size-9 items-center justify-center rounded-full bg-[#dce9d8] text-xs font-bold text-[#3a6844]" aria-label="Sample dashboard user Anita Kumar">
              AK
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-7 sm:py-8 lg:px-9">
          <div className="mb-5 overflow-x-auto lg:hidden">
            <DashboardNavigation mobile />
          </div>

          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#809080]">Farmer-producer organization</p>
              <h1 className="mt-1 text-[25px] font-semibold tracking-tight text-[#27392c] sm:text-[30px]">Analytics overview <span aria-hidden="true">🌱</span></h1>
              <p className="mt-1.5 max-w-xl text-xs leading-5 text-[#7e887d]">Here’s how your cooperative’s harvest and sales are looking.</p>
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
