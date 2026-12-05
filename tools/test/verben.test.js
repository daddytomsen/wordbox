// Verb-Jagd (since 2.11): the irregular verbs as cards with three stars, mixed into every round, drilled outside the Karteikasten.
const { load, lists } = require('./harness');
const units = lists();
let fails = 0; const ok = (c, msg) => { if (!c) { fails++; console.log('  FAIL', msg) } };
const DAY = 864e5, at = (m, d, h = 16) => new Date(2026, m - 1, d, h, 0, 0).getTime();
const VU = units.find(u => u.id === 'irregular-verbs'), vids = VU.words.map(w => w.id);
const base = { v: 1, econ: 2, tempo: 'fast', onboarded: true, v2: true, sound: false, speak: false, goal: 150, goalDay: '', lvl: 1, coins: 0, news: 'frost26', newsUp: 'stars1', newsVerb: 'verbs1', shopSeen: 22 };
const app = (t, extra, more) => load(Object.assign({ clock: { t }, storage: { 'wordbox.units.v1': JSON.stringify(units), 'wordbox.prog.v1': JSON.stringify(Object.assign({}, base, extra || {})) } }, more || {}));
const answer = (A, right = true) => {
  const Q = A.S.quiz, q = Q.list[Q.i];
  if (q.type === 'forms') { const w = A.S.byId.get(q.wid); Q.typed = right ? [w.en, w.past.split(' / ')[0], w.pp.split(' / ')[0]] : [w.en, w.past, 'xx']; A.ACT['type-check']() }
  else if (!q.options) A.settle(right, false);
  else A.answerMC(right ? q.options.indexOf(q.answer) : q.options.findIndex(o => o !== q.answer));
  return q;
};
const playRound = (A, ids, mode, right = () => true, n = 10) => { A.startRound(ids, mode, n, { extras: false }); const qs = []; let i = 0; while (A.S.quiz) { qs.push(answer(A, right(i++))); A.nextQ() } return qs };
const cards = (A, s) => vids.filter(id => A.vstars(id) === s).length;
const setCards = (A, f) => { A.S.prog.verbs = {}; vids.forEach((id, i) => { A.S.prog.verbs[id] = { s: f(i), t: 0 } }) };

// the list of p. 292 has every form
{
  const A = app(at(12, 5));
  ok(VU.words.length === 41 && VU.words.every(w => w.en && w.past && w.pp && w.de && w.page === '292'), '41 verbs, each with infinitive, simple past, past participle and German');
  const f = en => { const w = VU.words.find(x => x.en === en); return [w.past, w.pp, w.de].join(' | ') };
  ok(f('to be') === 'was / were | been | sein' && f('to choose') === 'chose | chosen | (aus)wählen' && f('to get') === 'got | got / gotten | bekommen' && f('to burn') === 'burnt / burned | burnt / burned | (ab)brennen', 'forms as printed: ' + f('to get'));
  ok(f('to blow up') === 'blew up | blown up | in die Luft sprengen' && f('to go') === 'went | gone | fahren; gehen' && f('to feed') === 'fed | fed | (zu) essen geben; füttern', 'multi-word verbs and two meanings');
  ok(vids.every((id, i) => id === 'irregular-verbs-' + String(i + 1).padStart(3, '0')), 'word ids unchanged, so the Karteikasten keeps its progress');
  ok(A.drillWords().length === 41 && A.drillOn(), 'the drill knows all 41');
}

