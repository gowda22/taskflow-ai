import test from 'node:test';import assert from 'node:assert/strict';import {mockSuggestion,suggest} from '../src/ai.js';
test('mock study suggestions are relevant and labeled',()=>{const r=mockSuggestion('Study for interview');assert.equal(r.mode,'mock');assert.equal(r.steps.length,4);assert.match(r.steps[0],/topics/);});
test('mock project uses engineering steps',()=>assert.match(mockSuggestion('Build an app').steps[1],/data model/));
test('mock is deterministic',()=>assert.deepEqual(mockSuggestion('Buy groceries'),mockSuggestion('Buy groceries')));
test('live mode refuses missing credentials',async()=>await assert.rejects(suggest('Task','',{AI_MODE:'live'}),/not configured/));