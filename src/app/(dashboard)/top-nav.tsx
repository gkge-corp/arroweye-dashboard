"use client";

import { FC } from "react";
import { usePathname } from "next/navigation";
import NotificationsMenu from "./notifications-menu";

// Full-bleed cover pages render their own pinned header with the bell.
const COVER_ROUTES = [/^\/canvas\/[^/]+\/?$/, /^\/campaigns\/[^/]+\/artist\/?$/];

const TopNav: FC = () => {
  const pathname = usePathname();
  const isOverCover = COVER_ROUTES.some((route) => route.test(pathname));

  if (isOverCover) return null;

  return (
    <div className="relative z-10">
      <div className="relative flex h-[10px] items-center justify-between px-[10px] pt-[50px] text-white lg:px-[40px]">
        <div className="text-lg font-semibold opacity-0">Dashboard</div>
        <div className="relative mb-[40px] flex items-center gap-4 md:mb-0">
          <NotificationsMenu
            triggerClassName="relative text-foreground"
          />
        </div>
      </div>
    </div>
  );
};

export default TopNav;
