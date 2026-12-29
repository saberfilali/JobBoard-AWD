import assert from 'node:assert/strict'
const base=p=>'http://127.0.0.1:'+p
const get=async (port,path,expected=200,options={})=>{
 let r
 for (let retry=0; retry<12; retry++) {
   r=await fetch(base(port)+path,{signal:AbortSignal.timeout(20000),...options})
   if (r.status!==503 || options.method || retry===11) break
   await r.body?.cancel()
   await new Promise(resolve=>setTimeout(resolve,5000))
 }
 console.log(port,path,r.status)
 assert.equal(r.status,expected)
 return r
}
const apps=(await (await get(process.env.EUREKA_PORT||18761,'/eureka/apps',200,{headers:{Accept:'application/json'}})).json()).applications.application
for(const name of ['CANDIDAT','JOB','MEETING','NOTIFICATION']){
 const service=apps.find(x=>x.name===name)
 console.log(name,service?.instance.map(x=>x.port.$))
 assert.ok(service?.instance.filter(x=>x.status==='UP').length >= (name==='MEETING'?2:1))
 for(const ins of service.instance){
  assert.ok(ins.healthCheckUrl.endsWith('/health'))
  assert.ok(ins.statusPageUrl.endsWith('/info'))
 }
}
for (const [p,api] of [[28083,'meetings'],[8093,'meetings'],[8084,'notifications']]){
 for(const path of ['/health','/info','/api/'+api+'/hello'])await get(p,path)
}
for(const p of [28081,28082])for(const path of ['/actuator/health','/actuator/info'])await get(p,path)
if(process.argv.includes('--registry'))process.exit(0)
const headers={}
if(process.env.GATEWAY_CLIENT_SECRET){
 await get(9999,'/candidat',401)
 const token=await get(8089,'/realms/JobBoardKeycloack/protocol/openid-connect/token',200,{
 method:'POST',headers:{Authorization:'Basic '+Buffer.from('gateway:'+process.env.GATEWAY_CLIENT_SECRET).toString('base64')},
 body:new URLSearchParams({grant_type:'client_credentials'})})
 const {access_token}=await token.json()
 assert.ok(access_token)
 headers.Authorization='Bearer '+access_token
 await get(9999,'/candidat',403,{method:'POST',headers})
}
for(const path of ['/candidat','/jobs','/candidature','/docs/candidat','/docs/job','/docs/candidature']){
 const v=await (await get(9999,path,200,{headers})).json()
 assert.ok(path.startsWith('/docs')?Object.keys(v.paths).length:Array.isArray(v))
}
for (const path of ['/api/meetings/hello','/api/notifications/hello']) await get(9999,path,200,{headers})
await get(28081,'/api/jobs',404,{headers})
await get(28082,'/api/candidates',404,{headers})
await get(28081,'/actuator/metrics',200,{headers})
await get(28082,'/actuator/metrics/http.server.requests',200,{headers})
await get(28081,'/actuator/loggers',200,{headers})
if(process.argv.includes('--publish')){
 await get(9999,'/jobs',201,{method:'POST',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify({name:'TP RabbitMQ',categoryId:1,date:new Date().toISOString().slice(0,10),available:true})})
}
