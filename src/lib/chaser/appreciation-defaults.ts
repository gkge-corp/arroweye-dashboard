import type { AppreciationContent } from "@/types/chaser-invitations";

/** Same starting copy the API uses for invitations saved without any. */
export const DEFAULT_APPRECIATION: AppreciationContent = {
  kicker: "With sincere gratitude",
  title: "Thank You for Joining Us",
  eyebrow: "A moment worth remembering",
  heading: "Thank you for being part of it.",
  message:
    "Your presence helped make the day special, and we're grateful you took the time to celebrate with us.\n\nWe hope you enjoyed the experience. We've gathered moments from the event so you can look back on the highlights.",
  galleryLabel: "Relive the highlights",
  galleryUrl: "",
  buttonLabel: "View Event Photos",
  galleryNote: "Browse and download your favourite moments from the day.",
};
