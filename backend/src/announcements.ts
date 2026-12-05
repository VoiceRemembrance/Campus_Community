import { Router } from "express";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "./prisma";
import { auth } from "./middleware";

const router=Router();router.use(auth);
const querySchema=z.object({page:z.coerce.number().int().min(1).default(1),limit:z.coerce.number().int().min(1).max(100).default(20),search:z.string().trim().max(120).optional(),category:z.string().trim().max(80).optional()});
const publicFields={id:true,title:true,body:true,category:true,publishedAt:true,createdAt:true,updatedAt:true,author:{select:{id:true,name:true}}} satisfies Prisma.AnnouncementSelect;
router.get("/",async(req,res,next)=>{try{
 const {page,limit,search,category}=querySchema.parse(req.query);
 const where:Prisma.AnnouncementWhereInput={published:true,...(search?{OR:[{title:{contains:search,mode:"insensitive"}},{body:{contains:search,mode:"insensitive"}}]}:{}),...(category?{category:{equals:category,mode:"insensitive"}}:{})};
 const [items,total]=await Promise.all([prisma.announcement.findMany({where,select:publicFields,orderBy:[{publishedAt:"desc"},{createdAt:"desc"}],skip:(page-1)*limit,take:limit}),prisma.announcement.count({where})]);
 res.json({success:true,data:{items,pagination:{page,limit,total,hasMore:page*limit<total}}});
}catch(e){next(e);}});
router.get("/:id",async(req,res,next)=>{try{
 const parsed=z.string().uuid().safeParse(req.params.id);if(!parsed.success)return res.status(400).json({success:false,message:"Invalid announcement ID"});
 const item=await prisma.announcement.findFirst({where:{id:parsed.data,published:true},select:publicFields});
 if(!item)return res.status(404).json({success:false,message:"Announcement not found"});
 res.json({success:true,data:item});
}catch(e){next(e);}});
export default router;
