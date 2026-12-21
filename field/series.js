'use strict';
// An assignment link contains only ordered, whitelisted scenario identifiers.
// Each profile has its own cursor, checkpoint and first result per round.
let seriesRun=null;
const packId=list=>list.join('.');
function seriesKeys(code){
 if(typeof code!=='string'||!code||code.length>350)return [];
 const ids=code.split('.');
 return ids.length<=caseDeck.length&&new Set(ids).size===ids.length&&ids.every(k=>Object.hasOwn(incidents,k))?ids:[]
}
const caseByKey=k=>caseDeck.find(row=>row[0]===k);
const groupUrl=code=>location.href.split(/[?#]/)[0]+'#series/'+code;
const seriesPath=code=>'#series/'+code;
function seriesDraft(code){
 let chosen=seriesKeys(code);
 root.className='assignment';
 root.innerHTML=header('Для викладача','#share')+`<section class="bookhead"><small>Підбірка викликів</small><h1>Завдання для групи</h1>
 <p>Торкайся сцен у потрібному порядку. Ще один дотик зніме вибір. В одному посиланні можна об’єднати до ${caseDeck.length} викликів.</p></section>
 <div class="sets"><button data-set="stop.trail.kitchen">Перша допомога</button><button data-set="shelter.returning.forest">ВМП</button><button data-set="stable.change.arrest">Зміна стану</button></div>
 <div class="pickCases">${caseDeck.map(([k,img,name,about])=>`<button data-pick="${k}" aria-pressed="false"><i style="${frameStyle(img)}"></i><span><b>${name}</b><small>${about}</small></span><strong>+</strong></button>`).join('')}</div>
 <aside class="assignmentTools"><div><b id="pickCount" aria-live="polite"></b><button id="clearPicks">Очистити</button></div><div>
 <button id="previewSet">Переглянути</button><button class="gold" id="copySet">Скопіювати посилання</button></div></aside>`;
 const options=[...document.querySelectorAll('[data-pick]')];
 function update(){
  options.forEach(b=>{
   const index=chosen.indexOf(b.dataset.pick);
   b.setAttribute('aria-pressed',String(index>=0));
   b.querySelector('strong').textContent=index<0?'+':index+1
  });
  $('#pickCount').textContent='Обрано · '+chosen.length;
  for(const id of ['#previewSet','#clearPicks','#copySet'])$(id).disabled=!chosen.length;
  $('#copySet').textContent='Скопіювати посилання'
 }
 options.forEach(b=>b.onclick=()=>{
  const k=b.dataset.pick;
  if(chosen.includes(k))chosen=chosen.filter(v=>v!==k);else chosen.push(k);
  update()
 });
 document.querySelectorAll('[data-set]').forEach(b=>b.onclick=()=>{chosen=seriesKeys(b.dataset.set);update()});
 $('#clearPicks').onclick=()=>{chosen=[];update()};
 $('#previewSet').onclick=()=>{if(chosen.length)location.hash=seriesPath(packId(chosen))};
 $('#copySet').onclick=()=>{if(chosen.length)copyNote(groupUrl(packId(chosen)),$('#copySet'))};
 update()
}
function readSeries(code){
 const keys=seriesKeys(code);
 if(!keys.length)return null;
 const state=data('series_'+code,null)||{round:1,results:[]};
 return {code,keys,round:state.round,results:state.results}
}
function seriesText(row){
 const rows=row.results.map(({err,tips,guided},i)=>num(i+1)+' · '+caseByKey(row.keys[i])[2]+' — помилок '+err+', підказок '+tips+(guided?' · з орієнтирами':''));
 return ['ВМП та МНС by DVas · '+users.name(),'Серія '+row.round+' · '+rows.length+' / '+row.keys.length,...rows,
  'Самостійно без помилок · '+row.results.filter(r=>r.st===3).length+' / '+row.keys.length,
  'Самозвіт онлайн-тренажера',groupUrl(row.code)].join('\n')
}
function seriesLobby(code){
 const row=readSeries(code);
 if(!row){
  root.innerHTML=header('Завдання для групи','#')+'<h1>Неповне посилання</h1><p>Відкрий повне посилання від викладача або обери вправу в бібліотеці.</p>'+action('#calls','До викликів');
  return
 }
 root.className='assignment';
 const {keys,results,round}=row,n=results.length,finished=n===keys.length,perfect=results.filter(r=>r.st===3).length;
 const next=caseByKey(keys[finished?0:n]);
 const nextPath='#leg/'+code+'/'+round+'-'+n;
 root.innerHTML=header('Завдання для групи','#calls')+`<section class="batchHead" style="${frameStyle(next[1])}"><div><small>Серія ${round} · ${clean(users.name())}</small>
 <h1>${finished?'Серію завершено':n?'Наступний виклик':'Твоя зміна'}</h1>
 <p>${finished?'Самостійно й без помилок · '+perfect+' / '+keys.length:next[2]}</p>
 <div class="seriesTrack">${keys.map((k,j)=>`<i class="${j<n?results[j].st===3?'clearStep':'didStep':j===n?'nextStep':''}"></i>`).join('')}</div></div></section>
 <div class="seriesPerson"><span>Пройдено · ${n} / ${keys.length}</span><a href="#profiles/series/${code}">${glyph('person')} ${finished?'Передати телефон':'Змінити профіль'}</a></div>`+
 (finished?'<button id="shareScore" class="gold">Скопіювати свій результат '+glyph('share')+'</button>':action(nextPath,n?'Продовжити':'Почати серію','play'))+
 `<p class="seriesNote">${finished?'Передай текст викладачу самостійно. Це навчальний самозвіт.':'На спільному телефоні обери свій профіль. Помилки й підказки входять до розбору.'} ${users.current()==='guest'?'Результат гостя тимчасовий.':'Прогрес зберігається в цьому браузері.'}</p>
 <div class="seriesList">${keys.map((k,i)=>{
  const [,img,name]=caseByKey(k),r=results[i],canRead=r&&reviewById(String(r.at));
  const tag=canRead?'a':'div';
  return `<${tag} ${canRead?'href="#review/'+r.at+'"':''}><i style="${frameStyle(img)}"></i><span><small>${num(i+1)} · ${r?'Помилок '+r.err+' · Підказок '+r.tips+(r.guided?' · Навчання':''):i===n?'На черзі':'Далі'}</small><b>${name}</b></span>${r?'<strong>'+('★'.repeat(r.st))+'</strong>':''}</${tag}>`
 }).join('')}</div>
 <button id="linkSeries">Скопіювати завдання без результатів ${glyph('share')}</button>`+
 (finished?'<button id="anotherSeries">Пройти серію ще раз '+glyph('redo')+'</button>':'')+
 action('#builder/'+code,'Змінити підбірку','book',false)+action('#','На головну','home',false)+menu('');
 $('#linkSeries').onclick=()=>copyNote(groupUrl(code),$('#linkSeries'));
 if(finished){
  $('#shareScore').onclick=()=>copyNote(seriesText(row),$('#shareScore'));
  $('#anotherSeries').onclick=()=>{
   put('series_'+code,{round:round+1,results:[]});put('currentSeries',code);route()
  }
 }
}
function beginLeg(code,slot){
 const row=readSeries(code);
 const n=row?.results.length;
 if(!row||n>=row.keys.length||slot!==row.round+'-'+n){
  location.replace(row?seriesPath(code):'#calls');return
 }
 seriesRun=row;
 put('currentSeries',code);
 inCall=true;key='live_'+row.keys[n];id=0;
 start()
}
function finishLeg(saved){
 const {code,results,round}=seriesRun;
 const row=readSeries(code);
 if(row.round!==round||row.results.length!==results.length)return;
 const {err,tips,st,at,guided}=saved;
 row.results.push({err,tips,st,at,guided});put('series_'+code,{round,results:row.results});
 if(row.results.length===row.keys.length&&data('currentSeries','')===code)put('currentSeries','');
 put('latestSeries',code)
}
function seriesCard(includeFinished=false){
 const row=readSeries(data('currentSeries','')||(includeFinished?data('latestSeries',''):''));
 if(!row)return '';
 const n=row.results.length;
 return `<a class="resume2" href="${seriesPath(row.code)}"><div><small>Завдання для групи · ${n} / ${row.keys.length}</small><b>${n===row.keys.length?'Результат серії':'Продовжити серію'}</b></div>${glyph('arrowR')}</a>`
}
