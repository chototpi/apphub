import { SubmitForm } from "@/components/hub/submit-form";

export default async function EditAppPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <SubmitForm appId={id} />;
}
