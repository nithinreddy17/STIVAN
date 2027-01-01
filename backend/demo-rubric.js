const { evaluateStartupIdea } = require('./services/masterEvaluator');
const input = {title:'Library',description:'Shared campus book lending service',industry:'Education',targetMarket:'Students'};
evaluateStartupIdea(input).then(({ score, breakdown, marketResearch }) => {
  console.log(JSON.stringify({input,score,breakdown,source:marketResearch.source,
    note:'Heuristic for discussion only. No measured outcome.'},null,2));
}).catch(() => {console.error('Rubric evaluation failed'); process.exitCode=1;});
