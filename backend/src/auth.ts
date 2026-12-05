import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { createHash } from "node:crypto";
import { prisma } from "./prisma";
import { env } from "./config";
import { auth } from "./middleware";

const router=Router();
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
router.post("/login",async(req,res,next)=>{try{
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
 await prisma.refreshToken.update({where:{id:old.id},data:{revokedAt:new Date()}});
 const u=await prisma.user.findUniqueOrThrow({where:{id:p.sub}});
 const rt=refresh(u.id);
 await prisma.refreshToken.create({data:{userId:u.id,tokenHash:hash(rt),expiresAt:new Date(Date.now()+30*86400000)}});
 res.json({success:true,data:{accessToken:access(u.id,u.role),refreshToken:rt}});
}catch(e){next(e);}});
router.post("/logout",auth,async(req,res,next)=>{try{
 const t=z.string().parse(req.body.refreshToken);
 await prisma.refreshToken.updateMany({where:{userId:req.user!.id,tokenHash:hash(t),revokedAt:null},data:{revokedAt:new Date()}});
 res.json({success:true,message:"Logged out"});
}catch(e){next(e);}});
router.post("/forgot-password",(_req,res)=>res.status(501).json({success:false,message:"Email delivery is not configured yet."}));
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
