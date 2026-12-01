"use client";

import { FC } from "react";
import NotificationsMenu from "./notifications-menu";

const TopNav: FC = () => {
  return (
    // Above page content so the bell stays clickable over full-bleed covers that run to the top.
    <div className="relative z-10">
      <div className="relative flex h-[10px] items-center justify-between px-[10px] pt-[50px] text-white lg:px-[40px]">
        <div className="text-lg font-semibold opacity-0">Dashboard</div>
        <div className="relative mb-[40px] flex items-center gap-4 md:mb-0">
          <NotificationsMenu triggerClassName="relative text-foreground" />
        </div>
      </div>
    </div>
  );
};

export default TopNav;