// written forms are checked strictly: the typical mistake is not a slip of the finger
{
  const A = app(at(12, 5));
  const c = (i, t) => A.checkForm(i, t);
  ok(c('chosen', 'chosen') && !c('choosen', 'chosen') && !c('chose', 'chosen') && !c('chosed', 'chose'), 'choosen and chosed are wrong');
  ok(!c('brougth', 'brought') && !c('thougt', 'brought') && c('Brought', 'brought') && c(' brought ', 'brought'), 'brougth is wrong, capitals and spaces do not matter');
  ok(c('was/were', 'was / were') && c('was', 'was / were') && c('were', 'was / were') && c('was / were', 'was / were') && c('was, were', 'was / were') && !c('was/been', 'was / were'), 'was/were: both, one of them, or with a comma');
  ok(c('burnt', 'burnt / burned') && c('burned', 'burnt / burned') && c('got', 'got / gotten') && c('gotten', 'got / gotten'), 'both right forms count');
  ok(c('to choose', 'to choose') && c('choose', 'to choose') && c('to hold up', 'to hold up') && c('hold up', 'to hold up') && !c('holdup', 'to hold up') && c('blew up', 'blew up'), 'infinitive with or without to, words after the verb');
  ok(!c('', 'went') && !c('  ', 'went') && !c('/', 'went'), 'nothing written is wrong');
}

// questions on the forms: one right answer, three wrong ones that look like the usual mistakes
{
  const A = app(at(12, 5)), bad = [];
  for (const id of vids) {
    const w = A.S.byId.get(id), pp = A.makeQ(w, 'pp'), pr = A.makeQ(w, 'pair');
    const ppRight = w.pp.split(' / ').map(x => x.toLowerCase());
    if (pp.options.length !== 4 || pp.options.filter(o => o === pp.answer).length !== 1 || pp.options.some(o => o !== pp.answer && ppRight.indexOf(o.toLowerCase()) >= 0) || new Set(pp.options).size !== 4) bad.push('pp ' + w.en + ': ' + pp.options.join(', '));
    if (pr.options.length !== 4 || pr.options.filter(o => o === pr.answer).length !== 1 || new Set(pr.options.map(o => o.toLowerCase())).size !== 4) bad.push('pair ' + w.en + ': ' + pr.options.join(', '));
    if (!/ – /.test(pr.answer) || pr.options.some(o => !/ – /.test(o))) bad.push('pair format ' + w.en);
  }
  ok(!bad.length, 'every verb: pp and pair questions with four different options and one right one ' + bad.slice(0, 3).join(' | '));
  const w = id => A.S.byId.get(id), byEn = en => VU.words.find(x => x.en === en).id;
  const go = A.makeQ(w(byEn('to go')), 'pp'), ch = A.makeQ(w(byEn('to choose')), 'pp');
  ok(go.answer === 'gone' && go.options.indexOf('went') >= 0, 'gone next to went: ' + go.options.join(', '));
  ok(ch.answer === 'chosen' && ch.options.indexOf('choosen') >= 0 && ch.options.indexOf('chose') >= 0, 'chosen next to choosen and chose: ' + ch.options.join(', '));
  const be = A.makeQ(w(byEn('to be')), 'pair'), bl = A.makeQ(w(byEn('to blow up')), 'pair'), cu = A.makeQ(w(byEn('to cut')), 'pair');
  ok(be.answer === 'was/were – been' && bl.answer === 'blew up – blown up' && cu.answer === 'cut – cut', 'pairs as in the table: ' + [be.answer, bl.answer, cu.answer].join(' | '));
  ok(bl.options.every(o => / up – .* up$/.test(o)), 'blow up: every option keeps "up": ' + bl.options.join(', '));
  const fo = A.makeQ(w(byEn('to burn')), 'forms');
  ok(fo.prompt === '(ab)brennen' && fo.forms.join('|') === 'to burn|burnt / burned|burnt / burned' && fo.answer === 'to burn – burnt/burned – burnt/burned', 'three forms from the German: ' + fo.answer);
}

