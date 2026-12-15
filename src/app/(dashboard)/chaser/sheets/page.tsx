"use client";

import { Suspense } from "react";
import { ChaserHeader } from "../_components/chaser-header";
import { SheetsList } from "./_components/sheets-list";

export default function SheetsPage() {
  return (
    <>
      <ChaserHeader />
      <Suspense>
        <SheetsList />
      </Suspense>
    </>
  );
}
