// Lancer dans un environnement local jetable après verify.mjs, une fois candidat arrêté.
import assert from 'node:assert/strict'
const headers={'Content-Type':'application/json'}
if(!process.argv.includes("--drained") && process.env.GATEWAY_CLIENT_SECRET){
 const r=await fetch('http://127.0.0.1:8089/realms/JobBoardKeycloack/protocol/openid-connect/token',{
 method:'POST',headers:{Authorization:'Basic '+Buffer.from('gateway:'+process.env.GATEWAY_CLIENT_SECRET).toString('base64')},
 body:new URLSearchParams({grant_type:'client_credentials'})})
 assert.equal(r.status,200)
 headers.Authorization='Bearer '+(await r.json()).access_token
}
async function state(){
 const auth='Basic '+Buffer.from('awd:'+(process.env.RABBITMQ_PASSWORD||'localdev')).toString('base64')
 const r=await fetch('http://127.0.0.1:25674/api/queues/%2F/jobQueue',{headers:{Authorization:auth}})
 assert.equal(r.status,200)
 return r.json()
}
async function waitFor(test){
 for(let i=0;i<24;i++){
 const q=await state()
 if(test(q)){console.log('consumers',q.consumers,'ready',q.messages_ready);return q}
 await new Promise(r=>setTimeout(r,1500))
 }
 throw Error('État de jobQueue inattendu')
}
if(process.argv.includes('--drained')){
 await waitFor(q=>q.consumers>0 && q.messages_ready===0)
}else{
 const before=await waitFor(q=>q.consumers===0 && Number.isInteger(q.messages_ready))
 const r=await fetch('http://127.0.0.1:28082/api/jobs',{method:'POST',headers,body:JSON.stringify({name:'TP RabbitMQ',date:new Date().toISOString().slice(0,10),available:true,categoryId:1})})
 assert.equal(r.status,201)
 await waitFor(q=>q.messages_ready>before.messages_ready)
}
