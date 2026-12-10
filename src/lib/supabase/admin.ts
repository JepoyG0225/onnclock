import { createClient } from '@supabase/supabase-js'

export function globalBucketName(name: string) {
  if (!/^[a-z0-9][a-z0-9-]{0,80}$/.test(name)) throw new Error('Invalid storage bucket')
  return name.startsWith('global-') ? name : `global-${name}`
}

export function getSupabaseAdmin() {
  const url = process.env.GLOBAL_SUPABASE_URL
  const key = process.env.GLOBAL_SUPABASE_SERVICE_ROLE_KEY

  if (!url || !key) {
    throw new Error('Missing Supabase admin credentials')
  }

  const client = createClient(url, key, {
    auth: { persistSession: false },
  })
  // Only expose storage to callers. Legacy bucket identifiers are always namespaced;
  // no Global code can accidentally select a Philippine bucket through this helper.
  const storage = new Proxy(client.storage, {
    get(target, property) {
      const value = Reflect.get(target, property)
      if (['from', 'getBucket', 'createBucket', 'updateBucket', 'emptyBucket', 'deleteBucket'].includes(String(property)))
        return (name: string, ...args: unknown[]) => value.call(target, globalBucketName(name), ...args)
      if (property === 'listBuckets') throw new Error('List a configured Global bucket explicitly.')
      return typeof value === 'function' ? value.bind(target) : value
    },
  })
  return { storage }
}
