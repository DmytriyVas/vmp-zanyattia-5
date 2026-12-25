const test=require('node:test');
const assert=require('node:assert/strict');
const {report}=require('../p441/contact.js');
for(const key of ['dispatch','cardiac']){
 test(key+' separates unconfirmed, observed and confirmed times',()=>{
  const unknown=report(key,()=>.8),known=report(key,()=>.25);
  const guessed=key==='dispatch'?'17:00':'13:00';
  assert.ok(unknown.verify(unknown.seen,guessed,false));
  assert.ok(unknown.verify(unknown.seen,unknown.seen,false));
  assert.ok(unknown.verify('09:00','',true));
  assert.equal(unknown.verify(unknown.seen,'',true),null);
  assert.ok(known.verify(known.onset,known.seen,false));
  assert.ok(known.verify(known.seen,'',true));
  assert.equal(known.verify(known.seen.replace(':',''),known.onset.replace(':',''),false),null);
 });
}
test('час приймається в будь-якому записі',()=>{
 for(const key of ['dispatch','cardiac']){const m=report(key,()=>.25);for(const sep of ['',':','-','.',' '])
  assert.equal(m.verify(m.seen.replace(':',sep),m.onset.replace(':',sep),false),null,key+' '+sep)}
});
