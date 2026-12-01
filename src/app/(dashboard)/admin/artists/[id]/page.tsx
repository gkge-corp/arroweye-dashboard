import { ArtistDetail } from "./artist-detail";

export default async function AdminArtistPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ArtistDetail id={Number(id)} />;
}
