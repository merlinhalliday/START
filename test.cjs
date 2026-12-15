const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const source = fs.readFileSync(__dirname + '/game.js', 'utf8');
const pick = items => items[0];
const context = vm.createContext({
    document:{querySelector: () => ({})},
    Phaser:{Game:class {}, Scale:{}, Utils:{Array:{GetRandom:pick, Shuffle:x=>x}},
        Math:{Between:()=>0, FloatBetween:()=>.5}}
});

test('charge, points, end of round and restart', () => {
    vm.runInContext(source,context);
    let tick,hit,update,points,shots=0,restarts=0,paused=false;
    const input={};
    const cannon={frame:{name:7},setOrigin(){return this},setFrame(n){this.frame.name=n}};
    const bomb={y:721,play(){return this},setVelocity(){},destroy(){}};
    const group={get:()=>bomb,getChildren:()=>[bomb],create(){shots++;return bomb}};
    context.create.call({
        add:{image:()=>cannon,text:()=>({setText:s=>points=s,setOrigin(){return this}}),particles:()=>({explode(){}})},
        anims:{exists:()=>true},input:{on:(event,fn)=>input[event]=fn},
        scene:{restart:()=>restarts++},events:{on:(event,fn)=>update=fn},
        time:{addEvent:e=>tick=e.callback,removeAllEvents(){}},
        physics:{add:{group:()=>group,overlap:(a,b,fn)=>hit=fn},pause:()=>paused=true}
    });
    const tap=()=>input.pointerdown({x:500,y:200});
    for(let i=0;i<8;i++) tap();
    assert.equal(shots,7);
    hit(bomb,bomb);
    assert.match(points,/1$/);
    update();
    assert.match(points,/0$/);
    for(let i=0;i<45;i++) tick();
    assert.equal(cannon.frame.name,7);
    assert.ok(paused);
    tap();
    assert.equal(restarts,1);
});
