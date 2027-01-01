import {security,json,sameOrigin,session,verifyOwner,github,clear} from '../server/github.mjs';
import {trainingIssue} from '../server/training.mjs';
export default async function handler(req,res){
 security(res);
 try{
  if(req.method!=='POST')return json(res,405,{error:'请求方法无效'});
  if(!sameOrigin(req))return json(res,403,{error:'请求来源无效'});
  if(!req.headers['content-type']?.startsWith('application/json'))return json(res,415,{error:'需要 JSON 记录'});
  const s=await session(req,res);if(!s)return json(res,401,{error:'请先使用 GitHub 登录'});
  await verifyOwner(s);
  const issue=trainingIssue(typeof req.body==='string'?JSON.parse(req.body):req.body);
  const created=await github('/repos/99881/personal-fitness/issues',s.access,{method:'POST',body:JSON.stringify(issue)});
  return json(res,201,{number:created.number,html_url:created.html_url});
 }catch(err){
  if(err.message==='AUTH'||err.message==='OWNER')clear(res);
  const code=['DATA','SyntaxError'].includes(err.message)||err instanceof SyntaxError?400:err.message==='AUTH'||err.message==='OWNER'?401:502;
  return json(res,code,{error:code===400?'训练记录格式无效，原记录仍在本机':code===401?'授权已过期，请重新登录':'提交未完成，请检查 GitHub 历史后重试'});
 }
}