// a card starts where the Karteikasten stands; the kind of question follows its stars
{
  const w = {}; w[vids[0]] = { l: 5, r: 6, x: 0, s: at(12, 1), d: at(12, 20) }; w[vids[1]] = { l: 2, r: 1, x: 0, s: at(12, 1), d: at(12, 3) };
  const A = app(at(12, 5), { w });
  ok(A.vstars(vids[0]) === 1 && A.vstars(vids[1]) === 0 && A.vstars(vids[2]) === 0, 'a verb that sits starts with its first star');
  const seen = [new Set(), new Set(), new Set(), new Set()];
  for (let s = 0; s <= 3; s++) { A.S.prog.verbs = { [vids[5]]: { s, t: 0 } }; for (let i = 0; i < 300; i++) seen[s].add(A.verbType(A.S.byId.get(vids[5]), true)) }
  const list = s => Array.from(seen[s]).sort().join();
  ok(list(0) === 'de-en,en-de' && list(1) === 'pair,past,pp' && list(2) === 'forms' && list(3) === 'de-en,en-de,forms,pair,pp', 'kinds by stars: ' + [0, 1, 2, 3].map(list).join(' | '));
  A.S.prog.verbs = { [vids[5]]: { s: 2, t: 0 } }; const no = new Set(); for (let i = 0; i < 200; i++) no.add(A.verbType(A.S.byId.get(vids[5]), false));
  ok(!no.has('forms') && no.has('pair'), 'no three-form place left: a silver card gets a choice instead');
}

// stars: up by one at most, to the level of the question; a wrong answer takes one away
{
  const A = app(at(12, 5)), id = vids[12], w = A.S.byId.get(id);
  const ask = (type, right) => { A.S.quiz = null; A.startRound([id], 'verbs', 1); const Q = A.S.quiz; Q.list[0] = Object.assign(A.makeQ(w, type), { drill: true, lvl: A.VERB_LVL[type] }); answer(A, right); const s = A.vstars(id); A.finish(true); return s };
  ok(ask('forms', true) === 1, 'a new card written right: only Bronze, one star at a time');
  ok(ask('en-de', true) === 1, 'the meaning again: stays Bronze');
  ok(ask('pair', true) === 2, 'the forms chosen right: Silber');
  ok(ask('pp', false) === 1, 'the forms chosen wrong: back to Bronze');
  ok(ask('pair', true) === 2 && ask('forms', true) === 3, 'forms, then all three written: Gold');
  ok(ask('de-en', true) === 3 && ask('forms', false) === 2, 'a gold card stays gold when right, loses its gold when the three forms are wrong');
  ok(ask('forms', false) === 2 && ask('en-de', false) === 0, 'a silver card stays silver after three wrong forms; the meaning wrong: back to the start');
  ok(A.S.prog.verbs[id].t === A.clock.t, 'the card remembers when it was asked');
  // the same question again after a mistake lifts nothing: the right answer was just shown
  const four = vids.slice(20, 24); A.S.prog.verbs = {}; four.forEach(x => { A.S.prog.verbs[x] = { s: 2, t: 0 } });
  A.startRound(four, 'verbs', 4); const Q = A.S.quiz, first = Q.list[0];
  Q.list = Q.list.map(q => Object.assign(A.makeQ(A.S.byId.get(q.wid), 'forms'), { drill: true, lvl: 3 }));
  answer(A, false); A.nextQ(); const again = Q.list.findIndex((q, i) => i > 0 && q.wid === Q.list[0].wid);
  ok(again === 3 && Q.list[again].retry, 'a wrong card comes again three questions later, marked as a retry');
  while (A.S.quiz) { answer(A, true); A.nextQ() }
  ok(A.vstars(Q.list[0].wid) === 2 && four.filter(x => x !== Q.list[0].wid).every(x => A.vstars(x) === 3), 'the retry was right: still Silber; the others went to Gold');
}

