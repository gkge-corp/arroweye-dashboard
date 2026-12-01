import { CampaignDetail } from "./campaign-detail";

export default async function AdminCampaignPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CampaignDetail id={Number(id)} />;
}
