import type { Question } from "@/types/exam";
import { computeQuestions } from "@/data/questions/compute";
import { databaseQuestions } from "@/data/questions/database";
import { networkingQuestions } from "@/data/questions/networking";
import { securityQuestions } from "@/data/questions/security";
import { serverlessQuestions } from "@/data/questions/serverless";
import { storageQuestions } from "@/data/questions/storage";

export const builtInQuestions: Question[] = [
  ...networkingQuestions,
  ...securityQuestions,
  ...storageQuestions,
  ...databaseQuestions,
  ...computeQuestions,
  ...serverlessQuestions,
];
