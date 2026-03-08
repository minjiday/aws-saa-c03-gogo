import { QuestionPlayer } from "@/components/question-player";

export default async function QuizPage({
  searchParams,
}: {
  searchParams: Promise<{ questionId?: string }>;
}) {
  const params = await searchParams;

  return <QuestionPlayer requestedQuestionId={params.questionId} />;
}
