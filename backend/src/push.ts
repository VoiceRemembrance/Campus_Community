import {prisma} from "./prisma";
type PushMessage={to:string;sound:"default";title:string;body:string;data?:Record<string,string>;channelId:"default"};
function logPushFailure(details:Record<string,string|number>){
 console.error(JSON.stringify({level:"error",event:"push_delivery_failed",...details}));
}
export async function sendPush(userIds:string[],message:Omit<PushMessage,"to"|"sound"|"channelId">){
 const devices=await prisma.deviceToken.findMany({where:{userId:{in:[...new Set(userIds)]}},select:{id:true,token:true}});
 if(!devices.length)return;
 for(let i=0;i<devices.length;i+=100){
  const batch=devices.slice(i,i+100);
  try{
   const response=await fetch("https://exp.host/--/api/v2/push/send",{method:"POST",headers:{Accept:"application/json","Content-Type":"application/json"},body:JSON.stringify(batch.map(d=>({to:d.token,sound:"default",channelId:"default",...message}))),signal:AbortSignal.timeout(10000)});
   if(!response.ok){logPushFailure({reason:"provider_request_failed",status:response.status,batchSize:batch.length});continue;}
   const result=await response.json() as {data?:Array<{status?:string;details?:{error?:string}}>};
   const invalid=batch.filter((_,n)=>result.data?.[n]?.details?.error==="DeviceNotRegistered").map(d=>d.id);
   const failed=result.data?.filter(item=>item.status==="error").length??0;
   if(failed)logPushFailure({reason:"provider_rejected_messages",failed,batchSize:batch.length});
   if(invalid.length)await prisma.deviceToken.deleteMany({where:{id:{in:invalid}}});
  }catch(error){logPushFailure({reason:"delivery_exception",errorType:error instanceof Error?error.name:"UnknownError",batchSize:batch.length});}
 }
}
export async function createAndPush(userId:string,type:"ANNOUNCEMENT"|"EVENT"|"CLUB"|"SYSTEM",title:string,body:string,data?:Record<string,string>){
 const notification=await prisma.notification.create({data:{userId,type,title,body}});
 void sendPush([userId],{title,body,data:{...data,notificationId:notification.id}}).catch(error=>logPushFailure({reason:"device_lookup_or_cleanup_failed",errorType:error instanceof Error?error.name:"UnknownError"}));
 return notification;
}
