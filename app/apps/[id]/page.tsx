import { AppProfile } from "@/components/hub/app-profile";

export default async function AppPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AppProfile id={id} />;
}
