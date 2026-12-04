import { NextRequest, NextResponse } from 'next/server'
import { requireLearningAuth } from '@/lib/learning/access'
import { prisma } from '@/lib/prisma'
export async function POST(_:NextRequest,{params}:{params:Promise<{id:string}>}) {
 const {ctx,error}=await requireLearningAuth();if(error)return error;
 const {id}=await params;
 const employee=await prisma.employee.findFirst({where:{companyId:ctx.companyId,userId:ctx.userId,isActive:true},select:{id:true}});
 if(!employee)return NextResponse.json({error:'Employee profile not found'},{status:404});
 const course=await prisma.learningCourse.findFirst({where:{id,companyId:ctx.companyId,status:'PUBLISHED',isActive:true,OR:[{isPublic:true},{enrollments:{some:{employeeId:employee.id}}}]},select:{id:true}});
 if(!course)return NextResponse.json({error:'Course is not available'},{status:404});
 await prisma.learningEnrollment.upsert({where:{courseId_employeeId:{courseId:id,employeeId:employee.id}},create:{courseId:id,employeeId:employee.id},update:{}});
 return NextResponse.json({ok:true});
}
