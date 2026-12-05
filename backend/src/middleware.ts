import {Request,Response,NextFunction} from "express";
import jwt from "jsonwebtoken";
import {randomUUID} from "node:crypto";
import {env} from "./config";
import {prisma} from "./prisma";
declare global { namespace Express { interface Request { user?:{id:string;role:string}; requestId?:string; safePath?:string } } }
const safePathParts=new Set(["api","v1","health","auth","register","login","refresh","logout","forgot-password","reset-password","users","me","clubs","join","members","events","announcements","resources","discussions","comments","bookmarks","notifications","uploads","push-tokens","unread-count","read-all","read","profile-picture","resource","club-image","event-banner","current"]);
function safePathTemplate(path:string){return path.split("/").map(part=>!part?"":safePathParts.has(part)?part:":param").join("/");}
export function requestLogger(req:Request,res:Response,next:NextFunction){
 req.requestId=randomUUID();
 req.safePath=safePathTemplate(req.path);
 res.setHeader("X-Request-ID",req.requestId);
 const started=Date.now();
 res.on("finish",()=>console.log(JSON.stringify({level:"info",event:"http_request_completed",requestId:req.requestId,method:req.method,path:req.safePath,status:res.statusCode,durationMs:Date.now()-started})));
 next();
}
export function auth(req:Request,res:Response,next:NextFunction){
 const h=req.headers.authorization;
 if(!h?.startsWith("Bearer ")) return res.status(401).json({success:false,message:"Authentication required"});
 try{const p=jwt.verify(h.slice(7),env.JWT_ACCESS_SECRET) as jwt.JwtPayload;
 if(typeof p.sub!=="string"||typeof p.role!=="string") throw new Error();
 req.user={id:p.sub,role:p.role}; next();
 }catch{return res.status(401).json({success:false,message:"Invalid or expired access token"});}
}
export async function admin(req:Request,res:Response,next:NextFunction){
 if(!req.user) return res.status(401).json({success:false,message:"Authentication required"});
 try{
  const user=await prisma.user.findUnique({where:{id:req.user.id},select:{role:true}});
  if(user?.role!=="ADMIN") return res.status(403).json({success:false,message:"Administrator permission required"});
  next();
 }catch(error){next(error);}
}
export function errors(err:unknown,req:Request,res:Response,_next:NextFunction){
 if(err && typeof err==="object" && "issues" in err) return res.status(400).json({success:false,message:"Validation failed"});
 const status=err&&typeof err==="object"&&"status" in err&&typeof err.status==="number"?err.status:500;
 if(status>=500){
  const code=err&&typeof err==="object"&&"code" in err&&typeof err.code==="string"&&/^P\d{4}$/.test(err.code)?err.code:undefined;
  console.error(JSON.stringify({level:"error",event:"http_request_failed",requestId:req.requestId,method:req.method,path:req.safePath,status,errorType:err instanceof Error?err.name:"UnknownError",...(code?{errorCode:code}:{})}));
 }
 return res.status(status).json({success:false,message:status>=500?"Internal server error":err instanceof Error?err.message:"Request failed"});
}
