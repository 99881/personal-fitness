import {config,security,json,sameOrigin,beginFlow,readFlow,challenge,oauth,github,storeSession,session,verifyOwner,clear} from '../server/github.mjs';
export default async function handler(req,res){
 security(res);
 try{
  const c=config(),url=new URL(req.url,c.origin),action=url.searchParams.get('action')||'session';
  if(action==='logout'){
   if(req.method!=='POST'||!sameOrigin(req))return json(res,403,{error:'请求来源无效'});
   clear(res);return json(res,200,{authenticated:false});
  }
  if(req.method!=='GET')return json(res,405,{error:'请求方法无效'});
  if(action==='login'){
   const flow=beginFlow(res),target=new URL('https://github.com/login/oauth/authorize');
   target.search=new URLSearchParams({client_id:c.id,redirect_uri:c.origin+'/api/auth?action=callback',state:flow.state,code_challenge:challenge(flow.verifier),code_challenge_method:'S256',scope:'offline_access',allow_signup:'false',login:'99881'}).toString();
   res.statusCode=302;res.setHeader('Location',target.href);return res.end();
  }
  if(action==='callback'){
   const flow=readFlow(req,res),code=url.searchParams.get('code');
   if(!flow||flow.state!==url.searchParams.get('state')||!code||url.searchParams.has('error'))throw Error('AUTH');
   const tokens=await oauth({code,code_verifier:flow.verifier,redirect_uri:c.origin+'/api/auth?action=callback'});
   await verifyOwner({access:tokens.access_token});
   // Installation must be restricted to this repository with Issues write permission.
   await github('/repos/99881/personal-fitness',tokens.access_token);
   storeSession(res,tokens);res.statusCode=303;res.setHeader('Location','/?login=success');return res.end();
  }
  if(action!=='session')return json(res,404,{error:'页面不存在'});
  const s=await session(req,res);if(!s)return json(res,200,{authenticated:false});
  const user=await verifyOwner(s);return json(res,200,{authenticated:true,login:user.login});
 }catch(err){
  if(err.message!=='CONFIG')clear(res);
  json(res,err.message==='CONFIG'?503:401,{error:err.message==='CONFIG'?'GitHub 登录尚未配置完成':'登录未完成或已过期，请重新使用 GitHub 登录'});
 }
}
