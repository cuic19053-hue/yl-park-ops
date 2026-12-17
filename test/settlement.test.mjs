import test from 'node:test'
import assert from 'node:assert/strict'
import P from '../core.js'

const day='2026-12-18'
function ticket(sold,stamp,amount){
  return {day:sold,qty:2,amount:24000,rq:1,ra:amount,version:2,
    log:[{action:'退款后待提交',time:stamp+' 10:00:00',qty:1,amount,version:2}]}
}
test('到账核对按登记日区分当日票与旧票，销售额不预扣退款',()=>{
  const db={orders:[ticket(day,day,6250),ticket('2026-12-17',day,6251),ticket(day,'2026-12-19',100)]}
  const copy=structuredClone(db)
  assert.deepEqual(P.settlementInput(db,day),{count:2,sales:48000,same:6250,before:6251,future:0,undated:0})
  assert.deepEqual(db,copy)
})
test('售票日晚于登记日、未归日累计和重复版本不冲减到账',()=>{
  const a=ticket(day,day,100),b=ticket(day,day,200)
  a.log=[]
  b.log.push({...b.log[0]})
  const db={orders:[a,b,ticket('2026-12-19',day,200)]}
  assert.deepEqual(P.settlementInput(db,day),{count:2,sales:48000,same:0,before:0,future:1,undated:2})
})
test('无销售日也可发生跨期净退款，拒绝不存在的日期',()=>{
  const db={orders:[ticket('2026-11-30',day,471)]}
  assert.deepEqual(P.settlementInput(db,day),{count:0,sales:0,same:0,before:471,future:0,undated:0})
  assert.throws(()=>P.settlementInput(db,'2026-02-29'))
})
