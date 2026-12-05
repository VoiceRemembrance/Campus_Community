import "dotenv/config";
import { z } from "zod";
export const env = z.object({
 NODE_ENV:z.enum(["development","test","production"]).default("development"),
 PORT:z.coerce.number().default(4000),
 DATABASE_URL:z.string().url(),
 JWT_ACCESS_SECRET:z.string().min(32),
 JWT_REFRESH_SECRET:z.string().min(32),
 PASSWORD_RESET_URL:z.string().url().optional(),
 RESEND_API_KEY:z.string().optional(),
 EMAIL_FROM:z.string().optional(),
 APP_NAME:z.string().default("Campus Community Centre"),
 CORS_ORIGIN:z.string().default("*")
 ,CLOUDINARY_CLOUD_NAME:z.string().optional(),CLOUDINARY_API_KEY:z.string().optional(),CLOUDINARY_API_SECRET:z.string().optional()
}).superRefine((value,ctx)=>{
 if(value.JWT_ACCESS_SECRET===value.JWT_REFRESH_SECRET)ctx.addIssue({code:"custom",path:["JWT_REFRESH_SECRET"],message:"JWT secrets must be distinct"});
 if(value.NODE_ENV==="production"&&(value.CORS_ORIGIN==="*"||value.CORS_ORIGIN.split(",").some(origin=>!origin.trim().startsWith("https://"))))ctx.addIssue({code:"custom",path:["CORS_ORIGIN"],message:"Production CORS origins must be explicit HTTPS origins"});
}).parse(process.env);
