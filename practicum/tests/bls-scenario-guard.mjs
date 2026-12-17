// Вузький запобіжник для симулятора. Не повний алгоритм СЛР.
// Вхід — уже отримані спостереження після первинного огляду, не «істинний» стан пацієнта.
const roles = new Set(['first-aid-441', 'healthcare-aha-2025']);
const breaths = new Set(['not-assessed', 'normal', 'absent', 'agonal', 'uncertain']);
const pulses = new Set(['not-assessed', 'present', 'absent', 'not-definite']);
const action = (id, onWrong) => ({id, onWrong});

const neverCount = action('count-respiratory-rate',
  'Зараз потрібна коротка оцінка наявності нормального дихання, а не підрахунок вдихів за хвилину.');
const arrest = {
  branch:'arrest',
  priority:'start-cpr',
  clinicalRateAllowed:false,
  reject:[action('count-respiratory-rate','Підрахунок частоти не має затримувати СЛР: нормальне дихання не визначається. Агональні вдихи не є нормальним диханням.'), action('wait','У цій гілці очікування затримує допомогу.')]
};

export function resolveBlsTrainingBranch(observation) {
  const {role, responsive, breathing, centralPulse = 'not-assessed'} = observation;
  if (!roles.has(role) || typeof responsive !== 'boolean' || !breaths.has(breathing) || !pulses.has(centralPulse)) {
    throw new TypeError('Некоректні дані навчальної сцени');
  }
  // Пульс тут саме центральний. Відсутність дистального пульсу — інший стан.
  if (role === 'first-aid-441' && centralPulse !== 'not-assessed') {
    return {branch:'authoring-error', priority:null, clinicalRateAllowed:false,
      reject:[], reason:'У цій навчальній ролі не використовується перевірка пульсу для розпізнавання зупинки.'};
  }
  if (centralPulse === 'absent' && (responsive || breathing === 'normal')) {
    return {branch:'authoring-error', priority:null, clinicalRateAllowed:false,
      reject:[], reason:'Суперечливі спостереження для цього навчального випадку; автор має розвести їх на окремі гілки або явно моделювати помилкове вимірювання.'};
  }
  if (responsive) return {branch:'outside-scope', priority:null, clinicalRateAllowed:false, reject:[]};
  if (breathing === 'not-assessed') {
    return {branch:'initial-assessment', priority:role === 'first-aid-441' ? 'check-normal-breathing' : 'check-breathing-and-pulse-together',
      clinicalRateAllowed:false, reject:[neverCount]};
  }
  if (role === 'first-aid-441') {
    if (breathing !== 'normal') return {...arrest, reject:arrest.reject.map(item => ({...item}))};
    return {branch:'normal-breathing', priority:'follow-role-monitoring', clinicalRateAllowed:false, reject:[]};
  }
  // Для цієї ролі фізично невизначений пульс на завершенні короткої оцінки
  // позначати not-definite, а не not-assessed.
  if (centralPulse === 'not-assessed') {
    return {branch:'initial-assessment', priority:'check-breathing-and-pulse-together', clinicalRateAllowed:false, reject:[neverCount]};
  }
  if (centralPulse === 'present' && breathing === 'normal') {
    return {branch:'normal-breathing', priority:'follow-role-monitoring', clinicalRateAllowed:false, reject:[]};
  }
  if (centralPulse === 'present') {
    return {branch:'pulse-but-no-normal-breathing', priority:'follow-healthcare-ventilation-branch', clinicalRateAllowed:false, reject:[neverCount]};
  }
  if (breathing !== 'normal') return {...arrest, reject:arrest.reject.map(item => ({...item}))};
  return {branch:'unresolved-observations', priority:null, clinicalRateAllowed:false, reject:[neverCount],
    reason:'Комбінація не охоплена цим малим набором сценаріїв. Не вигадувати відповідь для оцінювання.'};
}

// Викликати і при показі дій, і в обробнику відповіді. Помилку можна показувати як
// навчальний варіант; вона ніколи не просуває сценарій і не дає бал.
export function checkBlsTrainingChoice(observation, choice) {
  const state = resolveBlsTrainingBranch(observation);
  const blocked = state.reject.find(item => item.id === choice);
  if (blocked) return {advance:false, feedback:blocked.onWrong, branch:state.branch};
  if (state.priority && choice === state.priority) return {advance:true, branch:state.branch};
  return {advance:false, feedback:state.reason || 'Ця дія не відповідає поточному етапу сценарію.', branch:state.branch};
}
