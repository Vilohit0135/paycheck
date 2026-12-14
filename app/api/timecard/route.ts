import { readTimecard } from "@/lib/ai";
import { badRequest, readJson, withFallback } from "@/lib/route-helpers";

const MAX_BYTES = 10 * 1024 * 1024;

export async function POST(request: Request) {
  const body = await readJson<{ text?: string; fileBase64?: string; mediaType?: string; yearHint?: string }>(request);
  if (!body || (!body.text?.trim() && !body.fileBase64)) return badRequest("Upload a screenshot of your timecard or schedule, or paste your hours.");
  if (body.text && body.text.length > 30_000) return badRequest("That text is too long.");
  if (body.fileBase64 && body.fileBase64.length * 0.75 > MAX_BYTES) return badRequest("That file is over 10 MB.");
  return withFallback((demo) => readTimecard(body, demo));
}
