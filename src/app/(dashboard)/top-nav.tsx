"use client";

import { FC } from "react";
import { usePathname } from "next/navigation";
import NotificationsMenu from "./notifications-menu";

// Pages whose full-bleed cover image runs up under the top nav.
const COVER_ROUTES = [/^\/canvas\/[^/]+\/?$/, /^\/campaigns\/[^/]+\/artist\/?$/];

const TopNav: FC = () => {
  const pathname = usePathname();
  const isOverCover = COVER_ROUTES.some((route) => route.test(pathname));

  return (
    // Above page content so the bell stays clickable over full-bleed covers that run to the top.
    <div className="relative z-10">
      <div className="relative flex h-[10px] items-center justify-between px-[10px] pt-[50px] text-white lg:px-[40px]">
        <div className="text-lg font-semibold opacity-0">Dashboard</div>
        <div className="relative mb-[40px] flex items-center gap-4 md:mb-0">
          <NotificationsMenu
            triggerClassName={`relative ${isOverCover ? "text-white hover:bg-white/10 hover:text-white aria-expanded:bg-white/10 aria-expanded:text-white" : "text-foreground"}`}
          />
        </div>
      </div>
    </div>
  );
};

export default TopNav;
