import { NextRequest } from 'next/server'
import { handlers } from '@/lib/auth'
import { globalPath } from '@/lib/global/paths'

// Next normalizes route-handler nextUrl paths; Auth.js needs its public action prefix.
function publicAuthRequest(request: NextRequest) {
 const url = new URL(request.url)
 url.pathname = globalPath(url.pathname)
 return new NextRequest(url, request)
}
export const GET = (request: NextRequest) => handlers.GET(publicAuthRequest(request))
export const POST = (request: NextRequest) => handlers.POST(publicAuthRequest(request))