// three forms through the quiz: typed, checked one by one, shown with what was right
{
  const A = app(at(12, 5)), id = vids[12], w = A.S.byId.get(id); A.S.prog.verbs = { [id]: { s: 2, t: 0 } };
  A.startRound([id], 'verbs', 1); const Q = A.S.quiz; Q.list[0] = Object.assign(A.makeQ(w, 'forms'), { drill: true, lvl: 3 });
  A.S.view = 'quiz'; A.render(); let h = A.els.app.innerHTML;
  ok((h.match(/data-in="ftyping"/g) || []).length === 3 && /Infinitive/.test(h) && /Simple past/.test(h) && /Past participle/.test(h) && /\(aus\)wählen/.test(h) && /Verb-Jagd · <span aria-label="Silber">★★☆/.test(h), 'three fields, the German, the card with its stars');
  A.IN.ftyping({ dataset: { k: '0' }, value: 'to choose' }); A.IN.ftyping({ dataset: { k: '1' }, value: 'chose' }); A.IN.ftyping({ dataset: { k: '2' }, value: 'choosen' });
  ok(Q.typed.join('|') === 'to choose|chose|choosen', 'what is typed is kept');
  const xp = A.S.prog.xp; A.ACT['type-check']();
  ok(Q.answered && !Q.lastOk && Q.formsOk.join() === 'true,true,false' && A.S.prog.xp === xp && A.vstars(id) === 2, 'two of three: wrong, no XP, no gold, the card stays Silber');
  h = A.els.app.innerHTML;
  ok(/2 von 3 Formen richtig/.test(h) && /to choose – chose – chosen/.test(h) && !/Verb-Karte ★/.test(h) && (h.match(/class="ok/g) || []).length === 2 && (h.match(/class="no/g) || []).length === 1, 'the sheet shows which form was wrong and the right ones');
  ok(Q.list.length === 1, 'a round of one: no second try squeezed in');
  A.finish(true);
  A.S.prog.verbs = { [id]: { s: 2, t: 0 } }; A.startRound([id], 'verbs', 1); A.S.quiz.list[0] = Object.assign(A.makeQ(w, 'forms'), { drill: true, lvl: 3 });
  A.S.quiz.typed = ['choose', 'chose', 'chosen']; const x0 = A.S.prog.xp, t0 = A.S.prog.typedRight; A.ACT['type-check']();
  ok(A.S.quiz.lastOk && A.S.prog.xp - x0 === 6 && A.S.prog.typedRight === t0 + 1 && A.vstars(id) === 3 && /Gold!/.test((A.S.view = 'quiz', A.render(), A.els.app.innerHTML)), 'all three right: 6 XP, counts as written, Gold');
  A.finish(true);
  A.startRound([id], 'verbs', 1); A.S.quiz.list[0] = Object.assign(A.makeQ(w, 'forms'), { drill: true, lvl: 3 }); A.S.quiz.typed = ['', '', '']; A.ACT['type-check']();
  ok(!A.S.quiz.answered && /drei Formen/.test(A.S.quiz.typeErr), 'nothing typed: a hint, no answer'); A.ACT['type-skip']();
  ok(A.S.quiz.answered && !A.S.quiz.lastOk && A.S.quiz.formsOk.join() === 'false,false,false', '"Weiß ich nicht" counts as wrong'); A.finish(true);
}

// a written answer of the drill opens the gate of the Karteikasten too
{
  const id = vids[12], A = app(at(12, 5), { w: { [id]: { l: 3, r: 3, x: 0, s: at(12, 1), d: at(12, 4) } }, verbs: { [id]: { s: 2, t: 0 } } }), w = A.S.byId.get(id);
  A.startRound([id], 'verbs', 1); A.S.quiz.list[0] = Object.assign(A.makeQ(w, 'pair'), { drill: true, lvl: 2 }); answer(A, true);
  ok(A.fach(id) === 3 && !A.S.quiz.held, 'chosen right: stays in Fach 3, no word about the gate in the Verb-Jagd'); A.finish(true);
  A.startRound([id], 'verbs', 1); A.S.quiz.list[0] = Object.assign(A.makeQ(w, 'forms'), { drill: true, lvl: 3 }); answer(A, true);
  ok(A.fach(id) === 4 && A.S.prog.w[id].t === 1, 'all three written: Fach 4, counted as written'); A.finish(true);
}

