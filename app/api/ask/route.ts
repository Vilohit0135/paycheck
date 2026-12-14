import { askPaycheck } from "@/lib/ai";
import { badRequest, readJson, withFallback } from "@/lib/route-helpers";
import type { Language, Report } from "@/lib/types";

export async function POST(request: Request) {
  const body = await readJson<{ question?: string; report?: Report; language?: Language }>(request);
  const question = body?.question?.trim();
  if (!question) return badRequest("Type a question about your paycheck.");
  if (question.length > 1000) return badRequest("Keep the question under 1,000 characters.");
  if (!body?.report?.findings) return badRequest("Run a paycheck check first.");
  return withFallback((demo) => askPaycheck({ question, report: body.report!, language: body.language === "es" ? "es" : "en" }, demo));
}
