import { Profile } from "@/components/hub/profile";

export default async function UserPage({ params }: { params: Promise<{ uid: string }> }) {
  const { uid } = await params;
  return <Profile uid={decodeURIComponent(uid)} />;
}
