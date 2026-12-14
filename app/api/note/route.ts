import { draftNote } from "@/lib/ai";
import { badRequest, readJson, withFallback } from "@/lib/route-helpers";
import type { Language, Report } from "@/lib/types";

type Body = { report?: Report; language?: Language; tone?: "friendly" | "firm"; recipient?: string; name?: string; findingIds?: string[] };

export async function POST(request: Request) {
  const body = await readJson<Body>(request);
  if (!body?.report?.findings) return badRequest("Run a paycheck check first.");
  if (!body.findingIds?.length) return badRequest("Pick at least one item to include in the note.");
  return withFallback((demo) =>
    draftNote(
      {
        report: body.report!,
        language: body.language === "es" ? "es" : "en",
        tone: body.tone === "firm" ? "firm" : "friendly",
        recipient: (body.recipient ?? "").slice(0, 80),
        name: (body.name ?? "").slice(0, 80) || "Me",
        findingIds: body.findingIds!,
      },
      demo,
    ),
  );
}
