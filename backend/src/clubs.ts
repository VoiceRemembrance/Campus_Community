import { Router } from "express";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "./prisma";
import { auth } from "./middleware";

const router=Router();
const idSchema=z.string().uuid();
const pageSchema=z.object({page:z.coerce.number().int().min(1).default(1),limit:z.coerce.number().int().min(1).max(100).default(20),search:z.string().trim().max(100).optional(),category:z.string().trim().max(80).optional()});
const activeMembership={status:"ACTIVE" as const};
router.use(auth);

router.get("/",async(req,res,next)=>{try{
 const {page,limit,search,category}=pageSchema.parse(req.query);
 const where:Prisma.ClubWhereInput={...(search?{OR:[{name:{contains:search,mode:"insensitive"}},{description:{contains:search,mode:"insensitive"}}]}:{}),...(category?{category:{equals:category,mode:"insensitive"}}:{})};
 const [clubs,total,joined]=await Promise.all([
  prisma.club.findMany({where,orderBy:{name:"asc"},skip:(page-1)*limit,take:limit,include:{_count:{select:{memberships:{where:activeMembership}}},memberships:{where:{...activeMembership,userId:req.user!.id},select:{id:true}}}}),
  prisma.club.count({where}),
  prisma.clubMembership.findMany({where:{userId:req.user!.id,status:"ACTIVE"},select:{clubId:true}})
 ]);
 const joinedIds=new Set(joined.map(x=>x.clubId));
 res.json({success:true,data:{items:clubs.map(({_count,memberships,...club})=>({...club,memberCount:_count.memberships,isJoined:memberships.length>0||joinedIds.has(club.id)})),pagination:{page,limit,total,hasMore:page*limit<total}}});
}catch(e){next(e);}});

router.get("/:id",async(req,res,next)=>{try{
 const parsed=idSchema.safeParse(req.params.id); if(!parsed.success)return res.status(400).json({success:false,message:"Invalid club ID"});
 const club=await prisma.club.findUnique({where:{id:parsed.data},include:{_count:{select:{memberships:{where:activeMembership}}},memberships:{where:{...activeMembership,userId:req.user!.id},select:{id:true}}}});
 if(!club)return res.status(404).json({success:false,message:"Club not found"});
 const {_count,memberships,...data}=club;res.json({success:true,data:{...data,memberCount:_count.memberships,isJoined:memberships.length>0}});
}catch(e){next(e);}});

router.post("/:id/join",async(req,res,next)=>{try{
 if(req.user!.role!=="STUDENT")return res.status(403).json({success:false,message:"Only students can join clubs"});
 const parsed=idSchema.safeParse(req.params.id);if(!parsed.success)return res.status(400).json({success:false,message:"Invalid club ID"});
 const result=await prisma.$transaction(async tx=>{
  const club=await tx.club.findUnique({where:{id:parsed.data},select:{id:true}});if(!club)return null;
  const membership=await tx.clubMembership.upsert({where:{userId_clubId:{userId:req.user!.id,clubId:club.id}},create:{userId:req.user!.id,clubId:club.id},update:{status:"ACTIVE",joinedAt:new Date()}});
  const memberCount=await tx.clubMembership.count({where:{clubId:club.id,status:"ACTIVE"}});return {membership,memberCount};
 });
 if(!result)return res.status(404).json({success:false,message:"Club not found"});
 res.status(200).json({success:true,data:{...result.membership,memberCount:result.memberCount},message:"Joined club"});
}catch(e){next(e);}});

router.delete("/:id/join",async(req,res,next)=>{try{
 if(req.user!.role!=="STUDENT")return res.status(403).json({success:false,message:"Only students can leave clubs"});
 const parsed=idSchema.safeParse(req.params.id);if(!parsed.success)return res.status(400).json({success:false,message:"Invalid club ID"});
 const club=await prisma.club.findUnique({where:{id:parsed.data},select:{id:true}});if(!club)return res.status(404).json({success:false,message:"Club not found"});
 const result=await prisma.$transaction(async tx=>{
  await tx.clubMembership.deleteMany({where:{userId:req.user!.id,clubId:club.id,status:"ACTIVE"}});
  const memberCount=await tx.clubMembership.count({where:{clubId:club.id,status:"ACTIVE"}});return memberCount;
 });
 res.json({success:true,data:{clubId:club.id,isJoined:false,memberCount:result},message:"Left club"});
}catch(e){next(e);}});

router.get("/:id/members",async(req,res,next)=>{try{
 const parsed=idSchema.safeParse(req.params.id);if(!parsed.success)return res.status(400).json({success:false,message:"Invalid club ID"});
 const {page,limit}=pageSchema.parse(req.query);
 const club=await prisma.club.findUnique({where:{id:parsed.data},select:{id:true}});if(!club)return res.status(404).json({success:false,message:"Club not found"});
 const where={clubId:club.id,status:"ACTIVE" as const};
 const [items,total]=await Promise.all([prisma.clubMembership.findMany({where,select:{joinedAt:true,user:{select:{id:true,name:true,avatarUrl:true}}},orderBy:{joinedAt:"desc"},skip:(page-1)*limit,take:limit}),prisma.clubMembership.count({where})]);
 res.json({success:true,data:{items,pagination:{page,limit,total,hasMore:page*limit<total}}});
}catch(e){next(e);}});
export default router;
