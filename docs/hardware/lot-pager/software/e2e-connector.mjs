#!/usr/bin/env node
/**
 * LOT Pager connector: end-to-end acceptance test against a REAL LOT server.
 *   LOT_BASE=http://localhost:4400 LOT_SESSION=<auth_token cookie value> node e2e-connector.mjs
 * Walks the full device life: pair → Settings approve → sync "Coffee time!" → ack → Copy → Log tab
 * → telemetry → revoke. Uses a disposable test user; it writes Log rows and creates/revokes a device.
 */
const B=process.env.LOT_BASE||'http://localhost:4400', C={cookie:'auth_token='+(process.env.LOT_SESSION||'')}
const HW='SQ01-'+(process.env.LOT_HW||'00A1B2C3')
let pass=0, fail=0
const ok=(c,m)=>{c?pass++:fail++; console.log(c?'PASS':'FAIL', m)}
async function j(method,path,body,headers={}){const r=await fetch(B+path,{method,headers:{...(body?{'content-type':'application/json'}:{}),...headers},body:body?JSON.stringify(body):undefined});let d=null;try{d=await r.json()}catch{};return {s:r.status,d}}
let r=await j('POST','/api/device/v1/pair/start',{hw_id:'bad'}); ok(r.s===400,'pair/start rejects bad hw_id')
r=await j('POST','/api/device/v1/pair/start',{hw_id:HW,fw:'0.1.0'}); ok(r.s===200&&/^[0-9A-F]{3}-[0-9A-F]{4}$/.test(r.d.user_code),'pair/start → user_code '+r.d?.user_code)
const {user_code,device_code}=r.d
r=await j('POST','/api/device/v1/pair/poll',{device_code}); ok(r.d?.status==='pending','poll pending before approval')
r=await j('POST','/api/devices/pair',{user_code}); ok(r.s===401,'pair approval needs session cookie')
r=await j('POST','/api/devices/pair',{user_code:user_code.toLowerCase()},C); ok(r.s===200&&r.d.ok,'user approves code (case-insensitive)')
r=await j('POST','/api/device/v1/pair/poll',{device_code}); ok(r.d?.status==='approved'&&r.d.device_token&&r.d.tz,'poll → token + tz '+r.d?.tz)
const T={authorization:'Device '+r.d.device_token}, devId=r.d.device_id
r=await j('POST','/api/device/v1/pair/poll',{device_code}); ok(r.s===400,'device_code single-use')
r=await j('GET','/api/device/v1/sync',null,{authorization:'Device nottherighttoken1234567890'}); ok(r.s===401,'sync rejects bad token')
r=await j('GET','/api/devices',null,C); ok(r.d.length===1&&!('tokenHash' in r.d[0])&&r.d[0].fwVersion==='0.1.0','device listed, no token leak')
r=await j('POST',`/api/devices/${devId}/test`,{text:'Coffee time!'},C); ok(r.d?.ok,'Settings test message queued')
r=await j('GET','/api/device/v1/sync',null,T); ok(r.d.n.length===1&&r.d.n[0].t==='Coffee time!'&&r.d.next_poll_s>=120,'sync delivers "Coffee time!" ('+JSON.stringify(r.d).length+' B JSON)')
const nid=r.d.n[0].i
r=await j('GET','/api/device/v1/sync',null,T); ok(r.d.n.length===0,'second sync empty (delivered once)')
r=await j('POST','/api/device/v1/ack',{ids:[nid]},T); ok(r.d.acked===1,'ack')
r=await j('POST','/api/device/v1/log',{kind:'copy',nid,txt:'Coffee time!',ts:Math.floor(Date.now()/1000)},T); ok(r.s===200&&r.d.log_id,'COPY button → Log row')
r=await j('POST','/api/device/v1/log',{kind:'copy',txt:'x'.repeat(281)},T); ok(r.s===400,'copy >280 chars rejected')
r=await j('POST','/api/device/v1/telemetry',{env:{t:21.4,h:44,p:1012.3,iaq:38},batt:{pct:87},rssi:-61,fw:'0.1.1'},T); ok(r.d.logged===true,'telemetry → device_env log')
r=await j('POST','/api/device/v1/telemetry',{env:{t:21.5},batt:{pct:86}},T); ok(r.d.logged===false,'device_env rate-limited to 1/h')
r=await j('GET','/api/logs',null,C); const ev=r.d.map(x=>x.event)
ok(ev.includes('device_copy')&&ev.includes('device_env')&&ev.includes('device_paired'),'Log tab shows device_copy, device_env, device_paired')
console.log('   Log tab:', r.d.filter(x=>x.event.startsWith('device_')).map(x=>`${x.event}: ${x.text}`).join(' | '))
r=await j('GET','/api/devices',null,C); ok(r.d[0].battery===86&&r.d[0].rssi===-61&&r.d[0].fwVersion==='0.1.1','device status updated (batt/rssi/fw)')
r=await j('POST','/api/device/v1/capture',null,T); ok(r.s===501,'capture gated on D-5')
r=await j('DELETE',`/api/devices/${devId}`,null,C); ok(r.d.ok,'revoke')
r=await j('GET','/api/device/v1/sync',null,T); ok(r.s===401,'revoked token stops syncing')
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail?1:0)