// mixed rounds: a few verb cards among the other words, never more, writing stays at four of ten
{
  const A = app(at(12, 5)), all = A.S.words.map(w => w.id), D = new Set(vids);
  let bad = 0, verbsIn = [], writes = 0;
  for (let r = 0; r < 40; r++) {
    A.startRound(all, 'mix', 10, { extras: false }); const L = A.S.quiz.list;
    const v = L.filter(q => D.has(q.wid)); verbsIn.push(v.length);
    if (v.some(q => !q.drill) || L.length !== 10 || L.filter(q => q.drill).some(q => !D.has(q.wid))) bad++;
    writes = Math.max(writes, L.filter(q => A.writing(q.type)).length);
    A.finish(true); A.clock.t += 15 * 60000;
  }
  ok(!bad && verbsIn.every(k => k === 3), 'every round: ten questions, exactly three verb cards, no verb from the Karteikasten: ' + verbsIn.join(''));
  ok(writes <= 4, 'at most four written answers in a round: ' + writes);
  A.S.prog.len = 10; ok(/ \+ 3 Verb-Karten$/.test(A.smartPlan().label), 'Weiter lernen says so: ' + A.smartPlan().label);
  A.startRound(all, 'mix', 20, { extras: false }); ok(A.S.quiz.list.filter(q => q.drill).length === 6, 'a round of twenty: six cards'); A.finish(true);
  // switched off: the verbs are words of the Karteikasten again
  A.S.prog.verbDrill = false; A.startRound(all, 'mix', 10, { extras: false });
  ok(!A.S.quiz.list.some(q => q.drill) && !/Verb-Karte/.test(A.smartPlan().label), 'switched off: no cards'); A.finish(true);
  A.S.view = 'home'; A.render(); ok(!/verb-home/.test(A.els.app.innerHTML), 'and no card on the start page'); A.S.prog.verbDrill = true;
  A.S.view = 'settings'; A.render(); ok(/Verb-Jagd in jeder Runde/.test(A.els.app.innerHTML), 'the switch is in the settings');
}

// the pile: book order, eight at a time, the ones asked longest ago first; gold cards come back a day later
{
  const A = app(at(12, 5)); setCards(A, i => 0);
  const pick = A.drillPick(8).map(w => vids.indexOf(w.id)).sort((a, b) => a - b);
  ok(pick.join() === '0,1,2,3,4,5,6,7', 'the first eight of the book: ' + pick.join());
  setCards(A, i => i < 5 ? 3 : 0); vids.slice(0, 5).forEach(id => { A.S.prog.verbs[id].t = A.clock.t - DAY });
  const p2 = A.drillPick(10, { gold: 2 }).map(w => vids.indexOf(w.id));
  ok(p2.filter(i => i < 5).length === 2 && p2.filter(i => i >= 5 && i < 13).length === 8, 'a hunt round: two gold checks and the pile of eight: ' + p2.join());
  vids.slice(0, 5).forEach(id => { A.S.prog.verbs[id].t = A.clock.t - 3600000 });
  ok(!A.drillPick(10, { gold: 2, restOnly: true }).some(w => vids.indexOf(w.id) < 5), 'a gold card asked an hour ago does not come in a mixed round');
  // the eight are asked in turn: the one asked longest ago comes first
  setCards(A, i => 0); vids.slice(0, 8).forEach((id, i) => { A.S.prog.verbs[id].t = A.clock.t - (8 - i) * 3600000 });
  ok(A.drillPick(3).map(w => vids.indexOf(w.id)).sort().join() === '0,1,2', 'the three asked longest ago');
  // all gold: one check per mixed round, only after a rest
  setCards(A, i => 3); vids.forEach(id => { A.S.prog.verbs[id].t = A.clock.t - 2 * 3600000 });
  ok(A.drillWant(10) === 0, 'all gold and all asked today: no card in the mixed round');
  A.S.prog.verbs[vids[7]].t = A.clock.t - 2 * DAY; ok(A.drillWant(10) === 1 && A.drillPick(1, { restOnly: true, gold: 1 })[0].id === vids[7], 'one rested gold card: one check');
}

