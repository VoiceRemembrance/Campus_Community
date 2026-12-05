import { Router } from "express";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "./prisma";
import { auth } from "./middleware";
import {sendPush} from "./push";

const router=Router();router.use(auth);
const idSchema=z.string().uuid();
const querySchema=z.object({page:z.coerce.number().int().min(1).default(1),limit:z.coerce.number().int().min(1).max(100).default(20),search:z.string().trim().max(100).optional(),period:z.enum(["upcoming","past","all"]).default("upcoming")});
const publicEvent={published:true};
const countWhere={status:"REGISTERED" as const};
function shape(e:any,userId:string){return {id:e.id,title:e.title,description:e.description,venue:e.venue,startsAt:e.startsAt,endsAt:e.endsAt,capacity:e.capacity,published:e.published,createdAt:e.createdAt,registrationCount:e._count.registrations,isRegistered:e.registrations.some((r:any)=>r.userId===userId),cancelled:false};}
async function readEvent(id:string,userId:string){return prisma.event.findFirst({where:{id,published:true},include:{_count:{select:{registrations:{where:countWhere}}},registrations:{where:{userId,status:"REGISTERED"},select:{userId:true}}}});}

router.get("/",async(req,res,next)=>{try{
 const {page,limit,search,period}=querySchema.parse(req.query),now=new Date();
 const where:Prisma.EventWhereInput={...publicEvent,...(search?{title:{contains:search,mode:"insensitive"}}:{}),...(period==="upcoming"?{startsAt:{gte:now}}:period==="past"?{startsAt:{lt:now}}:{})};
 const [rows,total]=await Promise.all([prisma.event.findMany({where,orderBy:{startsAt:period==="past"?"desc":"asc"},skip:(page-1)*limit,take:limit,include:{_count:{select:{registrations:{where:countWhere}}},registrations:{where:{userId:req.user!.id,status:"REGISTERED"},select:{userId:true}}}}),prisma.event.count({where})]);
 res.json({success:true,data:{items:rows.map(e=>shape(e,req.user!.id)),pagination:{page,limit,total,hasMore:page*limit<total}}});
}catch(e){next(e);}});
router.get("/:id",async(req,res,next)=>{try{const parsed=idSchema.safeParse(req.params.id);if(!parsed.success)return res.status(400).json({success:false,message:"Invalid event ID"});const event=await readEvent(parsed.data,req.user!.id);if(!event)return res.status(404).json({success:false,message:"Event not found"});res.json({success:true,data:shape(event,req.user!.id)});}catch(e){next(e);}});
router.post("/:id/register",async(req,res,next)=>{try{
 if(req.user!.role!=="STUDENT")return res.status(403).json({success:false,message:"Only students can register for events"});
 const parsed=idSchema.safeParse(req.params.id);if(!parsed.success)return res.status(400).json({success:false,message:"Invalid event ID"});
 const result=await prisma.$transaction(async tx=>{
  const event=await tx.event.findFirst({where:{id:parsed.data,published:true},select:{id:true,startsAt:true,capacity:true}});if(!event)return {kind:"missing" as const};
  if(event.startsAt<=new Date())return {kind:"past" as const};
  const existing=await tx.eventRegistration.findUnique({where:{userId_eventId:{userId:req.user!.id,eventId:event.id}}});
  if(existing?.status==="REGISTERED")return {kind:"duplicate" as const};
  if(event.capacity!==null){const count=await tx.eventRegistration.count({where:{eventId:event.id,status:"REGISTERED"}});if(count>=event.capacity)return {kind:"full" as const};}
  const registration=existing?await tx.eventRegistration.update({where:{id:existing.id},data:{status:"REGISTERED",createdAt:new Date()}}):await tx.eventRegistration.create({data:{userId:req.user!.id,eventId:event.id}});
  const notification=await tx.notification.create({data:{userId:req.user!.id,type:"EVENT",title:"Event registration confirmed",body:`Your place for this event is confirmed.`}});
  return {kind:"ok" as const,registration,notification};
 },{isolationLevel:Prisma.TransactionIsolationLevel.Serializable});
 if(result.kind==="missing")return res.status(404).json({success:false,message:"Event not found or unavailable"});
 if(result.kind==="past")return res.status(400).json({success:false,message:"Registration is closed for past events"});
 if(result.kind==="duplicate")return res.status(409).json({success:false,message:"You are already registered"});
 if(result.kind==="full")return res.status(409).json({success:false,message:"This event is full"});
 void sendPush([req.user!.id],{title:result.notification.title,body:result.notification.body,data:{url:"/(student)/(tabs)/events",notificationId:result.notification.id}});
 res.status(201).json({success:true,data:result.registration,message:"Registration confirmed"});
}catch(e){next(e);}});
router.delete("/:id/register",async(req,res,next)=>{try{
 if(req.user!.role!=="STUDENT")return res.status(403).json({success:false,message:"Only students can cancel registrations"});
 const parsed=idSchema.safeParse(req.params.id);if(!parsed.success)return res.status(400).json({success:false,message:"Invalid event ID"});
 const event=await prisma.event.findFirst({where:{id:parsed.data,published:true},select:{id:true}});if(!event)return res.status(404).json({success:false,message:"Event not found"});
 const result=await prisma.eventRegistration.updateMany({where:{userId:req.user!.id,eventId:event.id,status:"REGISTERED"},data:{status:"CANCELLED"}});
 if(!result.count)return res.status(404).json({success:false,message:"Active registration not found"});
 res.json({success:true,data:{eventId:event.id,isRegistered:false},message:"Registration cancelled"});
}catch(e){next(e);}});

export const myEventsRouter=Router();myEventsRouter.use(auth);myEventsRouter.get("/",async(req,res,next)=>{try{
 const {page,limit,search,period}=querySchema.parse(req.query),now=new Date();
 const where:Prisma.EventWhereInput={published:true,registrations:{some:{userId:req.user!.id,status:"REGISTERED"}},...(search?{title:{contains:search,mode:"insensitive"}}:{}),...(period==="upcoming"?{startsAt:{gte:now}}:period==="past"?{startsAt:{lt:now}}:{})};
 const [rows,total]=await Promise.all([prisma.event.findMany({where,orderBy:{startsAt:"asc"},skip:(page-1)*limit,take:limit,include:{_count:{select:{registrations:{where:countWhere}}},registrations:{where:{userId:req.user!.id,status:"REGISTERED"},select:{userId:true}}}}),prisma.event.count({where})]);
 res.json({success:true,data:{items:rows.map(e=>shape(e,req.user!.id)),pagination:{page,limit,total,hasMore:page*limit<total}}});
}catch(e){next(e);}});
export default router;
