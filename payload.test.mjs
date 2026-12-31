import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildSummary, composePayload, MAX_PAYLOAD_BYTES} from './ai-share.ts';
const build={className:'Witch',ascendancy:'Lich',level:94,mainSkillIndex:4,nodes:[12,34],skills:[{}, {}, {},{gems:[{nameSpec:'Despair',enabled:true}]}],config:{enemyLightningResist:'25',enemyIsBoss:'true',accountName:'private-account'},notes:'private-notes',rawXml:'secret',accountId:'private-id'};
const stats={FullDPS:123.456,Life:1100,EnergyShield:9000,FireResist:75,ColdResist:75,LightningResist:75,ChaosResist:70,TotalDPS:120};
test('summary excludes personal and unapproved fields, keeps real finite values',()=>{const result=buildSummary(build,stats);assert.match(result,/Lich/);assert.match(result,/94/);assert.match(result,/Despair/);assert.match(result,/123\.456/);assert.match(result,/9000/);assert.match(result,/enemyLightningResist: 25/);assert.doesNotMatch(result,/private|secret|accountId/)});
test('AI default excludes code; optional explicit code is exact',()=>{const summary=buildSummary(build,stats);assert.doesNotMatch(composePayload(summary,'TESTCODE',false),/TESTCODE/);assert.ok(composePayload(summary,'TESTCODE',true).endsWith('TESTCODE'))});
test('rejects UTF8 oversized payload, invalid stats omitted not faked',()=>{assert.throws(()=>composePayload('я'.repeat(MAX_PAYLOAD_BYTES),'',false));assert.doesNotMatch(buildSummary(build,{FullDPS:NaN}),/NaN|Infinity|Полный DPS: 0/)});
