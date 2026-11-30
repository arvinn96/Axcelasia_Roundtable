import { saveFeedback } from "../../../db/feedback";
import { isSameOrigin } from "../../../lib/request-origin";
import { FEEDBACK_OPEN } from "../../../lib/rsvp-status";
import { DIGITAL_AREAS, ESG_AREAS, SERVICES } from "../../../lib/feedback-options";

export const dynamic = "force-dynamic";

const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const rating = (v: unknown) => { const n = Number(v); return Number.isInteger(n) && n >= 1 && n <= 5 ? n : null; };
// Keeps only known options, so free text can only arrive through the "Others" fields.
const pick = (v: unknown, allowed: string[]) => (Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === "string" && allowed.includes(x)))] : []);

export async function POST(request: Request) {
  if (!FEEDBACK_OPEN)
    return Response.json({ error: "The feedback form is not open." }, { status: 410 });
  if (!isSameOrigin(request))
    return Response.json({ error: "Please submit from the feedback page." }, { status: 403 });
  if (Number(request.headers.get("content-length")) > 16384)
    return Response.json({ error: "Request is too large." }, { status: 413 });
  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== "object") return Response.json({ error: "Invalid form." }, { status: 400 });
    const d = body as Record<string, unknown>;
    const name = text(d.name, 120);
    const overall = rating(d.overall), digitalRelevance = rating(d.digitalRelevance), esgRelevance = rating(d.esgRelevance);
    const contact = d.contact === "yes" || d.contact === "no" ? d.contact : null;
    if (!name || !overall || !digitalRelevance || !esgRelevance || !contact)
      return Response.json({ error: "Please enter your name, answer the three rating questions and let us know if we may contact you." }, { status: 400 });
    await saveFeedback({
      name, overall, digitalRelevance, esgRelevance, contact,
      digitalAreas: pick(d.digitalAreas, DIGITAL_AREAS), digitalAreasOther: text(d.digitalAreasOther, 200),
      esgAreas: pick(d.esgAreas, ESG_AREAS), esgAreasOther: text(d.esgAreasOther, 200),
      suggestions: text(d.suggestions, 2000),
      services: contact === "yes" ? pick(d.services, SERVICES) : [],
    });
    return Response.json({ success: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Feedback could not be saved", error instanceof Error ? error.message : "Unknown error");
    return Response.json({ error: "We couldn’t save your feedback. Please try again shortly." }, { status: 503 });
  }
}
