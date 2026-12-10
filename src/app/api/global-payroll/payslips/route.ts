import { NextResponse } from 'next/server'
import { requireAuth } from '@/lib/api-auth'
import { prisma } from '@/lib/prisma'
export async function GET(){const{ctx,error}=await requireAuth();if(error)return error
 const entries=await prisma.globalPayEntry.findMany({where:{employee:{companyId:ctx.companyId,userId:ctx.userId},run:{companyId:ctx.companyId,status:{in:['APPROVED','PAID']}}},select:{id:true,result:true,run:{select:{id:true,title:true,payDate:true,periodStart:true,periodEnd:true,currency:true,status:true}}},orderBy:{run:{payDate:'desc'}},take:100})
 return NextResponse.json({entries},{headers:{'Cache-Control':'private, no-store'}})
}
