import {Request,Response,NextFunction} from "express";
import jwt from "jsonwebtoken";
import {env} from "./config";
declare global { namespace Express { interface Request { user?:{id:string;role:string} } } }
export function auth(req:Request,res:Response,next:NextFunction){
 const h=req.headers.authorization;
 if(!h?.startsWith("Bearer ")) return res.status(401).json({success:false,message:"Authentication required"});
 try{const p=jwt.verify(h.slice(7),env.JWT_ACCESS_SECRET) as jwt.JwtPayload;
 if(typeof p.sub!=="string"||typeof p.role!=="string") throw new Error();
 req.user={id:p.sub,role:p.role}; next();
 }catch{return res.status(401).json({success:false,message:"Invalid or expired access token"});}
}
export function admin(req:Request,res:Response,next:NextFunction){
 if(req.user?.role!=="ADMIN") return res.status(403).json({success:false,message:"Administrator permission required"});
 next();
}
export function errors(err:unknown,_req:Request,res:Response,_next:NextFunction){
 if(err && typeof err==="object" && "issues" in err) return res.status(400).json({success:false,message:"Validation failed",details:(err as any).issues});
 console.error(err); return res.status(500).json({success:false,message:"Internal server error"});
}