// small rounds keep their own words
{
  const A = app(at(12, 5)), th = units[0].words.slice(0, 4).map(w => w.id), D = new Set(vids);
  A.startRound(th, 'mix', 4, { extras: false }); ok(A.S.quiz.list.length === 4 && A.S.quiz.list.every(q => !q.drill && th.indexOf(q.wid) >= 0), 'four mistakes again: the four, no verb in their place'); A.finish(true);
  A.startRound(th.concat(vids.slice(3, 5)), 'mix', 6, { extras: false }); const L = A.S.quiz.list;
  ok(L.length === 6 && L.filter(q => q.drill).map(q => q.wid).sort().join() === vids.slice(3, 5).join() && L.filter(q => !q.drill).length === 4, 'verbs among the mistakes come back as their cards'); A.finish(true);
  A.startRound(units[0].words.slice(0, 7).map(w => w.id), 'mix', 10, { extras: false });
  ok(A.S.quiz.list.length === 10 && A.S.quiz.list.filter(q => q.drill).length === 3, 'seven words chosen: three cards fill the round'); A.finish(true);
  A.startRound(vids, 'mix', 10, { extras: false }); ok(A.S.quiz.list.length === 10 && A.S.quiz.list.every(q => q.drill), 'the verb lesson itself: ten cards'); A.finish(true);
}

// the Verb-Jagd round, the album, the result and the rewards
{
  const clock = { t: at(12, 5) }, A = load({ clock, storage: { 'wordbox.units.v1': JSON.stringify(units), 'wordbox.prog.v1': JSON.stringify(base) } });
  A.S.view = 'home'; A.render(); let h = A.els.app.innerHTML;
  ok(/verb-home/.test(h) && /0 von 41 Karten in Gold/.test(h) && /Belohnung bei 5/.test(h), 'the start page shows the hunt');
  A.ACT['verbs-go'](); h = A.els.app.innerHTML;
  ok(A.S.view === 'verbs' && (h.match(/class="vc s0"/g) || []).length === 41 && /Verb-Jagd starten/.test(h) && /Silbertruhe/.test(h), 'the album: 41 cards, a start button, the next reward');
  A.ACT['verb-card']({ dataset: { id: vids[31] } }); h = A.els.app.innerHTML;
  ok(/fahren; gehen/.test(h) && />to go</.test(h) && />went</.test(h) && />gone</.test(h) && /Für den ersten Stern/.test(h), 'a card shows its three forms and the German');
  A.ACT['sheet-close']();
  A.ACT['verbs-hunt'](); const L = A.S.quiz.list;
  ok(L.length === 10 && L.every(q => q.drill && vids.indexOf(q.wid) >= 0) && A.S.quiz.mode === 'verbs', 'the hunt: ten verb cards');
  while (A.S.quiz) { answer(A, true); A.nextQ() }
  const R = A.S.result; ok(R.steps.indexOf('cards') > 0 && R.cards.length === 10 && R.cards.every(c => c.from === 0 && c.to === 1), 'result: ten cards rose to Bronze');
  ok(!A.S.prog.modesUsed.verbs, 'the hunt is no mode for the Allrounder badge');
  R.step = R.steps.indexOf('cards'); A.render(); h = A.els.app.innerHTML;
  ok(/10 Karten aufgewertet/.test(h) && (h.match(/class="vc s1"/g) || []).length === 10 && /0 von 41 Verb-Karten in Gold/.test(h), 'the step shows the risen cards');
  // five gold cards: a silver chest from the hunt, paid once
  A.S.result = null; setCards(A, i => i < 4 ? 3 : i < 6 ? 2 : 0); vids.forEach(id => { A.S.prog.verbs[id].t = 0 });
  const inv0 = A.S.prog.inv.length; A.startRound([vids[4]], 'verbs', 1); A.S.quiz.list[0] = Object.assign(A.makeQ(A.S.byId.get(vids[4]), 'forms'), { drill: true, lvl: 3 }); answer(A, true); A.nextQ();
  const R2 = A.S.result; ok(A.goldCount() === 5 && R2.verbMiles.length === 1 && R2.verbMiles[0].at === 5 && A.S.prog.inv.length === inv0 + 1 && A.S.prog.inv[A.S.prog.inv.length - 1].tier === 'RARE' && A.S.prog.inv[A.S.prog.inv.length - 1].source === 'VERBS', 'five gold cards: a silver chest');
  R2.step = R2.steps.indexOf('cards'); A.render(); ok(/Neue Goldkarte!/.test(A.els.app.innerHTML) && /5 Goldkarten!/.test(A.els.app.innerHTML) && /Silbertruhe/.test(A.els.app.innerHTML), 'and the result says so');
  A.S.result = null; A.S.prog.verbs[vids[4]].s = 2; A.startRound([vids[4]], 'verbs', 1); A.S.quiz.list[0] = Object.assign(A.makeQ(A.S.byId.get(vids[4]), 'forms'), { drill: true, lvl: 3 }); answer(A, true); A.nextQ();
  ok(!A.S.result || !A.S.result.verbMiles.length, 'gold again after losing it: no second chest'); A.S.result = null;
  // every card: the skin Frostflügel, or a legendary chest for who has it
  setCards(A, i => i < 40 ? 3 : 2); A.S.prog.verbMiles = ['5', '10', '20', '30'];
  A.startRound([vids[40]], 'verbs', 1); A.S.quiz.list[0] = Object.assign(A.makeQ(A.S.byId.get(vids[40]), 'forms'), { drill: true, lvl: 3 }); answer(A, true); A.nextQ();
  const R3 = A.S.result; ok(A.goldCount() === 41 && R3.verbMiles.length === 1 && R3.verbMiles[0].all && R3.verbMiles[0].skin === 'fn-eisdrache' && A.S.prog.outfits['fn-eisdrache'], 'all 41: the skin Frostflügel');
  ok(A.S.prog.badges.verbs && R3.fresh.some(b => b.id === 'verbs'), 'and the badge Verb-Meister');
  R3.step = R3.steps.indexOf('cards'); A.render(); ok(/Alle 41 Karten in Gold!/.test(A.els.app.innerHTML) && /Frostflügel gehört jetzt dir/.test(A.els.app.innerHTML), 'the result names the skin');
  const B = app(at(12, 5), { outfits: { 'fn-eisdrache': '2026-12-02' }, verbMiles: ['5', '10', '20', '30'] }); setCards(B, i => i < 40 ? 3 : 2);
  B.startRound([vids[40]], 'verbs', 1); B.S.quiz.list[0] = Object.assign(B.makeQ(B.S.byId.get(vids[40]), 'forms'), { drill: true, lvl: 3 }); answer(B, true); B.nextQ();
  const got = B.S.prog.inv.filter(c => c.source === 'VERBS').map(c => c.tier).sort().join();
  ok(got === 'LEGEND,MEGA' && B.S.result.verbMiles[0].extra === 'LEGEND', 'who has the skin gets a legendary chest besides the diamond one: ' + got);
  // all gold: the start page and the album say so
  A.S.result = null; A.S.view = 'verbs'; A.render(); ok(/Alle Belohnungen eingesammelt/.test(A.els.app.innerHTML) && (A.els.app.innerHTML.match(/class="vc s3"/g) || []).length === 41, 'the album, all gold');
}

