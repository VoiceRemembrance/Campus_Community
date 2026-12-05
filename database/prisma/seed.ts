import {PrismaClient} from "@prisma/client";
const prisma=new PrismaClient();
async function main(){
 const clubs=[
 ["Coding Club","Build, learn and collaborate on software projects.","Technology"],
 ["Robotics Club","Explore robotics, embedded systems and automation.","Engineering"],
 ["Cultural Club","Celebrate creativity, music, dance and campus culture.","Arts & Culture"],
 ["Finance Club","Discuss markets, investing and financial literacy.","Business"],
 ["Literary Society","Writing, reading, debate and meaningful conversations.","Literature"],
 ["Sports Club","Find teams, training sessions and sporting events.","Sports"]
 ];
 for(const [name,description,category] of clubs){
  await prisma.club.upsert({where:{name},update:{},create:{name,description,category}});
 }
 console.log("Seeded six example clubs.");
}
main().catch(e=>{console.error(e);process.exit(1)}).finally(async()=>prisma.$disconnect());
