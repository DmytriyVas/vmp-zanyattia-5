import {test} from 'node:test';
import assert from 'node:assert/strict';
import {resolveBlsTrainingBranch as resolve, checkBlsTrainingChoice as choose} from './bls-scenario-guard.mjs';
const lay = {role:'first-aid-441', responsive:false, breathing:'agonal'};
const professional = {role:'healthcare-aha-2025', responsive:false, breathing:'absent', centralPulse:'absent'};
test('МОЗ: агональні, відсутні або сумнівні вдихи не вважаються нормальним диханням', () => {
  for (const breathing of ['agonal','absent','uncertain']) {
    const obs = {...lay, breathing};
    assert.equal(resolve(obs).branch, 'arrest');
    assert.equal(choose(obs,'count-respiratory-rate').advance, false);
    assert.equal(choose(obs,'start-cpr').advance, true);
  }
});
test('Домедична гілка не вимагає пульсу й не змішує ролі', () => {
  assert.equal(resolve({...lay, breathing:'not-assessed'}).priority,'check-normal-breathing');
  assert.equal(resolve({...lay, centralPulse:'absent'}).branch,'authoring-error');
  assert.equal(resolve({...lay, breathing:'normal'}).branch,'normal-breathing');
});
test('Медпрацівник: без певного пульсу після оцінки і без нормального дихання — СЛР', () => {
  for (const centralPulse of ['absent','not-definite']) {
    const obs={...professional, centralPulse};
    assert.equal(choose(obs,'count-respiratory-rate').advance,false);
    assert.equal(choose(obs,'start-cpr').advance,true);
  }
});
test('Медпрацівник: неоцінений пульс, наявний пульс і нормальне дихання — різні гілки', () => {
  assert.equal(resolve({...professional, centralPulse:'not-assessed'}).branch, 'initial-assessment');
  assert.equal(resolve({...professional, centralPulse:'present'}).branch, 'pulse-but-no-normal-breathing');
  assert.equal(choose({...professional, centralPulse:'present'},'start-cpr').advance,false);
  assert.equal(resolve({...professional, breathing:'normal',centralPulse:'present'}).branch, 'normal-breathing');
});
test('Неможливий для цієї сцени набір ознак і невідомі дії не зараховуються', () => {
  const obs={...professional,breathing:'normal'};
  assert.equal(resolve(obs).branch,'authoring-error');
  assert.equal(choose(obs,'start-cpr').advance,false);
  assert.equal(choose(professional,'manual-shortcut').advance,false);
  assert.throws(()=>resolve({...professional,breathing:'n/a'}), TypeError);
});
