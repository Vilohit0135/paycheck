import { explainReport } from "@/lib/ai";
import { badRequest, readJson, withFallback } from "@/lib/route-helpers";
import type { Language, Report } from "@/lib/types";

export async function POST(request: Request) {
  const body = await readJson<{ report?: Report; language?: Language; name?: string }>(request);
  if (!body?.report?.findings) return badRequest("Run a paycheck check first.");
  const language: Language = body.language === "es" ? "es" : "en";
  return withFallback((demo) => explainReport({ report: body.report!, language, name: body.name }, demo));
}
