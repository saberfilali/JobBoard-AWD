const express = require('express')
const { Eureka } = require('eureka-js-client')
const app = express()
const port = Number(process.env.PORT || 8083)
const host = process.env.INSTANCE_HOST || '127.0.0.1'
const root = 'http://' + host + ':' + port
const registry = new URL(process.env.EUREKA_URL || 'http://localhost:8761/eureka/')
const client = new Eureka({
  instance: {
    app: 'MEETING', instanceId: 'meeting:' + host + ':' + port, hostName: host,
    ipAddr: process.env.INSTANCE_IP || '127.0.0.1',
    port: { '$': port, '@enabled': true }, vipAddress: 'meeting',
    statusPageUrl: root + '/info', healthCheckUrl: root + '/health',
    dataCenterInfo: { '@class': 'com.netflix.appinfo.InstanceInfo$DefaultDataCenterInfo', name: 'MyOwn' }
  },
  eureka: { host: registry.hostname, port: Number(registry.port), servicePath: '/eureka/apps/',
    fetchRegistry: false, maxRetries: 15, requestRetryDelay: 2000 }
})
app.get('/api/meetings/hello', (_, res) => res.json({message: 'Hello Meeting', port}))
app.get('/health', (_, res) => res.json({status:'UP'}))
app.get('/info', (_, res) => res.json({name:'MEETING', port, version:'1.0'}))
const server = app.listen(port, () => client.start(err => {
  if (err) { console.error(err); process.exit(1) }
}))
for (const signal of ['SIGTERM','SIGINT'])
  process.once(signal, () => client.stop(() => server.close()))
