import { requireOrganiserApi } from "../../../../lib/organiser-auth";
import { listFeedback } from "../../../../db/feedback";
export const dynamic="force-dynamic";
export async function GET(){
  const denied=await requireOrganiserApi();if(denied)return denied;
  try{return Response.json({feedback:await listFeedback(),updatedAt:new Date().toISOString()},{headers:{"Cache-Control":"private, no-store"}});}
  catch{return Response.json({error:"Could not load feedback. Please try again."},{status:503,headers:{"Cache-Control":"no-store"}});}
}
