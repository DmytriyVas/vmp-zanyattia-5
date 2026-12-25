
/* Actions, their corresponding scenes and the guided stories.
   Clinical choices stay in scenarios.json. Simulations own their state. */
const Stations=(()=>{
 const r=n=>`МОЗ № 441 · порядок № ${n}`;
 const catalog={
  tourniquet:['krov','Турнікет','band','b04-prosochuietsia',r(4),'Зупини кровотечу, закріпи вороток і запиши час.'],
  aed:['slr','Дефібрилятор','aed','08-azd',r(1)+' · п. 4','Наклей електроди й виконай команди АЗД.'],
  adult:['slr','СЛР дорослого','beat','06-kompresiia',r(1),'Зроби 30 натискань у рівному темпі.'],
  child:['slrdity','СЛР дитини','beat','06-kompresii',r(2),'Зроби 15 натискань у рівному темпі.'],
  start:['sort','Сортування START','triage','02-ity','START · поза наказом № 441','Визнач, кому з постраждалих допомога потрібна найшвидше.'],
  airway:['obstr','Перешкода диханню','cough','01-kashel',r(3),'Послухай, як людина кашляє, і виріши, що робити.'],
  call:['insult','Час появи ознак','dispatch','05-chas',r(5),'Передай диспетчеру те, що знаєш точно.'],
  monitor:['bokove','Контроль дихання','watch','07-holova',r(1),'Перевіряй, як дихає людина без свідомості.'],
  limb:['perelom','Контроль іммобілізації','splint','04-puls',r(13),'Перевір пульс до і після накладання шини.'],
  cool:['opik','Опік у дорослого','cool','03-voda',r(19),'Виріши, чи можна охолоджувати опік і скільки.'],
  chest:['hrudy','Герметична наліпка','seal','04-vydykh',r(7),'Наклади наліпку після видиху й стеж за диханням.'],
  field:['march','Огляд MARCH','march','04-ukryttia','МОЗ № 441 · порядок 29 / мнемоніка MARCH','Оглянь пораненого по порядку, коли ви вже в укритті.'],
  crush:['stz','Час здавлення','crush','02-chas',r(15),'Порахуй, скільки минуло часу, і виріши, чи можна звільняти.'],
  shock:['shok','Зміна стану','observe','04-teplo',r(16),'Стеж за диханням і повідом 103, якщо стане гірше.'],
  heart:['infarkt','Передача бригаді','cardiac','06-kontrol',r(6),'Розпитай і передай, коли почався біль.']
 };
 // Кадр перед вправою: не показує правильну дію наперед.
 const BEFORE={adult:'01-zagalnyi',child:'01-zagalnyi',aed:'01-zagalnyi',cool:'01-zagalnyi',chest:'02-rana'};
 const unit=(id,patch={})=>{
  const [scene,q,drill,f,ref,objective]=catalog[id],b=BEFORE[id];
  return {id,scene,q,drill,f,...(b?{b}:{}),ref,objective,...(drill==='beat'?{rhythm:id==='adult'?30:15}:{}),...patch};
 };
 // A practical step replaces the corresponding choice sequence, or follows it as a separate event.
 function build(s){
  
  const source=Practice.list(s);
  if(s.id==='sort')return [unit('start')];
  const replace={
   obstr:[0,4,'airway'],infarkt:[4,4,'heart'],insult:[1,2,'call'],perelom:[2,5,'limb'],
   shok:[5,6,'shock'],hrudy:[1,2,'chest'],opik:[2,3,'cool'],stz:[1,1,'crush'],
   bokove:[5,6,'monitor'],march:[3,3,'field'],slr:[7,10,'aed']
  }[s.id];
  if(replace)source.splice(replace[0],replace[1]-replace[0],unit(replace[2],{embedded:true}));
  return source;
 }
 return {catalog,unit,build};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Stations;
