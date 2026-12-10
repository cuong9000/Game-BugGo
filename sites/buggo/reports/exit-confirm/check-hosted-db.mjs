import postgres from 'postgres';
const db=postgres(process.env.SUPABASE_DB_URL,{ssl:process.env.SUPABASE_DB_INSECURE_TLS==='1'?{rejectUnauthorized:false}:'require',max:1,connect_timeout:10});
try{
 const [state]=await db`select current_user, (select tableowner from pg_tables where schemaname='public' and tablename='scores') as scores_owner, exists(select 1 from information_schema.columns where table_schema='public' and table_name='scores' and column_name='completed') as has_completed`;
 console.log(JSON.stringify(state));
}catch(error){console.log(JSON.stringify({code:error.code,message:error.message}));process.exitCode=1;}finally{await db.end();}
