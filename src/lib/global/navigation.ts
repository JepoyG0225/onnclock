import { redirect as nextRedirect } from 'next/navigation'
import { globalPath } from './paths'
/** Next server redirects do not automatically apply the application's basePath. */
export function redirect(path:string,type?:Parameters<typeof nextRedirect>[1]):never{return nextRedirect(globalPath(path),type)}
