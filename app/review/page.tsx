import { ReviewView } from "@/components/review-view";
import type { ReviewFilterMode } from "@/types/exam";

export default async function ReviewPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: ReviewFilterMode }>;
}) {
  const params = await searchParams;

  return <ReviewView initialMode={params.mode ?? "wrong"} />;
}
