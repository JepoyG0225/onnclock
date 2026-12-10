// Operator-only command. No activation endpoint is exposed to company users.
const {loadEnvConfig}=require('@next/env');
const {PrismaClient}=require('@prisma/client');
loadEnvConfig(process.cwd(),false,{info(){},error(){}});
const [companyId,email,daysText,operator]=process.argv.slice(2);
const days=Number(daysText);
if(!companyId||!email||!operator||!Number.isInteger(days)||days<1||days>90)
  throw Error('Usage: node scripts/global-activate-pilot.cjs COMPANY_ID ADMIN_EMAIL DAYS_1_TO_90 OPERATOR_NAME');
const url=new URL(process.env.GLOBAL_DIRECT_URL||'http://unconfigured');
if(url.searchParams.get('schema')!=='global'||!decodeURIComponent(url.username).startsWith('onclock_global_'))throw Error('Dedicated Global connection required');
const db=new PrismaClient({datasourceUrl:url.toString()});
(async()=>{
 const user=await db.user.findUnique({where:{email:email.trim().toLowerCase()},select:{id:true,isActive:true}});
 if(!user?.isActive)throw Error('Active administrator account not found');
 const membership=await db.userCompany.findUnique({where:{userId_companyId:{userId:user.id,companyId}},select:{id:true,role:true,isActive:true}});
 if(!membership||membership.role!=='COMPANY_ADMIN')throw Error('Company administrator does not match');
 const expiry=new Date(Date.now()+days*86400000);
 await db.$transaction(async tx=>{
  await tx.userCompany.update({where:{id:membership.id},data:{isActive:true}});
  await tx.subscription.update({where:{companyId},data:{status:'TRIAL',plan:'TRIAL',pricePerSeat:0,trialEndsAt:expiry}});
  await tx.auditLog.create({data:{companyId,userId:operator,action:'PILOT_ACTIVATED',entity:'UserCompany',entityId:membership.id,oldValues:{isActive:membership.isActive},newValues:{isActive:true,trialEndsAt:expiry.toISOString()}}});
 });
 console.log('Pilot activated until',expiry.toISOString());
})().catch(error=>{console.error(error.message);process.exitCode=1}).finally(()=>db.$disconnect());
