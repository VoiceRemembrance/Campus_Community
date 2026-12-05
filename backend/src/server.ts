import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import {env} from "./config";
import {prisma} from "./prisma";
import authRoutes from "./auth";
import {auth,errors,requestLogger} from "./middleware";
import clubsRoutes from "./clubs";
import eventsRoutes, {myEventsRouter} from "./events";
import announcementsRoutes from "./announcements";
import resourcesRoutes from "./resources";
import discussionsRoutes, {commentsRouter} from "./discussions";
import bookmarksRoutes from "./bookmarks";
import notificationsRoutes from "./notifications";
import uploadsRoutes from "./uploads";
import pushTokensRoutes from "./pushTokens";
const app=express();
app.use(requestLogger);
app.use(helmet());
app.use(cors({origin:env.CORS_ORIGIN==="*" ? true : env.CORS_ORIGIN.split(","),exposedHeaders:["X-Request-ID"]}));
app.use(express.json({limit:"1mb"}));
app.use(rateLimit({windowMs:15*60*1000,limit:200}));
app.get("/api/v1/health",async(req,res)=>{
 try{
  await prisma.$queryRaw`SELECT 1`;
  res.json({success:true,service:"campus-community-api",dependencies:{database:"ok"}});
 }catch(error){
  console.error(JSON.stringify({level:"error",event:"database_health_check_failed",requestId:req.requestId,errorType:error instanceof Error?error.name:"UnknownError"}));
  res.status(503).json({success:false,service:"campus-community-api",dependencies:{database:"unavailable"}});
 }
});
app.use("/api/v1/auth",authRoutes);
app.use("/api/v1/clubs", clubsRoutes);
app.use("/api/v1/events", eventsRoutes);
app.use("/api/v1/users/me/events", myEventsRouter);
app.use("/api/v1/announcements", announcementsRoutes);
app.use("/api/v1/resources", resourcesRoutes);
app.use("/api/v1/discussions", discussionsRoutes);
app.use("/api/v1/comments", commentsRouter);
app.use("/api/v1/bookmarks", bookmarksRoutes);
app.use("/api/v1/notifications", notificationsRoutes);
app.use("/api/v1/uploads", uploadsRoutes);
app.use("/api/v1/push-tokens",pushTokensRoutes);
app.use("/api/v1/users/me/clubs", auth, async (req,res,next)=>{
 try {
  const page=Math.max(1,Number(req.query.page)||1), limit=Math.min(100,Math.max(1,Number(req.query.limit)||20));
  const [items,total]=await Promise.all([
   prisma.clubMembership.findMany({where:{userId:req.user!.id,status:"ACTIVE"},include:{club:{include:{_count:{select:{memberships:{where:{status:"ACTIVE"}}}}}}},orderBy:{joinedAt:"desc"},skip:(page-1)*limit,take:limit}),
   prisma.clubMembership.count({where:{userId:req.user!.id,status:"ACTIVE"}})
  ]);
  res.json({success:true,data:{items:items.map(m=>({...m.club,memberCount:m.club._count.memberships,isJoined:true,joinedAt:m.joinedAt})),pagination:{page,limit,total,hasMore:page*limit<total}}});
 } catch(error){next(error);}
});
app.use((req,res)=>res.status(404).json({success:false,message:"Route not found"}));
app.use(errors);
const server=app.listen(env.PORT,"0.0.0.0",()=>console.log(JSON.stringify({level:"info",event:"server_started",port:env.PORT})));
let shuttingDown=false;
function shutdown(signal:string){
 if(shuttingDown)return;
 shuttingDown=true;
 console.log(JSON.stringify({level:"info",event:"server_shutdown_started",signal}));
 const forceExit=setTimeout(()=>{console.error(JSON.stringify({level:"error",event:"server_shutdown_timeout"}));process.exit(1);},25000);
 forceExit.unref();
 server.close(error=>{
  void prisma.$disconnect().then(()=>{
   clearTimeout(forceExit);
   if(error){console.error(JSON.stringify({level:"error",event:"server_shutdown_failed",errorType:error.name}));process.exit(1);}
   console.log(JSON.stringify({level:"info",event:"server_shutdown_completed"}));
   process.exit(0);
  }).catch(disconnectError=>{
   clearTimeout(forceExit);
   console.error(JSON.stringify({level:"error",event:"database_disconnect_failed",errorType:disconnectError instanceof Error?disconnectError.name:"UnknownError"}));
   process.exit(1);
  });
 });
}
process.on("SIGTERM",()=>shutdown("SIGTERM"));
process.on("SIGINT",()=>shutdown("SIGINT"));
server.on("error",error=>{
 console.error(JSON.stringify({level:"error",event:"server_start_failed",errorType:error.name}));
 process.exitCode=1;
 void prisma.$disconnect();
});
