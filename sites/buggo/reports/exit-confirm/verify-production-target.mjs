const origin='https://game-bug-go.vercel.app';
const response=await fetch(origin+'/api/auth/google',{redirect:'manual',signal:AbortSignal.timeout(20000)});
const target=response.headers.get('location');
const host=target?new URL(target,origin).hostname:null;
const matches=host==='aabbjysxevyoroxbpcwq.supabase.co';
console.log(JSON.stringify({site:origin,status:response.status,supabase_host:host,matches_migrated_project:matches}));
if(!matches)process.exitCode=1;
