import {writeFileSync} from 'node:fs'
const url = process.env.TP_URL || 'http://127.0.0.1:18080'
if (!/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(url)) throw Error('Base de test locale uniquement')
const rows=[]
async function call(method,path,data){
 const r=await fetch(url+'/api/'+path,{method,headers:{'content-type':'application/json'},body:typeof data==='string'?data:JSON.stringify(data)})
 const body=await r.text()
 const value=body?JSON.parse(body):null
 rows.push({method,path,status:r.status,location:r.headers.get('location'),type:r.headers.get('content-type'),value})
 console.log(method,path,r.status,value?.detail||'')
 return value
}
const spec=await (await fetch(url+'/v3/api-docs/0-all')).json()
console.log(spec.openapi,Object.values(spec.paths).flatMap(Object.keys).length,Object.keys(spec.paths),Object.keys(spec.paths['/api/applications'].post.responses),spec.components.schemas.ApplicationRequest)
const c={firstname:'Saber',lastname:'Filali',email:'saber.'+Date.now()+'@example.org',address:{street:'Rue de la Liberté',houseNumber:'8',zipCode:'2080'}}
await call('GET','jobs?categoryId=1&available=true')
const {id}=await call('POST','candidates',c)
const a={candidateId:id,jobId:2,motivation:'Je souhaite rejoindre une équipe front-end.'}
const app=await call('POST','applications',a)
const path='applications/'+app.id
await call('GET','candidates/'+id+'/applications')
await call('PUT',path,{...a,motivation:'Développer des interfaces accessibles.',applicationDate:app.applicationDate})
await call('DELETE',path)
await call('DELETE',path)
await call('POST','candidates',{...c,email:'invalid'})
await call('POST','candidates','{"firstname":')
await call('GET','jobs/abc')
await call('POST','applications',{...a,applicationDate:'2099-01-01'})
await call('GET','jobs/999999')
await call('POST','applications',{...a,jobId:4})
await call('POST','applications',{...a,candidateId:1,jobId:1})
await call('POST','candidates',{...c,email:'amine.bensalah@example.com'})
await call('DELETE','jobs/1')
await call('DELETE','categories/1')
writeFileSync('observations.json',JSON.stringify(rows,null,2))
if(rows.map(r=>r.status).join()!=='200,201,201,200,200,204,404,400,400,400,400,404,409,409,409,409,409')process.exitCode=1