// told once after the update, before the line about upgrades
{
  const A = app(at(12, 5), { newsVerb: '', newsUp: '' }); A.timers.slice().forEach(f => f());
  ok(/Verb-Jagd/.test(A.els.toast.innerHTML) && A.S.prog.newsVerb === 'verbs1' && A.S.prog.newsUp === '', 'first the Verb-Jagd');
  const B = load({ clock: { t: at(12, 5, 18) }, storage: A.mem }); B.timers.slice().forEach(f => f());
  ok(!/Verb-Jagd/.test(B.els.toast.innerHTML) && /Werte deine Skins/.test(B.els.toast.innerHTML), 'then, at the next start, the upgrades');
}

// a save from before: lessons without past participles, damaged cards
{
  const old = JSON.parse(JSON.stringify(units)); old.find(u => u.id === 'irregular-verbs').words.forEach(w => { delete w.pp });
  const A = load({ clock: { t: at(12, 5) }, storage: { 'wordbox.units.v1': JSON.stringify(old), 'wordbox.prog.v1': JSON.stringify(Object.assign({}, base, { newsVerb: '' })) } });
  A.S.view = 'home'; A.render(); A.timers.slice().forEach(f => f());
  ok(!A.drillOn() && !/verb-home/.test(A.els.app.innerHTML) && !/Verb-Jagd/.test(A.els.toast.innerHTML) && A.S.prog.newsVerb === '', 'until the new list arrives: no hunt, no note');
  A.startRound(A.S.words.map(w => w.id), 'mix', 10, { extras: false }); ok(A.S.quiz.list.length === 10 && !A.S.quiz.list.some(q => q.drill), 'rounds as before'); A.finish(true);
  A.ACT['verbs-go'](); ok(A.S.view !== 'verbs', 'the album cannot be opened');
  const C = app(at(12, 5), { verbs: { [vids[0]]: { s: 9, t: 0 }, [vids[1]]: 'x', [vids[2]]: { s: 2.4, t: 5 }, [vids[3]]: { s: 2 } }, verbMiles: 'kaputt' });
  ok(C.vstars(vids[0]) === 0 && C.vstars(vids[1]) === 0 && C.vstars(vids[2]) === 2 && C.vstars(vids[3]) === 0 && Array.isArray(C.S.prog.verbMiles), 'odd cards in a save start again, a fraction is rounded');
  const E = app(at(12, 5), { verbs: 'kaputt' }); E.S.view = 'verbs'; let err = ''; try { E.render() } catch (e) { err = e.message } ok(!err && E.goldCount() === 0, 'a damaged field: the album still opens ' + err);
}

