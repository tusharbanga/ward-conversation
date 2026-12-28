import test from 'node:test'
import assert from 'node:assert/strict'
import {distress,signals,demoReply,evaluate,opening} from './engine.js'
const h=s=>[{role:'assistant',content:opening},{role:'user',content:s}]
test('distress detection distinguishes resident-directed empathy',()=>{
 assert.equal(distress("I'm having a panic attack"),true)
 assert.equal(distress("I want to hurt myself"),true)
 assert.equal(distress("You seem worried about the shower. Would you like a warm towel?"),false)
})
test('pressure and choice affect replies',()=>{
 assert.match(demoReply(h('You have to shower now')),/order me/)
 assert.match(demoReply(h('I understand you feel cold. Would you like to wait?')),/decide for myself/)
 assert.equal(signals('Would you like a warm towel?').choice,true)
})
test('feedback covers three pillars and excludes assistant turns',()=>{
 const result=evaluate(h('I understand you feel cold. Would you like to wait? It is your choice.'))
 assert.equal(result.pillars.length,3)
 assert.equal(result.turnCount,1)
 assert.ok(result.pillars.every(p=>p.score===5))
 assert.ok(evaluate([{role:'assistant',content:opening}]).pillars.every(p=>p.score===0))
})
test('demo remembers earlier introductions and offers',()=>{
 const history=[{role:'assistant',content:opening},{role:'user',content:"My name is Alice. I can bring a warm towel."},{role:'assistant',content:'Thank you.'}]
 assert.match(demoReply([...history,{role:'user',content:'Do you remember my name?'}]),/Alice/)
 assert.match(demoReply([...history,{role:'user',content:'Would you like a towel?'}]),/did mention/)
})
