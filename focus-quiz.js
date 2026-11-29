// 文法語意闖關：題庫在 lessons/focus/（例如 unit10.json）
// 每組三步：第一題 → 重點卡（一步一頁）→ 練習 5 題（practice，涵蓋重點卡的每個字義）。
// 練習有答錯的概念，最後進入「再練一次」：再看一次重點卡，再做第三題。
// 成績只存在這台裝置（localStorage），不影響闖關積分與排行榜。
(function(){
 const FILES = ['focus/unit01.json', 'focus/unit02.json', 'focus/unit03.json', 'focus/unit04.json', 'focus/unit08.json', 'focus/unit10.json'];
 const WAIT = 3; // 重點卡停留秒數
 const SEL_KEY = 'kitten-academy-focus-unit'; // 單元按鈕列上目前選的是不是闖關單元
 let packs = null, run = null, timer = null;
 const css = document.createElement('style');
 css.textContent = `.fq-steps{display:flex;gap:6px;margin:4px 0 14px;flex-wrap:wrap}.fq-steps span{font-size:13px;font-weight:900;padding:5px 11px;border-radius:20px;background:#f4efe9;color:#9d8472}.fq-steps span.on{background:#ffe3c9;color:#633d24}.fq-steps span.done{background:#e5f8ed;color:#358363}
.fq-verdict{margin-top:16px;padding:14px 16px;border-radius:16px;font-weight:900;font-size:18px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}.fq-verdict.good{background:#ecfff1;color:#2f7a52}.fq-verdict.bad{background:#fff0f0;color:#c52d40}
.fq-mine{border-radius:16px;padding:14px 16px;margin:0 0 16px;font-weight:800;line-height:1.7}.fq-mine.good{background:#ecfff1;border:2px solid #b0e8c0;color:#2f6553}.fq-mine.bad{background:#fff0f0;border:2px solid #ffc2c8;color:#8a2a36}.fq-mine small{display:block;font-size:13px;opacity:.8}
.fq-card h2{color:#63493f;margin:4px 0 12px}.fq-card li{margin:8px 0;line-height:1.7;font-size:17px}
.fq-ex{background:#f2faf7;border-radius:14px;padding:10px 14px;margin:12px 0}.fq-ex p{margin:6px 0;font-weight:800;color:#3c5f53;display:flex;gap:8px;align-items:flex-start}.fq-ex small{display:block;color:#7c968c;font-weight:700}
.fq-say{border:0;background:#fff;border-radius:50%;width:34px;height:34px;box-shadow:0 2px 0 #b5dfc7;flex:0 0 auto}
.fq-trap{background:#fff7e5;border:1px solid #f3daab;border-radius:14px;padding:10px 14px;font-weight:800;color:#8a5a2b;margin-top:12px}
.fq-cardtitle{font-weight:900;color:#633d24;font-size:clamp(22px,4vw,30px);background:#ffe3c9;border-left:8px solid #ffab75;border-radius:16px;padding:12px 18px;margin:4px 0 6px;line-height:1.35}.fq-cardtitle small{display:block;font-size:13px;color:#a0663c;font-weight:900;letter-spacing:1px}.fq-dots{display:flex;gap:6px;margin:8px 0 14px}.fq-dots i{width:22px;height:7px;border-radius:5px;background:#f0e0d2}.fq-dots i.on{background:#ffab75}.fq-dots i.done{background:#b6e9d4}
.fq-step{display:flex;gap:16px;align-items:center}.fq-icon{font-size:56px;line-height:1;background:#fff4e8;border-radius:22px;padding:12px;flex:0 0 auto}.fq-num{font-size:13px;font-weight:900;color:#c0703a}.fq-step h2{margin:2px 0 4px;color:#63493f;font-size:clamp(22px,4vw,28px)}.fq-text{margin:0;font-size:17px;color:#6b574b;font-weight:700;line-height:1.6}
.fq-forms{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;margin:14px 0}.fq-form{border:2px solid #e2c7aa;border-bottom:4px solid #d6a97b;border-radius:14px;background:#fff9e9;padding:8px 6px;display:flex;flex-direction:column;align-items:center;gap:2px;color:#6b4f38}.fq-form small{font-size:12px;font-weight:800;color:#a48b6d}.fq-form b{font-size:19px}.fq-form i{font-style:normal;font-size:14px}.fq-form.all{background:#f2faf7;border-color:#b5dfc7;border-bottom-color:#81bfa6}.fq-form.all b{font-size:15px}
.fq-sumrow{border-top:2px dashed #f2e1d2;padding-top:10px;margin-top:10px}.fq-sumlabel{font-weight:900;color:#63493f;font-size:17px;display:flex;gap:8px;align-items:center}.fq-sumlabel span{font-size:26px}.fq-sumrow .fq-forms{margin:8px 0 4px}.fq-phrase{margin:8px 0 2px;padding:6px 12px}.fq-phrase p{align-items:center}
@media(max-width:550px){.fq-forms{grid-template-columns:repeat(2,minmax(0,1fr))}.fq-form.all{grid-column:span 2}.fq-icon{font-size:40px;padding:9px}}`;
 document.head.appendChild(css);
 // 闖關頁面的中文字體：jf 粉圓（Huninn，Google Fonts，圓體，Kuo 覺得原本系統字體不好看）
 const font = document.createElement('link'); font.rel = 'stylesheet'; font.href = 'https://fonts.googleapis.com/css2?family=Huninn&display=swap';
 document.head.appendChild(font);
 const fontCss = document.createElement('style');
 fontCss.textContent = `#app.fq-font,#app.fq-font button,#app.fq-font h1,#app.fq-font h2,#app.fq-font h3{font-family:'Huninn',ui-rounded,'Noto Sans TC','PingFang TC',system-ui,sans-serif}
#app.fq-font h1,#app.fq-font h2,#app.fq-font h3,#app.fq-font strong,#app.fq-font b,#app.fq-font .fq-cardtitle,#app.fq-font .fq-num,#app.fq-font .fq-text,#app.fq-font .fq-sumlabel,#app.fq-font .fq-mine,#app.fq-font .fq-trap,#app.fq-font .fq-steps span,#app.fq-font .fq-verdict,#app.fq-font .grammar-option,#app.fq-font .btn,#app.fq-font .fq-ex p,#app.fq-font .answer,#app.fq-font .fq-form small,#app.fq-font .fq-cardtitle small,#app.fq-font .fq-ex small,#app.fq-font small,#app.fq-font .muted{font-weight:400}`;
 document.head.appendChild(fontCss);
 const fontOn = on => { const a = $('app'); if (a) a.classList.toggle('fq-font', on); };
 document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#tabs')) fontOn(false); }, true);

 const shuffleArr = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
 const storeKey = () => 'kitten-academy-focus:' + (db.active || '訪客');
 const loadBest = () => { try { return JSON.parse(localStorage.getItem(storeKey()) || '{}'); } catch (_) { return {}; } };
 const saveBest = (id, score, n) => {
   if (guest) return;
   try { const b = loadBest(); if (!b[id] || score > b[id].score) { b[id] = {score, n, at: Date.now()}; localStorage.setItem(storeKey(), JSON.stringify(b)); } } catch (_) {}
 };
 async function load() {
   if (packs) return packs;
   packs = (await Promise.all(FILES.map(async f => { try { return await (await fetch('lessons/' + f, {cache: 'no-cache'})).json(); } catch (_) { return null; } }))).filter(Boolean);
   return packs;
 }
 const filled = q => q.q.replace('____', q.choices[q.answer]);
 const stop = () => { if (timer) { clearInterval(timer); timer = null; } };

 function card(p) {
   const b = loadBest()[p.id];
   return `<div class="homecard"><h2>🎯 ${esc(p.title)}</h2><p>${esc(p.subtitle || '')}</p>
     <p class="smallnote">每組三步：先作答 → 看重點卡 → 練習 5 題。練習有答錯的概念，最後會再練一次。${b ? `<br>最佳成績：${b.score} / ${b.n}` : ''}</p>
     <div class="actions" style="margin-top:8px"><button class="btn ${b ? 'secondary' : 'primary'}" data-focus="${esc(p.id)}">${b ? '🔁 再闖一次' : '開始闖關 →'}</button></div>
     <p class="smallnote">闖關成績只記在這台裝置上，不影響闖關積分。</p></div>`;
 }
 function start(pack) {
   run = {pack, at: 0, step: 'q1', right1: 0, right2: 0, missed: [], retry: false, list: pack.sets, pick: null};
   show();
 }
 const prac = s => s.practice || [s.q2];
 function steps() {
   const names = run.retry ? ['重點卡', '再練一題'] : ['第一題', '重點卡', `練習 ${prac(run.list[run.at]).length} 題`];
   const cur = run.retry ? {card: 0, q3: 1}[run.step] : {q1: 0, card: 1, q2: 2}[run.step];
   return `<div class="fq-steps">${names.map((n, i) => `<span class="${i < cur ? 'done' : i === cur ? 'on' : ''}">${i < cur ? '✓ ' : ''}${esc(n)}</span>`).join('')}</div>`;
 }
 function top() {
   const s = run.list[run.at], n = run.list.length;
   if (run.browse) return `<div class="statline"><strong>📖 重點卡翻閱</strong><span>${esc(run.pack.title)}</span></div>`;
   return `<div class="statline"><strong>🎯 ${esc(run.pack.title)}${run.retry ? '（再練一次）' : ''}</strong><span>第 ${run.at + 1} / ${n} 組 · ${esc(s.title)}</span></div>
     <div class="progress"><div style="width:${run.at / n * 100}%"></div></div>${steps()}`;
 }
 function show() {
   fontOn(true);
   stop(); stage = 'focus'; header();
   ({q1: () => question('q1'), card: showCard, q2: () => question('q2'), q3: () => question('q3')})[run.step]();
   window.scrollTo({top: 0});
 }
 function question(key) {
   const s = run.list[run.at], list = prac(s), q = key === 'q2' ? list[run.pi || 0] : s[key], order = shuffleArr(q.choices.map((_, i) => i));
   const label = key === 'q1' ? '選出最正確的答案' : key === 'q2' ? `練習 ${(run.pi || 0) + 1} / ${list.length}：剛剛的重點用得上嗎？` : '再練一題';
   $('app').innerHTML = `${top()}<div class="prompt grammar-prompt"><small>${label}</small><h2>${esc(q.q)}</h2></div>
     <div class="grammar-options">${order.map(i => `<button class="grammar-option" data-choice="${i}">${esc(q.choices[i])}</button>`).join('')}</div>
     <div id="fq-after"></div>
     <div class="actions"><button class="btn secondary" id="fq-exit">🏠 結束闖關</button></div>`;
   const buttons = [...document.querySelectorAll('[data-choice]')];
   buttons.forEach(b => b.onclick = () => {
     const pick = +b.dataset.choice, good = pick === q.answer;
     buttons.forEach(x => { x.disabled = true; x.classList.toggle('correct', +x.dataset.choice === q.answer); x.classList.toggle('incorrect', x === b && !good); });
     if (good) party();
     if (key === 'q1') {
       // 第一題只告訴對錯，解說放在下一頁的重點卡，答對的學生也要翻過去看
       run.pick = pick; if (good) run.right1++;
       $('fq-after').innerHTML = `<div class="fq-verdict ${good ? 'good' : 'bad'}"><span>${good ? '🐱🎉 答對了！' : '🐾 答錯了'}</span><button class="btn mint" id="fq-next">📖 看重點卡 →</button></div>`;
       $('fq-next').onclick = () => { run.step = 'card'; run.cardAt = 0; show(); };
       return;
     }
     if (key === 'q2') { if (good) run.right2++; else if (!run.missed.includes(s)) run.missed.push(s); }
     if (key === 'q3' && !good) run.missed.push(s);
     const more = key === 'q2' && (run.pi || 0) + 1 < list.length, last = !more && run.at + 1 >= run.list.length;
     $('fq-after').innerHTML = `<div class="feedback ${good ? 'good' : ''}"><h3>${good ? '🐱🎉 答對了！' : '🐾 正確答案是「' + esc(q.choices[q.answer]) + '」'}</h3>
       <div class="answer">${esc(filled(q))}</div><p class="muted">${esc(q.explain || '')}</p>
       <div class="actions">${speakBtn(filled(q))}<button class="btn mint" id="fq-next">${more ? '下一題 →' : last ? '看成績 →' : '下一組 →'}</button></div></div>`;
     bindSpeak($('fq-after'));
     $('fq-next').onclick = () => { if (more) { run.pi++; show(); } else if (last) finish(); else { run.at++; run.step = run.retry ? 'card' : 'q1'; run.cardAt = 0; show(); } };
   });
   $('fq-exit').onclick = () => { if (confirm('確定結束這次闖關嗎？')) { stop(); run = null; home(); } };
 }
 const FORM_LABELS = ['原形', '過去式', '過去分詞', 'V-ing'];
 const formsHtml = f => f && f.length ? `<div class="fq-forms">${f.map((w, i) => `<button class="fq-form" type="button" data-say="${esc(w)}"><small>${esc(FORM_LABELS[i] || '')}</small><b>${esc(w)}</b><i>🔊</i></button>`).join('')}<button class="fq-form all" type="button" data-say="${esc(f.join(', '))}" data-slow="1"><small>慢速連續念</small><b>🐢 全部</b><i>🔊</i></button></div>` : '';
 const exampleHtml = e => e ? `<div class="fq-ex"><p><button class="fq-say" type="button" data-say="${esc(e.en)}" title="聽發音">🔊</button><button class="fq-say" type="button" data-say="${esc(e.en)}" data-slow="1" title="慢速">🐢</button><span>${esc(e.en)}<small>${esc(e.zh || '')}</small></span></p></div>` : '';
 function countdown(sec, label, onGo) {
   const go = $('fq-go'); let left = sec;
   go.disabled = true; go.textContent = `請先讀完（${left}）`;
   timer = setInterval(() => {
     left--;
     if ($('fq-go') !== go) { stop(); return; }
     if (left > 0) { go.textContent = `請先讀完（${left}）`; return; }
     stop(); go.disabled = false; go.textContent = label;
   }, 1000);
   go.onclick = onGo;
 }
 function showCard() {
   const s = run.list[run.at], c = s.card, q = s.q1;
   let mine = '';
   if (run.browse) mine = '';
   else if (run.retry) mine = `<div class="fq-mine bad">🐾 這個重點上次沒過關，再看一次，等一下換一題練習。</div>`;
   else if (run.pick === q.answer) mine = `<div class="fq-mine good"><small>你剛剛答對了：${esc(filled(q))}</small>✅ 為什麼對：${esc(q.notes[q.answer])}</div>`;
   else mine = `<div class="fq-mine bad"><small>你剛剛選了「${esc(q.choices[run.pick])}」，正確是「${esc(q.choices[q.answer])}」：${esc(filled(q))}</small>❌ 你選的錯在哪：${esc(q.notes[run.pick])}<br>✅ 正確的理由：${esc(q.notes[q.answer])}</div>`;
   const toQuestion = () => { run.step = run.retry ? 'q3' : 'q2'; run.pi = 0; show(); };
   const exit = () => { if (run.browse || confirm('確定結束這次闖關嗎？')) { stop(); run = null; home(); } };
   if (!c.steps) {
     // 舊格式：一頁列完所有重點
     $('app').innerHTML = `${top()}${mine}<div class="fq-card"><h2>📖 ${esc(c.title)}</h2>
       <ul>${c.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul>
       ${(c.examples || []).map(exampleHtml).join('')}
       ${c.trap ? `<div class="fq-trap">⚠️ 小陷阱：${esc(c.trap)}</div>` : ''}</div>
       <div class="actions"><button class="btn primary" id="fq-go" disabled></button><button class="btn secondary" id="fq-exit">🏠 結束闖關</button></div>`;
     bindSpeak($('app')); countdown(WAIT, '看懂了，下一題 →', toQuestion); $('fq-exit').onclick = exit;
     return;
   }
   // 新格式：一個解釋配一個例句，一步一頁，最後統整
   const n = c.steps.length + (c.summary ? 1 : 0), at = run.cardAt || 0, last = at === n - 1;
   const dots = `<div class="fq-dots">${Array.from({length: n}, (_, i) => `<i class="${i === at ? 'on' : i < at ? 'done' : ''}"></i>`).join('')}</div>`;
   let body;
   if (at < c.steps.length) {
     const st = c.steps[at];
     body = `<div class="fq-step"><div class="fq-icon">${esc(st.icon || '📖')}</div><div><div class="fq-num">重點 ${at + 1} / ${c.steps.length}</div><h2>${esc(st.title)}</h2><p class="fq-text">${esc(st.text || '')}</p></div></div>
       ${formsHtml(st.forms)}${exampleHtml(st.example)}`;
   } else {
     const sm = c.summary;
     body = `<div class="fq-step"><div class="fq-icon">🧩</div><div><div class="fq-num">統整</div><h2>${esc(sm.title || '一次比較')}</h2></div></div>
       ${sm.rows.map(r => `<div class="fq-sumrow"><div class="fq-sumlabel"><span>${esc(r.icon || '')}</span>${esc(r.label)}</div>${formsHtml(r.forms)}${r.say ? `<div class="fq-ex fq-phrase"><p><button class="fq-say" type="button" data-say="${esc(r.say)}" title="聽發音">🔊</button><button class="fq-say" type="button" data-say="${esc(r.say)}" data-slow="1" title="慢速">🐢</button><span>${esc(r.say)}</span></p></div>` : ''}</div>`).join('')}
       ${c.trap ? `<div class="fq-trap">⚠️ 小陷阱：${esc(c.trap)}</div>` : ''}`;
   }
   $('app').innerHTML = `${top()}${at === 0 ? mine : ''}<div class="fq-card"><div class="fq-cardtitle"><small>本組主題</small>📖 ${esc(c.title)}</div>${dots}${body}</div>
     <div class="actions">${at > 0 ? '<button class="btn secondary" id="fq-back">← 上一步</button>' : ''}<button class="btn primary" id="fq-go" disabled></button><button class="btn secondary" id="fq-exit">${run.browse ? '🏠 回首頁' : '🏠 結束闖關'}</button></div>`;
   bindSpeak($('app'));
   if ($('fq-back')) $('fq-back').onclick = () => { stop(); run.cardAt = at - 1; showCard(); };
   const nextStep = () => { stop(); run.cardAt = at + 1; showCard(); window.scrollTo({top: 0}); };
   if (run.browse) { const go = $('fq-go'); go.disabled = false; go.textContent = last ? '✅ 看完了，回首頁' : '下一步 →'; go.onclick = last ? () => { run = null; home(); } : nextStep; }
   else countdown(last ? WAIT : 2, last ? '看懂了，下一題 →' : '下一步 →', last ? toQuestion : nextStep);
   $('fq-exit').onclick = exit;
 }
 function finish() {
   stop(); stage = 'focus-end'; header(); fontOn(true);
   const {pack, missed, retry} = run, n = pack.sets.length, np = pack.sets.reduce((t, x) => t + prac(x).length, 0);
   let body;
   if (!retry) {
     const score = run.right1 + run.right2;
     saveBest(pack.id, score, n + np);
     if (score >= (n + np) * 0.8) party();
     body = `<div class="scoreboard"><div class="scorebox"><b>${run.right1} / ${n}</b><small>第一題答對</small></div><div class="scorebox"><b>${run.right2} / ${np}</b><small>看完重點後練習答對</small></div><div class="scorebox"><b>${missed.length}</b><small>需要再練的概念</small></div></div>
       ${missed.length ? `<div class="quiz-info" style="text-align:left"><strong>還不熟的重點</strong>${missed.map(s => `<p>• ${esc(s.card.title)}</p>`).join('')}</div>` : '<p class="quiz-info">看完重點後全部答對，太厲害了！</p>'}`;
   } else {
     body = missed.length
       ? `<div class="quiz-info" style="text-align:left"><strong>這幾個重點還要再加油</strong>${missed.map(s => `<p>• ${esc(s.card.title)}</p>`).join('')}<p class="muted">建議回課本把例句再讀一次，過幾天再闖一次。</p></div>`
       : '<p class="quiz-info">再練一次全部答對，這些重點都學會了！</p>';
     if (!missed.length) party();
   }
   $('app').innerHTML = `<div class="quiz-finish"><div class="completion-cat">${missed.length ? '🐱📚' : '😻🎊'}</div><h1>${esc(pack.title)}${retry ? '：再練一次完成！' : ' 完成！'}</h1>${body}
     <div class="actions">${missed.length ? '<button class="btn primary" id="fq-retry">🔁 再練一次</button>' : ''}<button class="btn ${missed.length ? 'secondary' : 'primary'}" id="fq-again">🎯 從頭再闖一次</button><button class="btn secondary" id="fq-home">🏠 回首頁</button></div></div>`;
   if ($('fq-retry')) $('fq-retry').onclick = () => { run = {pack, at: 0, step: 'card', cardAt: 0, retry: true, list: missed, missed: [], pick: null}; show(); };
   $('fq-again').onclick = () => start(pack);
   $('fq-home').onclick = () => { run = null; home(); };
 }
 // 首頁搜尋：也找重點卡（單字、三態、例句、說明），點了直接翻閱，不用作答
 const cardText = st => [st.title, st.card.title, st.card.trap, ...(st.card.points || []), ...(st.card.steps || []).flatMap(x => [x.title, x.text, ...(x.forms || []), x.example && x.example.en, x.example && x.example.zh]), ...((st.card.summary || {}).rows || []).flatMap(r => [r.label, r.say, ...(r.forms || [])])].filter(Boolean).join(' ').toLowerCase();
 function bindSearch(list) {
   const input = $('searchword');
   if (!input || $('focus-hits')) return;
   const hits = document.createElement('div'); hits.id = 'focus-hits';
   $('search-wrap').appendChild(hits);
   input.addEventListener('input', () => {
     const q = input.value.trim().toLowerCase();
     const found = q ? list.flatMap(p => p.sets.filter(st => cardText(st).includes(q)).map(st => ({p, st}))) : [];
     hits.innerHTML = found.length ? `<div class="sectionlabel">📖 重點卡（${found.length}）</div>${found.map(({p, st}) => `<div class="lesson-card"><div><strong>${esc(st.card.steps && st.card.steps[0] ? st.card.steps[0].icon + ' ' : '')}${esc(st.card.title)}</strong><small>${esc(p.title)}</small></div><button class="btn mint" data-browse="${esc(p.id)}" data-set="${esc(st.id)}">📖 看重點卡</button></div>`).join('')}` : '';
     hits.querySelectorAll('[data-browse]').forEach(b => b.onclick = () => {
       const pack = list.find(p => p.id === b.dataset.browse), st = pack.sets.find(x => x.id === b.dataset.set);
       run = {pack, list: [st], at: 0, step: 'card', cardAt: 0, browse: true}; show();
     });
   });
 }
 const previous = window.onHomeRendered;
 window.onHomeRendered = function() {
   if (previous) previous();
   stop(); run = null; fontOn(false);
   load().then(list => {
     const search = $('search-wrap');
     if (!search || stage !== 'home' || $('focus-box') || !list.length) return;
     // 單元按鈕列：點闖關單元直接進入闖關；依單元編號插入闖關格式的單元（Unit 01–03 排在 Unit 05 前、Unit 10 排在 Unit 09 後），選了就把下方主題列表換成闖關卡片
     const row = document.querySelector('#app .searchbox .unit-buttons');
     let sel = null; try { sel = localStorage.getItem(SEL_KEY); } catch (_) {}
     const chosen = list.find(p => p.id === sel);
     if (row) {
       row.querySelectorAll('[data-unit]').forEach(b => b.addEventListener('click', () => { try { localStorage.removeItem(SEL_KEY); } catch (_) {} }, true));
       list.forEach(p => {
         const b = document.createElement('button');
         b.className = 'btn ' + (p === chosen ? 'primary' : 'secondary'); b.dataset.focusUnit = p.id; b.textContent = p.unitTitle || p.title;
         b.onclick = () => { try { localStorage.setItem(SEL_KEY, p.id); } catch (_) {} const chip = $('unit-chip'); if (chip) chip.textContent = `📗 ${p.unitTitle || p.title}${p.pages ? ' · ' + p.pages : ''}`; start(p); };
         const num = el => { const m = /Unit\s*(\d+)/i.exec(el.textContent || ''); return m ? +m[1] : 0; };
         const mine = num(b), after = [...row.children].find(x => num(x) > mine);
         row.querySelectorAll('button[disabled]').forEach(x => { if (num(x) === mine) x.remove(); }); // 拼句還沒上架（準備中）的單元，由闖關格式取代
         if (after) row.insertBefore(b, after); else row.appendChild(b);
       });
       if (chosen) row.querySelectorAll('[data-unit]').forEach(b => { b.classList.remove('primary'); b.classList.add('secondary'); });
     }
     const box = document.createElement('div'); box.id = 'focus-box';
     if (chosen) {
       box.innerHTML = card(chosen);
       // 闖關卡片放在單元列正下方（考前速測、總複習之前），點了單元就看得到
       const lessons = $('lesson-list'); if (lessons) lessons.remove();
       const picker = row && row.closest('.searchbox');
       if (picker) picker.parentNode.insertBefore(box, picker.nextSibling); else search.parentNode.insertBefore(box, search.nextSibling);
       const chip = $('unit-chip'); if (chip) chip.textContent = `📗 ${chosen.unitTitle || chosen.title}${chosen.pages ? ' · ' + chosen.pages : ''}`;
       const b = loadBest()[chosen.id], boxes = document.querySelectorAll('#app .scoreboard .scorebox');
       if (boxes[1]) boxes[1].innerHTML = `<b>${b ? b.score + ' / ' + b.n : '—'}</b><small>本單元最佳成績</small>`;
       box.querySelectorAll('[data-focus]').forEach(x => x.onclick = () => start(chosen));
     }
     bindSearch(list);
   });
 };
})();
