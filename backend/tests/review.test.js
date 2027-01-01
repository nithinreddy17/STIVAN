const test = require('node:test');
const assert = require('node:assert/strict');
const {evaluateStartupIdea} = require('../services/masterEvaluator');
const signingSecret = require('../config/signing');
const input = { title: 'Library', description:'Shared campus book lending service', industry:'Education', targetMarket:'Students' };

test('missing and weak signing keys fail closed', () => {
  for (const key of [undefined, '', 'short', ' '.repeat(40)]) assert.throws(()=>signingSecret({JWT_SECRET:key}));
  assert.equal(signingSecret({JWT_SECRET:'z'.repeat(40)}).length,40);
});
test('report distinguishes heuristic assumptions from data', async () => {
  const report = await evaluateStartupIdea(input);
  assert.equal(report.marketResearch.source, 'keyword_rules');
  assert.equal(report.marketResearch.validatedByRealData, false);
  assert.equal(report.successProbabilityViz.calibrated, false);
  assert.doesNotMatch(JSON.stringify(report.executiveSummary), /Success Probability|Real Market Data/i);
  assert.equal(Object.keys(report.breakdown).length >= 8, true);
});
test('repeat evaluations reproduce score and dimensions', async () => {
  const a = await evaluateStartupIdea(input);
  const b = await evaluateStartupIdea(input);
  assert.deepEqual(a.breakdown,b.breakdown);
  assert.equal(a.score,b.score);
  assert.ok(Number.isFinite(a.score) && a.score>=0 && a.score<=100);
});
test('development endpoints reject anonymous requests without a database', async () => {
  const express = require('express');
  const app = express();
  app.use('/dev',require('../routes/devRoutes'));
  const server = app.listen(0,'127.0.0.1');
  await require('node:events').once(server,'listening');
  try {
    const r = await fetch('http://127.0.0.1:'+server.address().port+'/dev/chat-metrics');
    assert.equal(r.status,401);
  } finally { server.close(); }
});

test('route modules load with no provider key and offline chat is explicit', async () => {
  for (const key of ['GEMINI_API_KEY','OPENAI_API_KEY','PERPLEXITY_API_KEY','GROQ_API_KEY','CLAUDE_API_KEY']) delete process.env[key];
  for (const name of ['auth','user','admin','idea','chat','community','vision']) {
    assert.equal(typeof require('../routes/'+name+'Routes'), 'function');
  }
  assert.match(await require('../services/chatService').getChatReply('example'), /disabled/);
});

test('invalid rubric fields return 400 before evaluation', async () => {
  const {createAndEvaluateIdea} = require('../controllers/ideaController');
  for (const change of [{title:'  '},{description:{}},{teamStrength:11},{teamStrength:'oops'},{traction:'maybe'}]) {
    let status;
    await createAndEvaluateIdea({body:{...input,...change}}, {status(s){status=s;return this;},json(){}});
    assert.equal(status,400);
  }
});

test('Vision list and detail queries bind the owner', async t => {
  const Idea = require('../models/Idea');
  const controller = require('../controllers/visionController');
  const req={params:{id:'a'.repeat(24)},user:{userId:'demo'}};
  let list, detail;
  t.mock.method(Idea,'find',filter => { list=filter;return {sort:()=>({limit:()=>[]})}; });
  t.mock.method(Idea,'findOne',filter => { detail=filter;return null; });
  const res={status(){return this;},json(){}};
  await controller.getUserAnalyses(req,res);
  await controller.getAnalysis(req,res);
  assert.deepEqual(list,{userId:'demo'});
  assert.deepEqual(detail,{userId:'demo',_id:req.params.id});
});

test('Mongoose accepts a rubric result and retains source without a database', async () => {
  const Idea = require('../models/Idea');
  const result = await evaluateStartupIdea(input);
  const record = new Idea({...input,...result,userId:'a'.repeat(24),
    suggestions:result.topRecommendations?.map(r => r.action) || result.suggestions || []});
  assert.equal(record.validateSync(),undefined);
  assert.equal(record.marketResearch.source,'keyword_rules');
});
