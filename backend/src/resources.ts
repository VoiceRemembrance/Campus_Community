import { Router } from "express";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "./prisma";
import { auth } from "./middleware";

const router=Router();router.use(auth);
const querySchema=z.object({page:z.coerce.number().int().min(1).default(1),limit:z.coerce.number().int().min(1).max(100).default(20),search:z.string().trim().max(120).optional(),category:z.string().trim().max(80).optional()});
const select={id:true,title:true,description:true,category:true,fileUrl:true,mimeType:true,createdAt:true,uploader:{select:{id:true,name:true}}} satisfies Prisma.ResourceSelect;
router.get("/",async(req,res,next)=>{try{
 const {page,limit,search,category}=querySchema.parse(req.query);
 const where:Prisma.ResourceWhereInput={...(search?{OR:[{title:{contains:search,mode:"insensitive"}},{description:{contains:search,mode:"insensitive"}}]}:{}),...(category?{category:{equals:category,mode:"insensitive"}}:{})};
 const [items,total]=await Promise.all([prisma.resource.findMany({where,select,orderBy:{createdAt:"desc"},skip:(page-1)*limit,take:limit}),prisma.resource.count({where})]);
 res.json({success:true,data:{items,pagination:{page,limit,total,hasMore:page*limit<total}}});
}catch(e){next(e);}});
router.get("/:id",async(req,res,next)=>{try{
 const parsed=z.string().uuid().safeParse(req.params.id);if(!parsed.success)return res.status(400).json({success:false,message:"Invalid resource ID"});
 const item=await prisma.resource.findUnique({where:{id:parsed.data},select});if(!item)return res.status(404).json({success:false,message:"Resource not found"});
 let fileUrl:string;try{const url=new URL(item.fileUrl);if(url.protocol!=="https:"&&url.protocol!=="http:")throw new Error();fileUrl=url.toString();}catch{return res.status(404).json({success:false,message:"Resource file is unavailable"});}
 res.json({success:true,data:{...item,fileUrl}});
}catch(e){next(e);}});
export default router;
