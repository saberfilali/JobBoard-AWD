// Only run against a fresh demonstration dataset.
import assert from 'node:assert/strict'
const headers={'Content-Type':'application/json'}
if(process.env.GATEWAY_CLIENT_SECRET){
 const response=await fetch('http://127.0.0.1:8089/realms/JobBoardKeycloack/protocol/openid-connect/token',{
 method:'POST',headers:{Authorization:'Basic '+Buffer.from('gateway:'+process.env.GATEWAY_CLIENT_SECRET).toString('base64')},
 body:new URLSearchParams({grant_type:'client_credentials'})})
 assert.equal(response.status,200)
 headers.Authorization='Bearer '+(await response.json()).access_token
}
async function request(port,method,path,code,data){
 const response=await fetch('http://127.0.0.1:'+port+'/api/'+path,{method,headers,body:JSON.stringify(data),signal:AbortSignal.timeout(20000)})
 console.log(port,method,path,response.status)
 assert.equal(response.status,code)
 if(code!==204)return response.json()
}
const apply=(jobId,code)=>request(28081,'POST','applications',code,{candidateId:4,jobId,motivation:'Test de séparation'})
assert.equal((await request(28081,'GET','applications',200)).length,5)
await apply(4,409)
await apply(999999,404)
const job=await request(28082,'POST','jobs',201,{name:'Interservice',categoryId:1,available:true,date:'2026-01-01'})
const app=await apply(job.id,201)
assert.equal(app.job.name,job.name)
try {
 await apply(job.id,409)
 await request(28082,'DELETE','jobs/'+job.id,409)
 await request(28082,'PATCH','jobs/'+job.id+'/availability?available=false',200)
 assert.equal((await request(28081,'GET','applications/'+app.id,200)).job.available,false)
} finally {
 await request(28081,'DELETE','applications/'+app.id,204)
 await request(28082,'DELETE','jobs/'+job.id,204)
}
console.log('PASS')
