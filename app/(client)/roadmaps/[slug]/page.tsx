import { notFound, redirect } from "next/navigation";
import { getRoadmaps } from "@/lib/roadmaps";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import RoadmapReadOnly from "@/components/roadmaps/RoadmapReadOnly";
import BackButton from "@/components/roadmaps/BackButton";

async function getRoadmap(slug: string) {
  try {
    const meta = getRoadmaps().find(r => r.slug === slug)
    if (!meta) return null

    const supabase = await createClient();
    const { data } = await supabase
      .from("roadmaps")
      .select("content")
      .eq("slug", slug)
      .single();

    return { ...meta, content: data?.content ?? meta.content ?? null };
  } catch {
    return null;
  }
}

export default async function ClientRoadmapPage({ params }: { params: { slug: string } }) {
  const roadmap = await getRoadmap(params.slug);
  if (!roadmap) notFound();

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?view=login");
  const { data: profile } = await supabase.from("users").select("role").eq("id", user.id).single();
  if (profile?.role !== "admin") {
    const { data: orders } = await supabase.from("orders").select("product_id").eq("user_id", user.id).eq("status", "paid");
    const { data: owned } = await supabase.from("products").select("slug").in("id", (orders ?? []).map(o => o.product_id));
    const allowed = [params.slug, `pack-${roadmap.domain}`];
    if (!owned?.some(p => allowed.includes(p.slug))) redirect("/boutique");
  }

  return (
    <>
      <BackButton href="/espace/library" />
      <RoadmapReadOnly initialData={roadmap.content ?? null} />
    </>
  );
}