// Explicit, audited pilot activation. Default mode only inspects the selected company.
require('@next/env').loadEnvConfig(process.cwd(),false,{info(){},error(){}})
const {PrismaClient}=require('@prisma/client')
const args=process.argv.slice(2),get=key=>args[args.indexOf(key)+1]
async function main(){
 const url=new URL(process.env.GLOBAL_DATABASE_URL||'http://unconfigured')
 if(url.searchParams.get('schema')!=='global'||!url.username.startsWith('onclock_global_'))throw Error('A restricted Global database connection is required.')
 const companyId=args.includes('--company')?get('--company'):null
 if(!companyId)throw Error('Usage: node scripts/global-pilot.cjs --company ID [--activate --operator USER_ID --seats COUNT --until YYYY-MM-DD --reason TEXT]')
 const db=new PrismaClient();try{
 const company=await db.company.findUnique({where:{id:companyId},select:{id:true,name:true,globalPilotProfile:true,users:{where:{role:'COMPANY_ADMIN'},select:{userId:true,isActive:true}},subscription:true}})
 if(!company?.globalPilotProfile)throw Error('Global company not found.')
 if(!args.includes('--activate')){console.log(JSON.stringify({id:company.id,name:company.name,admins:company.users.length,activeAdmins:company.users.filter(u=>u.isActive).length,plan:company.subscription?.plan,expires:company.subscription?.currentPeriodEnd}));return}
 const seats=Number(get('--seats')),until=get('--until'),operator=get('--operator'),reason=get('--reason')
 if(!args.includes('--seats')||!Number.isInteger(seats)||seats<1||seats>10000||!args.includes('--until')||!/^20\d{2}-\d{2}-\d{2}$/.test(until)||!args.includes('--operator')||!args.includes('--reason')||reason.trim().length<5)throw Error('Explicit operator, seats, expiry and reason are required.')
 const end=new Date(until+'T23:59:59.999Z');if(!Number.isFinite(end.getTime())||end.toISOString().slice(0,10)!==until||end<=new Date())throw Error('Choose a valid future expiry date.')
 const actor=await db.userCompany.findFirst({where:{userId:operator,role:'SUPER_ADMIN',isActive:true,user:{isActive:true}}});if(!actor)throw Error('Operator must be an active Global system administrator.')
 if(!company.users.length)throw Error('No company administrator to activate.')
 await db.$transaction(async tx=>{
 await tx.$queryRaw`SELECT "id" FROM "global"."companies" WHERE "id"=${companyId} FOR UPDATE`
 if(await tx.employee.count({where:{companyId,isActive:true}})>seats)throw Error('Seat allowance is below active employee count.')
 await tx.company.update({where:{id:companyId},data:{isActive:true}})
 await tx.userCompany.updateMany({where:{companyId,role:'COMPANY_ADMIN'},data:{isActive:true}})
 const values={plan:'MONTHLY',status:'ACTIVE',trialEndsAt:null,currentPeriodStart:new Date(),currentPeriodEnd:end,seatCount:seats,pricePerSeat:0,cancelledAt:null}
 await tx.subscription.upsert({where:{companyId},create:{companyId,...values},update:values})
 await tx.auditLog.create({data:{companyId,userId:operator,action:'UPDATE',entity:'GlobalPilotActivation',entityId:companyId,newValues:{seats,expires:end.toISOString(),reason,manual:true}}})
 });console.log('Pilot activated. No invoice, payment or email was sent.')
 }finally{await db.$disconnect()}
}
main().catch(e=>{console.error(e.message);process.exitCode=1})
