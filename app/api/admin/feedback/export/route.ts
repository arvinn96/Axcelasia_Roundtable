import { requireOrganiserApi } from "../../../../../lib/organiser-auth";
import { listFeedback } from "../../../../../db/feedback";
import { registrationDate } from "../../../../../lib/rsvp-filters";
import { createWorkbook } from "../../../../../lib/xlsx";
export const dynamic="force-dynamic";
const HEADER=["Submitted at (MYT)","Full name","Matched to registration","Designation (from RSVP)","Company (from RSVP)","Email (from RSVP)","Phone (from RSVP)","Overall experience (1-5)","Digital & AI relevance (1-5)","Digital & AI areas of interest","Digital & AI other","ESG relevance (1-5)","ESG areas of interest","ESG other","Suggestions","Contact requested","Services to explore"];
export async function GET(){
  const denied=await requireOrganiserApi();if(denied)return denied;
  try{
    const rows=(await listFeedback()).map(f=>[registrationDate(f.createdAt),f.name,f.match?"Yes":"No — check name",f.match?.designation??"",f.match?.company??"",f.match?.email??"",f.match?.phone??"",String(f.overall),String(f.digitalRelevance),f.digitalAreas.join("; "),f.digitalAreasOther,String(f.esgRelevance),f.esgAreas.join("; "),f.esgAreasOther,f.suggestions,f.contact==="yes"?"Yes":"Not at this time",f.services.join("; ")]);
    const data=createWorkbook(rows,HEADER,"Feedback responses");
    return new Response(data as BodyInit,{headers:{"Content-Type":"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet","Content-Disposition":`attachment; filename="axcelasia-feedback-${new Date().toISOString().slice(0,10)}.xlsx"`,"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});
  }catch{return Response.json({error:"Could not export feedback. Please try again."},{status:503,headers:{"Cache-Control":"no-store"}});}
}
