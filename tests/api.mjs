import assert from 'node:assert/strict'
import handler from '../api/ai.mjs'
process.env.OPENROUTER_API_KEY='test-only'
const host='example.test'
const call=async(body,origin='https://'+host)=>{
  const res={statusCode:200,setHeader(){},end(output){this.output=output}}
  await handler({headers:{host,origin,'content-type':'application/json'},method:'POST',body},res)
  return res
}
let limit=5,remaining=4,reset=null
let calls=[]
global.fetch=async(url,options)=>{
  if(url.endsWith('/key'))return Response.json({data:{limit,limit_remaining:remaining,limit_reset:reset}})
  const body=JSON.parse(options.body)
  calls.push(body)
  if(url.endsWith('/images'))return Response.json({data:[{b64_json:'iVBORw0KGgo='}]})
  const content=JSON.stringify({sender:'山田 太郎',zip:'123-4567',address:'東京都架空町'})
  return Response.json({choices:[{finish_reason:'stop',message:{content}}]})
}
assert.equal((await call({style:'gold'},'https://example.org')).statusCode,403)
assert.equal((await call({style:'gold',text:'private'})).statusCode,400)
assert.equal((await call({style:'__proto__'})).statusCode,400)
assert.equal((await call({text:'a'.repeat(1501)})).statusCode,400)
limit=null
assert.equal((await call({style:'cut'})).statusCode,503)
limit=10
assert.equal((await call({style:'cut'})).statusCode,503)
limit=5
reset='monthly'
assert.equal((await call({style:'cut'})).statusCode,503)
reset=null
remaining=0
assert.equal((await call({style:'cut'})).statusCode,402)
remaining=3
assert.equal(calls.length,0)
const result=await call({text:'山田太郎 〒1234567'})
assert.deepEqual(JSON.parse(result.output),{sender:'山田 太郎',zip:'123-4567',address:''})
assert.equal(calls[0].response_format.json_schema.strict,true)
assert.equal((await call({style:'cut'})).statusCode,200)
assert.equal(calls[1].quality,'high')
assert.equal(calls[1].n,1)
assert.equal(calls[1].model,'openai/gpt-image-2')
assert(!JSON.stringify(calls[1]).includes('山田'))
assert.equal((await call({style:'family'})).statusCode,429)
console.log('API validation and budget checks passed')
