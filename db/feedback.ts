import { getPool, ensureSchema } from "./index";
import type { Feedback } from "../lib/feedback-options";

const globalForFeedback = globalThis as unknown as { feedbackSchemaReady?: Promise<void> };

// Creates the feedback table on first use, alongside the registrations table it is matched against.
async function ensureFeedbackSchema() {
  const pool = getPool();
  await ensureSchema(pool);
  globalForFeedback.feedbackSchemaReady ??= pool
    .query(
      `CREATE TABLE IF NOT EXISTS feedback (
        id                  uuid        PRIMARY KEY,
        name                text        NOT NULL,
        overall             smallint    NOT NULL CHECK (overall BETWEEN 1 AND 5),
        digital_relevance   smallint    NOT NULL CHECK (digital_relevance BETWEEN 1 AND 5),
        digital_areas       jsonb       NOT NULL DEFAULT '[]',
        digital_areas_other text        NOT NULL DEFAULT '',
        esg_relevance       smallint    NOT NULL CHECK (esg_relevance BETWEEN 1 AND 5),
        esg_areas           jsonb       NOT NULL DEFAULT '[]',
        esg_areas_other     text        NOT NULL DEFAULT '',
        suggestions         text        NOT NULL DEFAULT '',
        contact             text        NOT NULL CHECK (contact IN ('yes', 'no')),
        services            jsonb       NOT NULL DEFAULT '[]',
        created_at          timestamptz NOT NULL DEFAULT now()
      )`,
    )
    .then(() => undefined)
    .catch((error) => { globalForFeedback.feedbackSchemaReady = undefined; throw error; });
  await globalForFeedback.feedbackSchemaReady;
  return pool;
}

export type NewFeedback = Omit<Feedback, "id" | "createdAt" | "match">;

export async function saveFeedback(f: NewFeedback): Promise<void> {
  const pool = await ensureFeedbackSchema();
  await pool.query(
    `INSERT INTO feedback (id, name, overall, digital_relevance, digital_areas, digital_areas_other, esg_relevance, esg_areas, esg_areas_other, suggestions, contact, services)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
    [crypto.randomUUID(), f.name, f.overall, f.digitalRelevance, JSON.stringify(f.digitalAreas), f.digitalAreasOther,
      f.esgRelevance, JSON.stringify(f.esgAreas), f.esgAreasOther, f.suggestions, f.contact, JSON.stringify(f.services)],
  );
}

// Newest first. Each response is matched to the latest registration with the same name
// (case- and spacing-insensitive) so organisers see company, email and phone without asking guests again.
export async function listFeedback(): Promise<Feedback[]> {
  const pool = await ensureFeedbackSchema();
  const { rows } = await pool.query(
    `SELECT f.*, r.designation AS r_designation, r.company AS r_company, r.email AS r_email, r.phone AS r_phone, r.id IS NOT NULL AS matched
       FROM feedback f
       LEFT JOIN LATERAL (
         SELECT id, designation, company, email, phone FROM registrations r
          WHERE lower(regexp_replace(trim(r.name), '\\s+', ' ', 'g')) = lower(regexp_replace(trim(f.name), '\\s+', ' ', 'g'))
          ORDER BY r.created_at DESC LIMIT 1
       ) r ON true
      ORDER BY f.created_at DESC, f.id DESC`,
  );
  return rows.map((r) => ({
    id: r.id, name: r.name, overall: r.overall, digitalRelevance: r.digital_relevance, digitalAreas: r.digital_areas,
    digitalAreasOther: r.digital_areas_other, esgRelevance: r.esg_relevance, esgAreas: r.esg_areas, esgAreasOther: r.esg_areas_other,
    suggestions: r.suggestions, contact: r.contact, services: r.services, createdAt: (r.created_at as Date).toISOString(),
    match: r.matched ? { designation: r.r_designation ?? "", company: r.r_company, email: r.r_email ?? "", phone: r.r_phone } : null,
  }));
}