// Android back: from the album to the start page
{
  const A = app(at(12, 5), {}, { ua: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36' });
  A.ACT['verbs-go'](); A.ACT['verb-card']({ dataset: { id: vids[0] } }); A.back(); ok(A.S.sheet === null && A.S.view === 'verbs', 'back closes the card'); A.back(); ok(A.S.view === 'home', 'back again: start page');
}

// a week of play: two mixed rounds and one hunt a day, 85 % right when choosing, 70 % when writing all three
{
  const sim = (huntsPerDay, mixPerDay) => {
    let seed = 2026; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff };
    const clock = { t: at(12, 6, 15) }, A = load({ clock, storage: { 'wordbox.units.v1': JSON.stringify(units), 'wordbox.prog.v1': JSON.stringify(base) } });
    const all = A.S.words.map(w => w.id), day = []; let verbQ = 0, otherQ = 0;
    for (let d = 0; d < 7; d++) {
      clock.t = at(12, 6 + d, 15);
      const rounds = [].concat(Array(mixPerDay).fill('mix'), Array(huntsPerDay).fill('verbs'));
      for (const m of rounds) {
        clock.t += 20 * 60000; A.startRound(m === 'mix' ? all : [], m, 10, { extras: false });
        while (A.S.quiz) { const q = A.S.quiz.list[A.S.quiz.i]; if (q.drill) verbQ++; else otherQ++; answer(A, rnd() < (q.type === 'forms' ? .7 : .85)); A.nextQ() }
      }
      day.push(A.goldCount());
    }
    return { day, verbQ, otherQ, inv: A.S.prog.inv.filter(c => c.source === 'VERBS').length };
  };
  const a = sim(1, 2), b = sim(0, 2), c = sim(2, 2);
  ok(a.day[6] >= 14 && c.day[6] > a.day[6] && b.day[6] < a.day[6], 'more hunts, more gold: ' + [b, a, c].map(r => r.day[6]).join(' < '));
  console.log('T verbs week: gold cards per day with 2 mixed rounds and 0 / 1 / 2 hunts a day:', b.day.join(' '), '|', a.day.join(' '), '|', c.day.join(' '), '| verb questions in mixed rounds only:', b.verbQ, 'of', b.verbQ + b.otherQ, '| chests from the hunt with 1 a day:', a.inv);
}

console.log(fails ? fails + ' FAILED' : 'ALL OK'); process.exitCode = fails ? 1 : 0;
