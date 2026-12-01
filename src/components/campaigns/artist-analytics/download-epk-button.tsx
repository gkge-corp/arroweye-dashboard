"use client";

import { forwardRef, useState, type ComponentProps } from "react";
import { ArrowDown, Loader2 } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useIsMobile } from "@/hooks/use-mobile";

import { EpkCoverPanel } from "./epk-cover-panel";
import { useEpkCover } from "./hooks/use-epk-cover";

const TITLE = "Download EPK";
const DESCRIPTION = "Pick the cover photo for the press kit.";

interface DownloadEpkButtonProps {
  artistName: string;
  defaultImage?: string | null;
  loading: boolean;
  /** Resolves true once the PDF is saved. */
  onDownload: (cover: string | null) => Promise<boolean>;
}

const TriggerButton = forwardRef<
  HTMLButtonElement,
  ComponentProps<"button"> & { loading: boolean }
>(({ loading, ...props }, ref) => (
  <button
    ref={ref}
    type="button"
    aria-label={TITLE}
    className="flex size-14 shrink-0 items-center justify-center rounded-full bg-white text-neutral-900 transition-colors hover:bg-black hover:text-white data-[state=open]:bg-black data-[state=open]:text-white"
    {...props}
  >
    {loading ? (
      <Loader2 className="size-4 animate-spin" />
    ) : (
      <ArrowDown className="size-4" />
    )}
  </button>
));
TriggerButton.displayName = "TriggerButton";

/** Opens a cover picker (popover on desktop, dialog on phones) before saving the EPK. */
export function DownloadEpkButton({
  artistName,
  defaultImage,
  loading,
  onDownload,
}: DownloadEpkButtonProps) {
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);
  const cover = useEpkCover();

  const download = async () => {
    if (await onDownload(cover.cover)) setOpen(false);
  };

  const panel = (
    <EpkCoverPanel
      artistName={artistName}
      defaultImage={defaultImage}
      cover={cover.cover}
      isProcessing={cover.isProcessing}
      isDownloading={loading}
      onSelectFile={cover.selectFile}
      onClearCover={cover.clearCover}
      onDownload={download}
    />
  );

  if (isMobile) {
    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <TriggerButton loading={loading} />
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{TITLE}</DialogTitle>
            <DialogDescription>{DESCRIPTION}</DialogDescription>
          </DialogHeader>
          {panel}
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <Tooltip>
        <TooltipTrigger asChild>
          <PopoverTrigger asChild>
            <TriggerButton loading={loading} />
          </PopoverTrigger>
        </TooltipTrigger>
        <TooltipContent>{TITLE}</TooltipContent>
      </Tooltip>
      <PopoverContent side="top" align="end" sideOffset={12} className="w-80 gap-3 p-3">
        <PopoverHeader>
          <PopoverTitle className="text-sm">{TITLE}</PopoverTitle>
          <PopoverDescription>{DESCRIPTION}</PopoverDescription>
        </PopoverHeader>
        {panel}
      </PopoverContent>
    </Popover>
  );
}
