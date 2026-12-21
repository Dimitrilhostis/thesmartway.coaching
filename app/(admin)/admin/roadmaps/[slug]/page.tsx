import { notFound } from "next/navigation";
import { getRoadmaps } from "@/lib/roadmaps";
import { createClient } from "@/lib/supabase/server";
import RoadmapEditor from "@/components/roadmaps/RoadmapEditor";

interface RoadmapFile {
  slug: string;
  title: string;
  emoji: string;
  color: string;
  description?: string;
  content?: object;
}

async function getRoadmap(slug: string): Promise<RoadmapFile | null> {
  try {
    const meta = getRoadmaps().find(r => r.slug === slug);
    if (!meta) return null;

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

export default async function AdminRoadmapPage({ params }: { params: { slug: string } }) {
  const roadmap = await getRoadmap(params.slug);
  if (!roadmap) notFound();

  return <RoadmapEditor slug={params.slug} initialData={roadmap.content ?? null} />;
}