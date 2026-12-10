import {readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
const projectId='prj_6ZIeGtONMZrwIN8krcZeMnpoUJzc',teamId='team_eriVLTABYFrPj3NoKbTnLfoJ';
const sha=process.env.BUGGO_RELEASE_SHA; if(!/^[a-f0-9]{40}$/.test(sha??''))throw new Error('Set BUGGO_RELEASE_SHA to the verified pushed commit');
const auth=JSON.parse(await readFile(path.join(process.env.APPDATA,'com.vercel.cli','Data','auth.json'),'utf8'));
if(!auth.token)throw new Error('Vercel CLI authentication unavailable');
async function api(endpoint,options={}){
 const response=await fetch('https://api.vercel.com'+endpoint+(endpoint.includes('?')?'&':'?')+'teamId='+teamId,{...options,headers:{Authorization:'Bearer '+auth.token,'Content-Type':'application/json'},signal:AbortSignal.timeout(30000)});
 const data=await response.json();if(!response.ok)throw new Error('Vercel HTTP '+response.status+' '+(data.error?.code??'request_failed'));
 return data;
}
const mode=process.argv[2]??'check';
if(mode==='check'||mode==='deploy'){
 const project=await api('/v9/projects/'+projectId);
 if(project.id!==projectId||project.name!=='game-bug-go'||project.rootDirectory!=='sites/buggo'||project.link?.type!=='github')throw new Error('Unexpected Vercel project/source settings');
 const previous=project.targets?.production;
 const metadata={projectId:project.id,name:project.name,rootDirectory:project.rootDirectory,nodeVersion:project.nodeVersion,repository:{type:project.link.type,repoId:project.link.repoId,repo:project.link.repo,org:project.link.org},previousProduction:previous?{id:previous.id,url:previous.url,sha:previous.meta?.githubCommitSha}:null,environmentKeys:(project.env??[]).map(item=>item.key)};
 if(mode==='check'){await writeFile('reports/account-popup-release/project-check.json',JSON.stringify(metadata,null,2));console.log(JSON.stringify(metadata));}
 else{
  const deployment=await api('/v13/deployments',{method:'POST',body:JSON.stringify({name:project.name,project:projectId,target:'production',gitSource:{type:'github',repoId:String(project.link.repoId),ref:'feature/spider-level-upgrade',sha}})});
  const result={id:deployment.id,url:deployment.url,readyState:deployment.readyState,target:deployment.target,sha:deployment.meta?.githubCommitSha??sha};
  await writeFile('reports/account-popup-release/deployment.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
 }
}else if(mode==='status'){
 const {id}=JSON.parse(await readFile('reports/account-popup-release/deployment.json','utf8'));
 const data=await api('/v13/deployments/'+id);
 const result={id:data.id,url:data.url,readyState:data.readyState,target:data.target,sha:data.meta?.githubCommitSha,alias:data.alias,errorCode:data.errorCode,errorMessage:data.errorMessage};
 await writeFile('reports/account-popup-release/status.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
}else throw new Error('Unsupported operation');
