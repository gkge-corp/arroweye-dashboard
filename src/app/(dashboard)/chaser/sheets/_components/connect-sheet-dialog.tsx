"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useConnectSheet } from "@/hooks/chaser/use-connect-sheet";
import { inputClassName, labelClassName } from "../../_components/field-classes";
import { OptionSelect } from "../../_components/option-select";

type ConnectSheetState = ReturnType<typeof useConnectSheet>;

function ConnectSheetFields({ form }: { form: ConnectSheetState }) {
  if (form.isLoading) return <p className="text-[13px] text-zinc-500">Loading your projects…</p>;
  if (form.isError) return <p className="text-[13px] text-zinc-500">Your projects could not be loaded.</p>;
  if (form.projects.length === 0) {
    return <p className="text-[13px] text-zinc-500">Every project you manage already has a sheet.</p>;
  }

  return (
    <>
      <label className="space-y-1">
        <span className={labelClassName}>Project</span>
        <OptionSelect
          value={form.projectId}
          onChange={form.setProjectId}
          options={form.projects.map((project) => ({ value: String(project.id), label: project.title }))}
          placeholder="Pick a project"
          aria-label="Project"
        />
      </label>
      <label className="space-y-1">
        <span className={labelClassName}>Sheet link</span>
        <input
          value={form.url}
          onChange={(e) => form.setUrl(e.target.value)}
          placeholder="https://docs.google.com/spreadsheets/d/…"
          className={inputClassName}
        />
      </label>
      <DialogFooter>
        <Button type="submit" size="lg" className="h-10 px-4" disabled={!form.canConnect}>
          {form.isConnecting ? "Connecting…" : "Connect sheet"}
        </Button>
      </DialogFooter>
    </>
  );
}

export function ConnectSheetDialog() {
  const form = useConnectSheet();

  return (
    <Dialog open={form.isOpen} onOpenChange={form.setOpen}>
      <DialogTrigger asChild>
        <Button size="lg" className="h-10 px-4">
          <Plus /> Connect a sheet
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <form
          className="grid min-w-0 gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (form.canConnect) form.connect();
          }}
        >
          <DialogHeader>
            <DialogTitle className="text-[16px]">Connect a project sheet</DialogTitle>
            <DialogDescription className="text-[13px]">
              Create a blank Google Sheet and share it with{" "}
              <span className="font-medium break-all text-zinc-900 select-all dark:text-zinc-100">{form.shareWith ?? "the Chaser address"}</span>{" "}
              as an editor. Then paste its link here.
            </DialogDescription>
          </DialogHeader>
          <ConnectSheetFields form={form} />
        </form>
      </DialogContent>
    </Dialog>
  );
}
