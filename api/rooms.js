'use strict';
const {createHash}=require('node:crypto');
const TTL=600, MAX=100000;
const env=()=>({url:process.env.UPSTASH_REDIS_REST_URL||process.env.KV_REST_API_URL,token:process.env.UPSTASH_REDIS_REST_TOKEN||process.env.KV_REST_API_TOKEN});
async function command(args){const {url,token}=env();const r=await fetch(url,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(args),signal:AbortSignal.timeout(8000)});if(!r.ok)throw Error('Storage unavailable');const j=await r.json();if(j.error)throw Error('Storage unavailable');return j.result;}
const rateScript="local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],60) end; return n";
const answerScript="local t=redis.call('TTL',KEYS[1]); if t<=0 then return -1 end; if redis.call('SET',KEYS[2],ARGV[1],'NX','EX',t) then return 1 else return 0 end";
function validRoom(room){return typeof room==='string'&&/^[a-f0-9]{64}$/.test(room);}
function validCipher(v){return typeof v==='string'&&v.length>=40&&v.length<=MAX&&/^[A-Za-z0-9_-]+$/.test(v);}
module.exports=async function(req,res){
 res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
 const reply=(status,value)=>res.status(status).json(value);
 const {url,token}=env();
 if(req.method==='GET')return reply(200,{configured:!!(url&&token),ttl:TTL});
 if(req.method!=='POST'){res.setHeader('Allow','GET, POST');return reply(405,{error:'Method not allowed'});}
 if(!url||!token)return reply(503,{error:'Room storage is not configured. Use manual codes.'});
 const origin=req.headers.origin,host=req.headers.host;
 if(!origin||origin!=='https://'+host)return reply(403,{error:'Same-origin request required'});
 if(Number(req.headers['content-length']||0)>MAX+1024)return reply(413,{error:'Message too large'});
 let body=req.body;if(typeof body==='string')try{body=JSON.parse(body);}catch{return reply(400,{error:'Invalid JSON'});}
 if(!body||!validRoom(body.room)||!['create','offer','answer','poll'].includes(body.action))return reply(400,{error:'Invalid room request'});
 const {action,room,payload}=body;
 if(['create','answer'].includes(action)&&!validCipher(payload))return reply(400,{error:'Invalid encrypted message'});
 try{
 const ip=String(req.headers['x-vercel-forwarded-for']||req.headers['x-forwarded-for']||'unknown').split(',')[0].trim();
 const rateKey='hz:rate:'+createHash('sha256').update(ip).digest('hex');
 const n=Number(await command(['EVAL',rateScript,'1',rateKey]));
 if(n>80)return reply(429,{error:'Too many requests. Wait and retry.'});
 const offerKey='hz:room:'+room+':offer',answerKey='hz:room:'+room+':answer';
 if(action==='create'){const ok=await command(['SET',offerKey,payload,'NX','EX',String(TTL)]);return ok==='OK'?reply(201,{ok:true}):reply(409,{error:'Room already exists'});}
 if(action==='offer'){const value=await command(['GET',offerKey]);return value?reply(200,{payload:value}):reply(404,{error:'Room expired or not found'});}
 if(action==='answer'){const result=Number(await command(['EVAL',answerScript,'2',offerKey,answerKey,payload]));return result===1?reply(201,{ok:true}):result===-1?reply(404,{error:'Room expired'}):reply(409,{error:'Room already has a reply'});}
 const result=await command(['MGET',offerKey,answerKey]);if(!result?.[0])return reply(404,{error:'Room expired'});return reply(200,{payload:result[1]||null});
 }catch{return reply(502,{error:'Room storage unavailable. Manual pairing is still available.'});}
};
