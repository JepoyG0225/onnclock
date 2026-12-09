export function globalDatabaseUrl(value?: string): string {
 if (!value) return 'postgresql://unconfigured:unconfigured@127.0.0.1:1/onclock_global_unconfigured?schema=global';
 const url = new URL(value);
 if (!['postgres:', 'postgresql:'].includes(url.protocol) || url.searchParams.get('schema') !== 'global')
   throw new Error('OnClock Global requires a PostgreSQL connection targeting the global schema.');
 if (!decodeURIComponent(url.username).split('.')[0].startsWith('onclock_global_'))
   throw new Error('OnClock Global requires its dedicated database role.');
 return url.toString();
}
