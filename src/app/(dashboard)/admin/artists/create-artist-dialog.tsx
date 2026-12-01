"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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
import { useCreateAdminArtist } from "@/hooks/admin/use-admin-artist";
import { AdminTextField } from "../_components/admin-fields";
import { parseCountries } from "./artist-countries";

const slugify = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export function CreateArtistDialog() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  // Follows the name until the slug is edited by hand.
  const [customSlug, setCustomSlug] = useState<string | null>(null);
  const [countries, setCountries] = useState("");
  const slug = customSlug ?? slugify(name);

  const { create, isCreating } = useCreateAdminArtist((artist) => {
    setOpen(false);
    router.push(`/admin/artists/${artist.id}`);
  });

  const submit = () =>
    create({ name: name.trim(), slug, countries: parseCountries(countries) });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="lg">
          <Plus />
          New artist
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
        >
          <DialogHeader>
            <DialogTitle>New artist</DialogTitle>
            <DialogDescription>The slug becomes the public canvas link.</DialogDescription>
          </DialogHeader>
          <AdminTextField id="new-artist-name" label="Name" value={name} onChange={setName} />
          <AdminTextField id="new-artist-slug" label="Slug" value={slug} onChange={setCustomSlug} />
          <AdminTextField
            id="new-artist-countries"
            label="Countries"
            placeholder="NG, GH, KE"
            value={countries}
            onChange={setCountries}
          />
          <DialogFooter>
            <Button type="submit" size="lg" disabled={isCreating || !name.trim() || !slug}>
              {isCreating ? "Creating…" : "Create artist"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
