// Answer options for the post-event feedback form, shared by the form and the /api/feedback validation.
export const DIGITAL_AREAS = [
  "Finance automation",
  "Operations and intelligent workflows",
  "People and workforce productivity",
  "Risk, governance and compliance",
  "Data and business intelligence",
  "Enterprise knowledge management",
  "AI-powered content and video creation",
  "Digital and AI transformation strategy",
];
export const ESG_AREAS = [
  "ESG strategy and roadmap",
  "Sustainability reporting and disclosures",
  "Climate risk and carbon management",
  "ESG governance and regulatory compliance",
  "ESG data management and digitalisation",
];
export const SERVICES = ["Digital Transformation & AI Solutions", "ESG & Sustainability Advisory"];

export type Feedback = {
  id: string; name: string; overall: number; digitalRelevance: number; digitalAreas: string[]; digitalAreasOther: string;
  esgRelevance: number; esgAreas: string[]; esgAreasOther: string; suggestions: string; contact: "yes" | "no"; services: string[];
  createdAt: string;
  // Registration matched by name (null when no registration has the same name)
  match: { designation: string; company: string; email: string; phone: string } | null;
};
