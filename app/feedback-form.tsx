"use client";
import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";

const DIGITAL_AREAS = [
  "Finance automation",
  "Operations and intelligent workflows",
  "People and workforce productivity",
  "Risk, governance and compliance",
  "Data and business intelligence",
  "Enterprise knowledge management",
  "AI-powered content and video creation",
  "Digital and AI transformation strategy",
];
const ESG_AREAS = [
  "ESG strategy and roadmap",
  "Sustainability reporting and disclosures",
  "Climate risk and carbon management",
  "ESG governance and regulatory compliance",
  "ESG data management and digitalisation",
];
const SERVICES = ["Digital Transformation & AI Solutions", "ESG & Sustainability Advisory"];

function Rating({ name, label, low, high }: { name: string; label: string; low: string; high: string }) {
  return (
    <fieldset className="fb-question">
      <legend>{label} <span>*</span></legend>
      <div className="fb-scale">
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n}><input type="radio" name={name} value={n} required /><span>{n}</span></label>
        ))}
      </div>
      <div className="fb-scale-ends"><span>{low}</span><span>{high}</span></div>
    </fieldset>
  );
}

function Interests({ name, label, options }: { name: string; label: string; options: string[] }) {
  const [other, setOther] = useState(false);
  return (
    <fieldset className="fb-question">
      <legend>{label}</legend>
      <p className="fb-hint">Select all that apply.</p>
      <div className="fb-options">
        {options.map((o) => (
          <label key={o}><input type="checkbox" name={name} value={o} /><span>{o}</span></label>
        ))}
        <label><input type="checkbox" checked={other} onChange={(e) => setOther(e.target.checked)} /><span>Others (please specify)</span></label>
        {other && <input className="fb-other" name={`${name}Other`} maxLength={200} placeholder="Please specify" aria-label="Please specify other areas" />}
      </div>
    </fieldset>
  );
}

export default function FeedbackForm() {
  const [busy, setBusy] = useState(false), [done, setDone] = useState(false), [error, setError] = useState(""), [contact, setContact] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    const form = new FormData(event.currentTarget);
    const data = {
      name: form.get("name"),
      overall: form.get("overall"),
      digitalRelevance: form.get("digitalRelevance"),
      digitalAreas: form.getAll("digitalAreas"),
      digitalAreasOther: form.get("digitalAreasOther") ?? "",
      esgRelevance: form.get("esgRelevance"),
      esgAreas: form.getAll("esgAreas"),
      esgAreasOther: form.get("esgAreasOther") ?? "",
      suggestions: form.get("suggestions"),
      contact: form.get("contact"),
      services: form.getAll("services"),
    };
    try {
      const r = await fetch("/api/feedback", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      if (!r.ok) { const b = await r.json() as { error?: string }; throw new Error(b.error || "Please try again."); }
      setDone(true);
    } catch (e) { setError(e instanceof Error ? e.message : "Please try again."); } finally { setBusy(false); }
  }

  if (done) return (
    <div className="success" role="status">
      <span className="success-icon"><Check size={30} /></span>
      <h2>Thank you.</h2>
      <p>Thank you for your valuable feedback and for being part of our Executive Leadership Roundtable. We look forward to continuing the conversation and supporting your transformation journey.</p>
    </div>
  );

  return (
    <>
      <h2>Share your feedback.</h2>
      <p className="card-description">Thank you for joining us at the Executive Leadership Roundtable. We value your feedback and would appreciate your insights as we continue to deliver meaningful conversations and solutions for business leaders.</p>
      <form onSubmit={submit} className="fb-form">
        <label htmlFor="fb-name">Full name <span>*</span></label>
        <input id="fb-name" name="name" autoComplete="name" required maxLength={120} placeholder="Your full name" />

        <h3 className="fb-section"><b>1</b> Overall Event Experience</h3>
        <Rating name="overall" label="How would you rate your overall experience at the Executive Leadership Roundtable?" low="Poor" high="Excellent" />

        <h3 className="fb-section"><b>2</b> Digital &amp; AI</h3>
        <Rating name="digitalRelevance" label="How relevant was the Digital & AI session to your organisation?" low="Not relevant" high="Highly relevant" />
        <Interests name="digitalAreas" label="Which areas of Digital & AI transformation are of greatest interest to your organisation?" options={DIGITAL_AREAS} />

        <h3 className="fb-section"><b>3</b> ESG</h3>
        <Rating name="esgRelevance" label="How relevant was the ESG session to your organisation?" low="Not relevant" high="Highly relevant" />
        <Interests name="esgAreas" label="Which areas of ESG are of greatest interest to your organisation?" options={ESG_AREAS} />

        <h3 className="fb-section"><b>4</b> Additional Feedback</h3>
        <fieldset className="fb-question">
          <legend><label htmlFor="fb-suggestions">Do you have any feedback or suggestions on how we can improve our future events?</label></legend>
          <p className="fb-hint">Optional.</p>
          <textarea id="fb-suggestions" name="suggestions" rows={4} maxLength={2000} placeholder="Your feedback or suggestions" />
        </fieldset>

        <h3 className="fb-section"><b>5</b> Let Us Continue the Conversation</h3>
        <fieldset className="fb-question">
          <legend>Would you like our team to contact you to explore how Axcelasia can support your organisation? <span>*</span></legend>
          <div className="fb-options">
            <label><input type="radio" name="contact" value="yes" required onChange={() => setContact("yes")} /><span>Yes, I would be interested.</span></label>
            <label><input type="radio" name="contact" value="no" required onChange={() => setContact("no")} /><span>Not at this time.</span></label>
          </div>
        </fieldset>
        {contact === "yes" && (
          <fieldset className="fb-question">
            <legend>Which services would you like to explore further?</legend>
            <p className="fb-hint">Select all that apply. We will use the contact details from your registration.</p>
            <div className="fb-options">
              {SERVICES.map((s) => <label key={s}><input type="checkbox" name="services" value={s} /><span>{s}</span></label>)}
            </div>
          </fieldset>
        )}

        {error && <p className="error" role="alert">{error}</p>}
        <button className="submit" disabled={busy} type="submit">{busy ? "Submitting…" : "Submit feedback"}<ArrowRight size={19} /></button>
      </form>
    </>
  );
}
