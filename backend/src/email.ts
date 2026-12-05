import {env} from "./config";

export function emailConfigured(){return Boolean(env.RESEND_API_KEY&&env.EMAIL_FROM);}
export async function sendPasswordResetEmail(to:string,token:string){
 if(!env.RESEND_API_KEY||!env.EMAIL_FROM||!env.PASSWORD_RESET_URL)throw new Error("Password reset email is not configured");
 if(env.NODE_ENV==="production"&&new URL(env.PASSWORD_RESET_URL).protocol!=="https:")throw new Error("Password reset URL must use HTTPS in production");
 const link=new URL(env.PASSWORD_RESET_URL);link.searchParams.set("token",token);
 const html=`<!doctype html><html><body style="margin:0;background:#f3f6fb;font-family:Arial,sans-serif;color:#15294b"><table role="presentation" width="100%"><tr><td align="center" style="padding:32px 12px"><table role="presentation" width="600" style="max-width:600px;background:#fff;border-radius:16px;padding:32px"><tr><td><h1 style="color:#15294b">${escapeHtml(env.APP_NAME)}</h1><h2>Reset your password</h2><p>We received a request to reset your password. This link expires in 30 minutes and can only be used once.</p><p style="margin:28px 0"><a href="${escapeHtml(link.toString())}" style="background:#2448b8;color:#fff;padding:14px 22px;border-radius:8px;text-decoration:none">Reset password</a></p><p>If you did not request this, you can ignore this email. Your password will not change.</p><p style="color:#65758b;font-size:12px">If the button does not work, copy this link: ${escapeHtml(link.toString())}</p></td></tr></table></td></tr></table></body></html>`;
 const text=`${env.APP_NAME}\n\nReset your password using this link (expires in 30 minutes; single use):\n${link}\n\nIf you did not request this, ignore this email. Your password will not change.`;
 const response=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:`Bearer ${env.RESEND_API_KEY}`,"Content-Type":"application/json"},body:JSON.stringify({from:env.EMAIL_FROM,to:[to],subject:`Reset your ${env.APP_NAME} password`,html,text}),signal:AbortSignal.timeout(10000)});
 if(!response.ok){const err=new Error("Email provider request failed");Object.assign(err,{status:response.status});throw err;}
}
function escapeHtml(value:string){return value.replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]!));}
