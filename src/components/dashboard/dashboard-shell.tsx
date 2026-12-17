import {
  ArrowDownRight,
  ArrowUpRight,
  Bell,
  CalendarDays,
  ChevronDown,
  CircleHelp,
  LayoutDashboard,
  Leaf,
  MapPinned,
  PackageCheck,
  Sprout,
  Wheat,
  UsersRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const navigation = [
  { label: "Overview", icon: LayoutDashboard, href: "#overview", active: true },
  { label: "Harvest", icon: Wheat, href: "#harvest", active: false },
  { label: "Deliveries", icon: PackageCheck, href: "#deliveries", active: false },
  { label: "Farmers", icon: UsersRound, href: "#farmers", active: false },
  { label: "Regions", icon: MapPinned, href: "#regions", active: false },
];

const metrics = [
  {
    label: "Total production",
    value: "4,100",
    unit: "kg",
    change: "+50.7%",
    detail: "vs previous 14 days",
    trend: "up",
    icon: Wheat,
    tone: "green",
  },
  {
    label: "Sales revenue",
    value: "₹1,30,900",
    unit: "",
    change: "+54.0%",
    detail: "vs previous 14 days",
    trend: "up",
    icon: Leaf,
    tone: "gold",
  },
  {
    label: "Active farmers",
    value: "4",
    unit: "farmers",
    change: "No change",
    detail: "vs previous 14 days",
    trend: "same",
    icon: UsersRound,
    tone: "blue",
  },
  {
    label: "Produce deliveries",
    value: "7",
    unit: "deliveries",
    change: "This period",
    detail: "Dec 1 – Dec 14, 2026",
    trend: "same",
    icon: PackageCheck,
    tone: "purple",
  },
];

const cropTotals = [
  { crop: "Rice", quantity: "1,700 kg", percent: 41, color: "bg-[#467a52]" },
  { crop: "Onion", quantity: "940 kg", percent: 23, color: "bg-[#d39a45]" },
  { crop: "Tomato", quantity: "790 kg", percent: 19, color: "bg-[#d16a4d]" },
  { crop: "Wheat", quantity: "670 kg", percent: 17, color: "bg-[#8a9c51]" },
];

const deliveries = [
  { id: "DEL-1019", farmer: "Meena Patel", crop: "Rice", date: "Dec 12, 2026", quantity: "880 kg", amount: "₹26,400" },
  { id: "DEL-1018", farmer: "Farida Khan", crop: "Tomato", date: "Dec 10, 2026", quantity: "410 kg", amount: "₹16,400" },
  { id: "DEL-1017", farmer: "Ravi Kumar", crop: "Wheat", date: "Dec 08, 2026", quantity: "670 kg", amount: "₹20,100" },
  { id: "DEL-1016", farmer: "Asha Devi", crop: "Onion", date: "Dec 06, 2026", quantity: "450 kg", amount: "₹13,500" },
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

function MetricCard({
  label,
  value,
  unit,
  change,
  detail,
  trend,
  icon: Icon,
  tone,
}: (typeof metrics)[number]) {
  const TrendIcon = trend === "up" ? ArrowUpRight : ArrowDownRight;
  return (
    <article className="rounded-2xl border border-[#e9ede6] bg-white p-5 shadow-[0_2px_8px_rgba(39,56,39,0.025)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-[12px] font-medium text-[#748074]">{label}</h2>
          <p className="mt-3 flex items-baseline gap-1.5 text-[26px] font-semibold tracking-tight text-[#25372a]">
            {value}
            {unit && <span className="text-[12px] font-medium tracking-normal text-[#899187]">{unit}</span>}
          </p>
        </div>
        <span className={`flex size-9 items-center justify-center rounded-xl ${
          tone === "green" ? "bg-[#eaf2e8] text-[#4a7c50]" :
          tone === "gold" ? "bg-[#fbf1df] text-[#bb842c]" :
          tone === "blue" ? "bg-[#e9f1f3] text-[#4c7b84]" :
          "bg-[#f0ecf7] text-[#78639c]"
        }`}>
          <Icon className="size-[17px]" aria-hidden="true" />
        </span>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1">
        {trend !== "same" && (
          <span className={`inline-flex items-center gap-0.5 text-[11px] font-semibold ${
            trend === "up" ? "text-[#43824e]" : "text-[#9b7450]"
          }`}>
            <TrendIcon className="size-3.5" aria-hidden="true" />
            {change}
          </span>
        )}
        {trend === "same" && <span className="text-[11px] font-semibold text-[#728071]">{change}</span>}
        <span className="text-[11px] text-[#9aa197]">{detail}</span>
      </div>
    </article>
  );
}

function HarvestTrend() {
  return (
    <section id="harvest" className="rounded-2xl border border-[#e9ede6] bg-white p-5 shadow-[0_2px_8px_rgba(39,56,39,0.025)] sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-[#2b3c2f]">Harvest overview</h2>
          <p className="mt-1 text-xs text-[#879187]">Production and sales over the selected period</p>
        </div>
        <div className="flex items-center gap-4 text-[11px] text-[#788278]" aria-label="Chart legend">
          <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full bg-[#4d8056]" />Production</span>
          <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full bg-[#d9ae63]" />Previous period</span>
        </div>
      </div>
      <div className="mt-6 h-[214px] w-full">
        <svg className="h-full w-full overflow-visible" viewBox="0 0 720 210" role="img" aria-labelledby="harvest-chart-title harvest-chart-description" preserveAspectRatio="none">
          <title id="harvest-chart-title">Sample harvest overview chart</title>
          <desc id="harvest-chart-description">An illustrative line chart comparing production in the current 14-day period with the previous 14-day period. It will be connected to the mock API in the next step.</desc>
          <defs>
            <linearGradient id="harvest-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#80aa79" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#80aa79" stopOpacity="0.01" />
            </linearGradient>
          </defs>
          {[30, 75, 120, 165].map((y) => <line key={y} x1="36" x2="710" y1={y} y2={y} stroke="#edf0e9" strokeDasharray="3 5" />)}
          <path d="M36 153 C80 143 95 125 132 132 S190 116 228 121 S280 143 324 110 S385 103 420 114 S476 85 518 97 S579 67 614 76 S675 48 710 54 L710 177 L36 177 Z" fill="url(#harvest-fill)" />
          <path d="M36 153 C80 143 95 125 132 132 S190 116 228 121 S280 143 324 110 S385 103 420 114 S476 85 518 97 S579 67 614 76 S675 48 710 54" fill="none" stroke="#4d8056" strokeWidth="3" strokeLinecap="round" />
          <path d="M36 161 C78 154 94 166 132 153 S194 160 228 148 S285 153 324 137 S386 145 420 135 S480 143 518 122 S578 131 614 116 S675 122 710 108" fill="none" stroke="#d9ae63" strokeWidth="2.5" strokeDasharray="5 6" strokeLinecap="round" />
          {[36, 132, 228, 324, 420, 518, 614, 710].map((x, index) => (
            <text key={x} x={x} y="202" textAnchor={index === 0 ? "start" : index === 7 ? "end" : "middle"} fill="#98a095" fontSize="10">
              {["Dec 1", "Dec 3", "Dec 5", "Dec 7", "Dec 9", "Dec 11", "Dec 13", "Dec 14"][index]}
            </text>
          ))}
        </svg>
      </div>
      <p className="mt-1 text-[10px] text-[#9aa197]">Illustrative sample visualization · values will load from the dashboard API</p>
    </section>
  );
}

function CropMix() {
  return (
    <section className="rounded-2xl border border-[#e9ede6] bg-white p-5 shadow-[0_2px_8px_rgba(39,56,39,0.025)] sm:p-6">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-sm font-semibold text-[#2b3c2f]">Production by crop</h2>
          <p className="mt-1 text-xs text-[#879187]">Share of total harvest</p>
        </div>
        <button type="button" className="rounded-lg px-2 py-1 text-[11px] font-medium text-[#718071] hover:bg-[#f5f7f3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#467a52]" aria-label="Crop chart options">
          •••
        </button>
      </div>
      <div className="mt-6 space-y-5">
        {cropTotals.map((item) => (
          <div key={item.crop}>
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-medium text-[#465248]">{item.crop}</span>
              <span className="text-[#7f897f]">{item.quantity}</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-[#f0f2ed]" role="img" aria-label={`${item.crop}: ${item.quantity}, ${item.percent}% of production`}>
              <div className={`h-full rounded-full ${item.color}`} style={{ width: `${item.percent}%` }} />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-6 flex items-center justify-between border-t border-[#eef0eb] pt-4">
        <span className="text-xs text-[#879187]">Total production</span>
        <span className="text-sm font-semibold text-[#35473a]">4,100 kg</span>
      </div>
    </section>
  );
}

function RecentDeliveries() {
  return (
    <section id="deliveries" className="overflow-hidden rounded-2xl border border-[#e9ede6] bg-white shadow-[0_2px_8px_rgba(39,56,39,0.025)]">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-6">
        <div>
          <h2 className="text-sm font-semibold text-[#2b3c2f]">Recent deliveries</h2>
          <p className="mt-1 text-xs text-[#879187]">Latest produce collected from your farmers</p>
        </div>
        <a href="#all-deliveries" className="rounded-lg px-3 py-2 text-xs font-semibold text-[#397248] hover:bg-[#f2f6f0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#467a52]">
          View all
        </a>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-left">
          <thead>
            <tr className="border-y border-[#eef0eb] bg-[#fafbf9] text-[10px] font-semibold tracking-[0.08em] text-[#8b948a] uppercase">
              <th scope="col" className="px-6 py-3 font-semibold">Delivery</th>
              <th scope="col" className="px-4 py-3 font-semibold">Farmer</th>
              <th scope="col" className="px-4 py-3 font-semibold">Crop</th>
              <th scope="col" className="px-4 py-3 font-semibold">Date</th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">Quantity</th>
              <th scope="col" className="px-6 py-3 text-right font-semibold">Sales</th>
            </tr>
          </thead>
          <tbody>
            {deliveries.map((delivery) => (
              <tr key={delivery.id} className="border-b border-[#f0f2ee] last:border-0">
                <th scope="row" className="px-6 py-4 text-xs font-semibold text-[#52785a]">{delivery.id}</th>
                <td className="px-4 py-4 text-xs text-[#4d594f]">{delivery.farmer}</td>
                <td className="px-4 py-4 text-xs text-[#4d594f]">{delivery.crop}</td>
                <td className="px-4 py-4 text-xs text-[#7d877d]">{delivery.date}</td>
                <td className="px-4 py-4 text-right text-xs text-[#4d594f]">{delivery.quantity}</td>
                <td className="px-6 py-4 text-right text-xs font-semibold text-[#35473a]">{delivery.amount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="px-6 py-3 text-[10px] text-[#9aa197]">Sample records for layout preview</p>
    </section>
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
              <p className="text-xs font-medium text-[#809080]">Thursday, December 17, 2026</p>
              <h1 className="mt-1 text-[25px] font-semibold tracking-tight text-[#27392c] sm:text-[30px]">Good morning, Anita <span aria-hidden="true">🌱</span></h1>
              <p className="mt-1.5 max-w-xl text-xs leading-5 text-[#7e887d]">Here’s how your cooperative’s harvest and sales are looking.</p>
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-[#e6eae2] bg-white px-3 py-2 text-[11px] text-[#69766b] sm:hidden" aria-label="Selected date range: December 1 to December 14, 2026">
              <CalendarDays className="size-3.5" aria-hidden="true" />
              Dec 01 – Dec 14, 2026
            </div>
          </div>

          <div className="mb-3 flex items-center gap-2">
            <span className="rounded-full border border-[#e8ecdf] bg-[#f0f4e8] px-2.5 py-1 text-[10px] font-semibold tracking-wide text-[#688047] uppercase">Sample data</span>
            <span className="text-[10px] text-[#929a90]">Last 14 days · compared with previous 14 days</span>
          </div>

          <section aria-label="Key performance indicators" className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {metrics.map((metric) => <MetricCard key={metric.label} {...metric} />)}
          </section>

          <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.8fr)_minmax(300px,1fr)]">
            <HarvestTrend />
            <CropMix />
          </div>

          <div id="farmers" className="mt-5">
            <RecentDeliveries />
          </div>
          <p className="mt-5 text-center text-[10px] text-[#a0a79d]">Dashboard layout preview · sample agriculture data</p>
        </main>

        <footer className="border-t border-[#e8ebe4] px-4 py-4 text-center text-[10px] text-[#9aa197] sm:px-7 lg:px-9">
          Fieldwise Analytics · Demo workspace
        </footer>
      </div>
    </div>
  );
}
