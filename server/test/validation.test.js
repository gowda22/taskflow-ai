import test from 'node:test';
import assert from 'node:assert/strict';
import {patchSchema,taskSchema} from '../src/validation.js';
test('PATCH preserves omitted fields',()=>assert.deepEqual(patchSchema.parse({status:'completed'}),{status:'completed'}));
test('empty and invalid patches rejected',()=>{assert.equal(patchSchema.safeParse({}).success,false);assert.equal(patchSchema.safeParse({status:'invalid'}).success,false)});
test('new tasks receive defaults',()=>assert.equal(taskSchema.parse({title:'Example'}).status,'pending'));
