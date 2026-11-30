import { redirect } from "next/navigation";
import { organiserAccess } from "../../../lib/organiser-auth";
import FeedbackDashboard from "./feedback-dashboard";
import "../admin.css";
export const dynamic="force-dynamic";
export const metadata={title:"Feedback | Axcelasia RSVP",robots:{index:false,follow:false}};
export default async function AdminFeedback(){
 const {authorised}=await organiserAccess();
 if(!authorised)redirect("/admin");
 return <FeedbackDashboard signOutUrl="/api/admin/logout"/>;
}
