"use client";

import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  MapPinned,
  PackageCheck,
  Wheat,
  UsersRound,
} from "lucide-react";

const navigation = [
  { label: "Overview", icon: LayoutDashboard, href: "#overview" },
  { label: "Harvest", icon: Wheat, href: "#harvest" },
  { label: "Deliveries", icon: PackageCheck, href: "#deliveries" },
  { label: "Farmers", icon: UsersRound, href: "#farmers" },
  { label: "Regions", icon: MapPinned, href: "#regions" },
];

export function DashboardNavigation({ mobile = false }: { mobile?: boolean }) {
  const [activeHref, setActiveHref] = useState("#overview");

  useEffect(() => {
    function updateActiveHref() {
      const nextHref = window.location.hash;
      setActiveHref(navigation.some((item) => item.href === nextHref) ? nextHref : "#overview");
    }

    updateActiveHref();
    window.addEventListener("hashchange", updateActiveHref);
    return () => window.removeEventListener("hashchange", updateActiveHref);
  }, []);

  return (
    <nav
      className={mobile ? "flex min-w-max gap-2" : "mt-3 space-y-1"}
      aria-label={mobile ? "Mobile navigation" : "Main navigation"}
    >
      {navigation.map(({ label, icon: Icon, href }) => {
        const active = activeHref === href;
        return (
          <a
            key={label}
            href={href}
            aria-current={active ? "location" : undefined}
            className={mobile
              ? `rounded-full px-3.5 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4d8056]/60 ${
                active ? "bg-[#e7f0e5] text-[#356843]" : "bg-white text-[#728072] hover:bg-[#edf2ea]"
              }`
              : `flex h-10 items-center gap-3 rounded-lg px-3 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4d8056]/60 ${
                active
                  ? "bg-[#eaf2e8] text-[#2e6840]"
                  : "text-[#69736a] hover:bg-[#f5f7f3] hover:text-[#314b38]"
              }`}
          >
            {!mobile && <Icon className="size-[17px]" aria-hidden="true" />}
            {label}
          </a>
        );
      })}
    </nav>
  );
}
