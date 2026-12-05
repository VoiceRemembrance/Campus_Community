import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { createHash, randomBytes } from "node:crypto";
import { prisma } from "./prisma";
import { env } from "./config";
import { auth } from "./middleware";
import rateLimit from "express-rate-limit";
import {emailConfigured,sendPasswordResetEmail} from "./email";

const router=Router();
const recoveryLimit=rateLimit({windowMs:15*60*1000,limit:5,standardHeaders:true,legacyHeaders:false,message:{success:false,message:"Too many password recovery requests. Try again later."}});
const loginLimit=rateLimit({windowMs:15*60*1000,limit:10,standardHeaders:true,legacyHeaders:false,message:{success:false,message:"Too many sign-in attempts. Try again later."}});
const reg=z.object({name:z.string().trim().min(2).max(100),email:z.email().transform(v=>v.toLowerCase()),password:z.string().min(8).max(72)});
function access(id:string,role:string){return jwt.sign({sub:id,role},env.JWT_ACCESS_SECRET,{expiresIn:"15m"});}
function refresh(id:string){return jwt.sign({sub:id,typ:"refresh"},env.JWT_REFRESH_SECRET,{expiresIn:"30d"});}
function hash(t:string){return createHash("sha256").update(t).digest("hex");}

router.post("/register",async(req,res,next)=>{try{
 const v=reg.parse(req.body);
 if(await prisma.user.findUnique({where:{email:v.email}})) return res.status(409).json({success:false,message:"Email already registered"});
 const user=await prisma.user.create({data:{name:v.name,email:v.email,passwordHash:await bcrypt.hash(v.password,12),role:"STUDENT"},select:{id:true,name:true,email:true,role:true}});
 const rt=refresh(user.id);
 await prisma.refreshToken.create({data:{userId:user.id,tokenHash:hash(rt),expiresAt:new Date(Date.now()+30*86400000)}});
 res.status(201).json({success:true,data:{user,accessToken:access(user.id,user.role),refreshToken:rt}});
}catch(e){next(e);}});
router.post("/login",loginLimit,async(req,res,next)=>{try{
 const v=z.object({email:z.email(),password:z.string().min(1)}).parse(req.body);
 const u=await prisma.user.findUnique({where:{email:v.email.toLowerCase()}});
 if(!u||!(await bcrypt.compare(v.password,u.passwordHash))) return res.status(401).json({success:false,message:"Invalid email or password"});
 const rt=refresh(u.id);
 await prisma.refreshToken.create({data:{userId:u.id,tokenHash:hash(rt),expiresAt:new Date(Date.now()+30*86400000)}});
 res.json({success:true,data:{user:{id:u.id,name:u.name,email:u.email,role:u.role},accessToken:access(u.id,u.role),refreshToken:rt}});
}catch(e){next(e);}});
router.post("/refresh",async(req,res,next)=>{try{
 const t=z.string().parse(req.body.refreshToken);
 const p=jwt.verify(t,env.JWT_REFRESH_SECRET) as jwt.JwtPayload;
 if(typeof p.sub!=="string") return res.status(401).json({success:false,message:"Invalid refresh token"});
 const old=await prisma.refreshToken.findUnique({where:{tokenHash:hash(t)}});
 if(!old||old.revokedAt||old.expiresAt<new Date()) return res.status(401).json({success:false,message:"Refresh token expired or revoked"});
 const rotated=await prisma.$transaction(async tx=>{
  const revoked=await tx.refreshToken.updateMany({where:{id:old.id,revokedAt:null,expiresAt:{gt:new Date()}},data:{revokedAt:new Date()}});
  if(!revoked.count)return null;
  const u=await tx.user.findUnique({where:{id:p.sub},select:{id:true,role:true}});if(!u)return null;
  const rt=refresh(u.id);await tx.refreshToken.create({data:{userId:u.id,tokenHash:hash(rt),expiresAt:new Date(Date.now()+30*86400000)}});
  return {user:u,refreshToken:rt};
 });
 if(!rotated)return res.status(401).json({success:false,message:"Refresh token expired or revoked"});
 res.json({success:true,data:{accessToken:access(rotated.user.id,rotated.user.role),refreshToken:rotated.refreshToken}});
}catch(e){next(e);}});
router.post("/logout",auth,async(req,res,next)=>{try{
 const t=z.string().parse(req.body.refreshToken);
 await prisma.refreshToken.updateMany({where:{userId:req.user!.id,tokenHash:hash(t),revokedAt:null},data:{revokedAt:new Date()}});
 res.json({success:true,message:"Logged out"});
}catch(e){next(e);}});
router.post("/forgot-password",recoveryLimit,async(req,res,next)=>{try{
 if(!emailConfigured()||!env.PASSWORD_RESET_URL)return res.status(503).json({success:false,message:"Password recovery email is temporarily unavailable. Please try again later."});
 const {email}=z.object({email:z.email().transform(v=>v.toLowerCase())}).parse(req.body);
 const user=await prisma.user.findUnique({where:{email}});
 if(user){
  const token=randomBytes(32).toString("hex");
  await prisma.passwordResetToken.updateMany({where:{userId:user.id,usedAt:null},data:{usedAt:new Date()}});
  await prisma.passwordResetToken.create({data:{userId:user.id,tokenHash:hash(token),expiresAt:new Date(Date.now()+30*60*1000)}});
  try{await sendPasswordResetEmail(user.email,token);}catch(error){await prisma.passwordResetToken.updateMany({where:{tokenHash:hash(token),usedAt:null},data:{usedAt:new Date()}});console.error(JSON.stringify({level:"error",event:"password_reset_email_failed",requestId:req.requestId,errorType:error instanceof Error?error.name:"UnknownError"}));return res.status(502).json({success:false,message:"Password recovery email could not be sent. Please try again later."});}
 }
 res.json({success:true,data:null,message:"If an account exists for that address, password reset instructions have been sent."});
}catch(e){next(e);}});
router.post("/reset-password",recoveryLimit,async(req,res,next)=>{try{
 const {token,password}=z.object({token:z.string().min(32),password:z.string().min(8).max(72).regex(/[A-Za-z]/).regex(/\d/)}).parse(req.body);
 const tokenHash=hash(token);
 const reset=await prisma.passwordResetToken.findUnique({where:{tokenHash}});
 if(!reset||reset.usedAt||reset.expiresAt<=new Date()) return res.status(400).json({success:false,message:"Reset token is invalid or expired"});
 const updated=await prisma.$transaction(async tx=>{
  const claimed=await tx.passwordResetToken.updateMany({where:{id:reset.id,usedAt:null,expiresAt:{gt:new Date()}},data:{usedAt:new Date()}});
  if(!claimed.count) return false;
  await tx.user.update({where:{id:reset.userId},data:{passwordHash:await bcrypt.hash(password,12)}});
  await tx.refreshToken.updateMany({where:{userId:reset.userId,revokedAt:null},data:{revokedAt:new Date()}});
  return true;
 });
 if(!updated) return res.status(400).json({success:false,message:"Reset token is invalid or expired"});
 res.json({success:true,data:null,message:"Password updated"});
}catch(e){next(e);}});
router.get("/me", auth, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: {
        id: req.user!.id
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true
      }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    res.json({
      success: true,
      data: user
    });

  } catch (error) {
    next(error);
  }
});
export default router;
