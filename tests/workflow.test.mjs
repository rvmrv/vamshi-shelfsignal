import assert from 'node:assert/strict';
import test from 'node:test';
import {initial,change,view} from '../dist/model.mjs';
test('Inventory & reorder alerts',()=>{
const s=initial(),d={sku:'Red',qty:6,mode:'Receive'};
change(s,'save',d);assert.equal(view(s).metrics[0][1],0);
assert.throws(()=>change(s,'save',{...d,mode:'Use',qty:7}));
change(s,'save',{...d,mode:'Use',qty:2});assert.equal(view(s).metrics[2][1],6);
assert.throws(()=>change(s,'Remove',{},1));
});
