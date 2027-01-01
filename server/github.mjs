import {randomBytes, createCipheriv, createDecipheriv, createHash} from 'node:crypto';

export const owner = '99881', repo = '99881/personal-fitness';
const sessionName='__Host-fitness-session', flowName='__Host-fitness-flow';
const now=()=>Math.floor(Date.now()/1000);
export const random=()=>randomBytes(32).toString('base64url');
export const challenge=s=>createHash('sha256').update(s).digest('base64url');
export function config(){
 const {APP_ORIGIN,GITHUB_CLIENT_ID,GITHUB_CLIENT_SECRET,SESSION_SECRET}=process.env;
 if(!APP_ORIGIN||!GITHUB_CLIENT_ID||!GITHUB_CLIENT_SECRET||!/^[a-f0-9]{64}$/i.test(SESSION_SECRET||''))throw Error('CONFIG');
 const url=new URL(APP_ORIGIN);
 if(url.protocol!=='https:'||url.origin!==APP_ORIGIN)throw Error('CONFIG');
 return {origin:APP_ORIGIN,id:GITHUB_CLIENT_ID,secret:GITHUB_CLIENT_SECRET,key:Buffer.from(SESSION_SECRET,'hex')};
}
export function security(res){
 res.setHeader('Cache-Control','no-store');
 res.setHeader('Referrer-Policy','no-referrer');
 res.setHeader('X-Content-Type-Options','nosniff');
 res.setHeader('Content-Security-Policy',"default-src 'none'; frame-ancestors 'none'");
}
export function json(res,status,data){res.statusCode=status;res.setHeader('Content-Type','application/json');res.end(JSON.stringify(data))}
export function seal(value,name){
 const iv=randomBytes(12),c=createCipheriv('aes-256-gcm',config().key,iv);
 c.setAAD(Buffer.from(name));
 const data=Buffer.concat([c.update(JSON.stringify(value)),c.final()]);
 return Buffer.concat([iv,c.getAuthTag(),data]).toString('base64url');
}
export function unseal(value,name){
 try{
  if(!value||value.length>3800)return null;
  const b=Buffer.from(value,'base64url'),c=createDecipheriv('aes-256-gcm',config().key,b.subarray(0,12));
  c.setAAD(Buffer.from(name));c.setAuthTag(b.subarray(12,28));
  const data=JSON.parse(Buffer.concat([c.update(b.subarray(28)),c.final()]).toString());
  return data.exp>now()?data:null;
 }catch{return null}
}
function cookie(req,name){return (req.headers.cookie||'').split(';').map(v=>v.trim()).find(v=>v.startsWith(name+'='))?.slice(name.length+1)}
function setCookie(res,name,value,age){
 const previous=res.getHeader('Set-Cookie')||[];
 res.setHeader('Set-Cookie',[...(Array.isArray(previous)?previous:[previous]),name+'='+value+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age='+age]);
}
export function clear(res){setCookie(res,sessionName,'',0);setCookie(res,flowName,'',0)}
export function sameOrigin(req){return req.headers.origin===config().origin}
export function beginFlow(res){
 const flow={state:random(),verifier:random(),exp:now()+600};
 setCookie(res,flowName,seal(flow,flowName),600);return flow;
}
export function readFlow(req,res){const flow=unseal(cookie(req,flowName),flowName);setCookie(res,flowName,'',0);return flow}
export async function oauth(params){
 const c=config();
 const r=await fetch('https://github.com/login/oauth/access_token',{
  method:'POST',signal:AbortSignal.timeout(12000),
  headers:{Accept:'application/json','Content-Type':'application/x-www-form-urlencoded'},
  body:new URLSearchParams({client_id:c.id,client_secret:c.secret,...params})
 });
 const data=await r.json();if(!r.ok||data.error||typeof data.access_token!=='string')throw Error('AUTH');return data;
}
export async function github(path,token,options={}){
 const r=await fetch('https://api.github.com'+path,{
  ...options,signal:AbortSignal.timeout(12000),
  headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+token,'User-Agent':'personal-fitness-login','X-GitHub-Api-Version':'2022-11-28',...(options.body?{'Content-Type':'application/json'}:{})}
 });
 if(!r.ok)throw Error(r.status===401?'AUTH':'GITHUB');return r.json();
}
export function storeSession(res,tokens){
 const s={access:tokens.access_token,refresh:tokens.refresh_token||null,
  accessExp:now()+Number(tokens.expires_in||28800),exp:now()+30*86400};
 setCookie(res,sessionName,seal(s,sessionName),30*86400);return s;
}
export async function session(req,res){
 let s=unseal(cookie(req,sessionName),sessionName);if(!s)return null;
 if(s.accessExp<=now()+60){
  if(!s.refresh){clear(res);return null}
  try{s=storeSession(res,await oauth({grant_type:'refresh_token',refresh_token:s.refresh}))}catch{clear(res);return null}
 }
 return s;
}
export async function verifyOwner(s){
 const user=await github('/user',s.access);
 if(user.id!==8545910||user.login!==owner)throw Error('OWNER');return user;
}
