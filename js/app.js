// 首頁與生平共用本機圖片；相對路徑適用於 GitHub Pages 子目錄。
const COVER = './assets/queen-cover.jpg';
// ── CASEL 能力名稱與說明 ──
const names = ['自我覺察', '自我管理', '社會覺察', '人際技巧', '負責任的決策'];
const explanations = [
    '回顧三場危機，你是否發現自己在作出決定時，經常優先考慮某些特定價值？你重視安全、關懷、效率、制度，還是公眾信任？認識自己的決策傾向，是理解自身價值觀的重要起點。',
    '當資訊不足、時間有限，或自己的選擇受到質疑時，你是否能維持審慎的判斷？自我管理並非忽略情緒，而是理解情緒並避免讓一時的壓力完全主導決策。',
    '在這些歷史事件中，不同群體面對的困難並不相同。你是否曾嘗試從居民、家屬、工作人員、納稅人及其他民眾的角度理解問題？同理心需要尊重差異，而不是假設每個人都具有相同的感受。',
    '一項決定即使具有善意，也需要透過適當溝通才能被理解。你是否願意傾聽不同意見、解釋自己的考量，並在關係受到影響時尋找改善方式？',
    '每一項選擇都可能產生不同的利益與代價。你是否考慮了可靠資訊、制度界線、他人的需求，以及可能出現的長期影響？負責任的決策包含作出選擇，也包含願意檢視與調整選擇。'
];
const english = ['Self-Awareness', 'Self-Management', 'Social Awareness', 'Relationship Skills', 'Responsible Decision-Making'];
// ── 共用設定、DOM 與儲存工具 ──
const ids = Object.keys(DATA), letters = 'ABCD', storageKey = 'elizabeth-simulator-v6';
const app = document.getElementById('app');
const safe = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const btn = (label, act, kind = '') => `<button class="btn ${kind}" onclick="${act}">${safe(label)}</button>`;
const paragraphs = t => String(t).split('\n').filter(Boolean).map(x => `<p>${safe(x)}</p>`).join('');
const blank = () => ({ results: {}, drafts: {}, corgi: false });
const validRoute = (r, min, max) => Array.isArray(r) && r.length >= min && r.length <= max && r.every(x => Number.isInteger(x) && x >= 0 && x < 4);
// 只載入符合格式的進度，避免損壞的存檔造成遊戲中斷。

function load() {
    const data = blank();
    try {
        const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
        if (saved) {
            for (const id of ids) {
                if (validRoute(saved.results?.[id], 3, 3)) {
                    data.results[id] = saved.results[id];
                }
                if (validRoute(saved.drafts?.[id], 0, 2)) {
                    data.drafts[id] = saved.drafts[id];
                }
            }
            data.corgi = saved.corgi === true || data.results.windsor?.[2] === 0;
        }
    } catch (error) {
        // 存檔無法讀取時，使用空白進度。
    }
    return data;
}

let state = load();
let chapter = null;
let route = [];
let pending = null;
let screen = 'home';

function save() {
    try {
        localStorage.setItem(storageKey, JSON.stringify(state));
    } catch (error) {
        // 瀏覽器不允許本機儲存時，仍可在本次開啟期間遊玩。
    }
}

function scrollTopPage() {
    window.scrollTo(0, 0);
}

function count() {
    return ids.filter(id => state.results[id]).length;
}

// ── 模擬結局判定（依章節與三次選擇） ──
// route 的三個索引依序對應第一、二、三幕；A=0、B=1、C=2、D=3。
// 回傳值為該章 endings 陣列的索引（0–3）。

function endIndex(id, route) {
    const [first, second, third] = route;

    if (id === 'aberfan') {
        if (third === 3) {
            return first === 2 || second === 2 ? 3 : 2;
        }
        if (first === 0 || first === 2 || second === 1 || second === 2) {
            return 1;
        }
        return 0;
    }

    if (id === 'windsor') {
        if (first === 2 && second === 2 && (third === 2 || third === 3)) {
            return 3;
        }
        if (third === 0) return 0;
        if (third === 1) return 1;
        return 2;
    }

    // 疫情章節：第三幕決定主要方向，部分組合參考前兩幕。
    if (third === 1) return 1;
    if (third === 2) return 3;
    if (third === 3) return first === 2 || second === 2 ? 2 : 3;
    return second;
}

function code(id, index) {
    const prefix = { aberfan: 'A', windsor: 'W', covid: 'C' }[id];
    return `END ${prefix}-0${index + 1}`;
}

function status(id) {
    const completed = state.results[id]
        ? '<small class="done">✓ 已完成</small>'
        : '';
    const draft = state.drafts[id]
        ? `<small class="pending">繼續進度 ${state.drafts[id].length}/3</small>`
        : '';
    return completed + draft;
}

// ── 首頁與章節進入 ──

function home() {
    chapter = null;
    pending = null;
    screen = 'home';
    app.innerHTML = `
<section class="royal-cover" aria-label="伊麗莎白模擬器首頁">
  <div class="cover-left">
    <h1 class="cover-lead">如果讓你來，<br>你會比女王更好嗎？</h1>
    <p class="cover-desc">如果有一天，你成為英國女王，面對突如其來的災難與社會危機，你會如何選擇？透過三場真實歷史事件、九次關鍵決策，體驗伊麗莎白二世的處境。前一次選擇將改變下一幕的情境與幕僚對話，每章具有四種模擬結局，並與歷史紀錄比較。</p>
    <button class="cover-start" onclick="start('${ids.find(id => !state.results[id]) || 'aberfan'}')">▶ ${count() ? '繼續遊戲' : '開始遊戲'}</button>
    <div class="cover-choices" aria-label="選擇歷史事件">
      <button class="cover-choice" style="--tile:#d9d9d9;--outline:#777" onclick="start('aberfan')">礦災<small>1966 · 阿伯凡</small>${status('aberfan')}</button>
      <button class="cover-choice" style="--tile:#f3cccc;--outline:#a86e72" onclick="start('windsor')">火災<small>1992 · 溫莎城堡</small>${status('windsor')}</button>
      <button class="cover-choice" style="--tile:#dbecc6;--outline:#8ca46f" onclick="start('covid')">疫情<small>2020 · 全國演說</small>${status('covid')}</button>
    </div>
    <p class="cover-note">歷史已經發生，但這一次，決定權交給你。｜本遊戲包含歷史事實與明確標示的假設情境。｜已完成 ${count()}/3 章節</p>
  </div>
  <aside class="cover-right">
    <div class="cover-photo"><img src="${COVER}" alt="伊麗莎白二世身穿粉紅色套裝與帽子的照片">
        </div>
    <div class="cover-english">Elizabeth II<br>Simulator</div>
    <button class="cover-bio" onclick="bio()">認識女王！</button>
  </aside>
</section>`;
    scrollTopPage();
}

function start(id) {
    if (!ids.includes(id)) return;
    chapter = id;
    pending = null;
    route = (state.drafts[id] || []).slice();

    // 已完成的章節先顯示最近一次完整結局。
    if (state.results[id] && !state.drafts[id]) {
        showEnding(id, state.results[id]);
        return;
    }
    if (route.length) {
        play();
    } else {
        intro();
    }
}

function restart(id) {
    if (!ids.includes(id)) return;
    chapter = id;
    pending = null;
    route = [];
    delete state.drafts[id];
    save();
    intro();
}

// ── 序章、進度與決策歷程 ──

function intro() {
    if (!chapter)
        return home();
    screen = 'intro';
    const e = DATA[chapter];
    app.innerHTML = `<span class="tag">${e.year}｜${e.name}｜序章</span>
        <h1 class="chapter-title">${e.title}</h1>
        <div class="panel soft">
        <div class="illustration">${e.emoji}</div>
        <h2>${e.question}</h2>
        <p class="chapter-theme">核心議題：${e.theme}</p>
        </div>
        <div class="panel">
        <h2>序章</h2>${paragraphs(e.prologue)}<p class="small">遊戲中的新增情境、幕僚對話與民眾反應皆為假設，不是真實歷史引文。</p>
        </div>${btn('進入第一幕 →', 'play()', 'primary')} ${btn('返回首頁', 'home()')}`;
    scrollTopPage();
}

function progress(n) {
    const bars = [0, 1, 2]
        .map(i => `<span class="${i < n ? 'on' : ''}"></span>`)
        .join('');
    return `<div class="progress-strip" aria-label="進度 ${n}/3">${bars}</div>`;
}

function pathHtml(id, r) {
    return `<div class="path-list">${r.map((v, i) => `<article><span class="small">第${i + 1}幕｜${DATA[id].q[i].phase}</span>
        <p><b>${letters[v]}.</b> ${safe(DATA[id].q[i].options[v].label)}</p>
        </article>`).join('')}</div>`;
}
// ── 作答、分支情境、回饋與進度保存 ──

function play() {
    if (!chapter || route.length > 2)
        return;
    screen = 'play';
    pending = null;
    const e = DATA[chapter], i = route.length, q = e.q[i], b = i ? q.branches[route[i - 1]] : null;
    app.innerHTML = `<div class="row between"><span class="tag">${e.year}｜${e.name}</span><span class="tag">${i + 1} / 3</span>
        </div>${progress(i)}<h1>第${['一', '二', '三'][i]}幕：${q.phase}</h1>
        <p class="small">${q.when}｜劇情模擬</p>
        <div class="panel soft">
        <h3>事件情境</h3>${paragraphs(q.scene)}${b ? '' : `<div class="quote"><b>${q.speaker}：</b>「${safe(q.dialogue)}」</div>`}</div>${b ? `<div class="panel branch"><span class="tag">前次決策：${letters[route[i - 1]]}｜${safe(e.q[i - 1].options[route[i - 1]].label)}</span>
        <h3>${safe(b.title)}</h3>${paragraphs(b.scene)}<div class="quote"><b>${safe(b.speaker || q.speaker)}：</b>「${safe(b.dialogue)}」</div>
        </div>` : ''}<h2>${chapter === 'covid' && i === 1 ? '選擇你的演說稿' : '你會怎麼選？'}</h2>${chapter === 'covid' && i === 1 ? '<p class="small">以下四份均為遊戲原創模擬演說稿，並非女王實際演說逐字稿。</p>' : ''}<div class="stack">${q.options.map((o, j) => `<button class="option" onclick="choose(${j})"><b>${letters[j]}. ${safe(o.label)}</b>${o.detail ? `<span class="detail">${safe(o.detail)}</span>` : ''}</button>`).join('')}</div>
        <p class="small">每個選項均有取捨；選擇順序不代表優劣。章節完成後揭曉真實歷史。</p>${btn('返回首頁', 'home()')}`;
    scrollTopPage();
}

function choose(i) {
    if (screen !== 'play' || pending !== null || !Number.isInteger(i) || i < 0 || i > 3)
        return;
    const q = DATA[chapter].q[route.length], o = q.options[i];
    pending = i;
    screen = 'feedback';
    app.innerHTML = `<span class="tag">決策回饋｜${q.phase}｜假設後果</span>${progress(route.length + 1)}<div class="panel soft">
        <div class="illustration">${DATA[chapter].emoji}📜</div>
        <h2>你的選擇與取捨</h2>
        <p><b>${letters[i]}. ${safe(o.label)}</b>
        </p>${o.detail ? paragraphs(o.detail) : ''}<h3>模擬結果</h3>${paragraphs(o.why)}<h3>相關 CASEL 核心能力</h3>
        <div class="row">${o.skills.map(s => `<span class="tag">${names[s]}</span>`).join('')}</div>
        </div>
        <p class="small">這是依你的決策設計的假設結果，並非真實歷史。${route.length < 2 ? '你的選擇將影響下一幕的情境。' : '你的三次選擇將決定本章模擬結局。'}</p>${btn(route.length < 2 ? '進入下一幕 →' : '揭曉模擬結局 →', 'next()', 'primary')} ${btn('重新選擇', 'play()')}`;
    scrollTopPage();
}

function next() {
    if (screen !== 'feedback' || pending === null || !chapter) return;
    route.push(pending);
    pending = null;

    if (route.length === 3) {
        // 完成章節：覆蓋上一輪完整結果，避免重複累計。
        state.results[chapter] = route.slice();
        delete state.drafts[chapter];
        if (chapter === 'windsor' && route[2] === 0) {
            state.corgi = true;
        }
        save();
        showEnding(chapter, route);
    } else {
        state.drafts[chapter] = route.slice();
        save();
        play();
    }
}

// ── 模擬結局與真實歷史對照 ──

function showEnding(id, r) {
    if (!validRoute(r, 3, 3))
        return;
    chapter = id;
    route = r.slice();
    screen = 'ending';
    const e = DATA[id], i = endIndex(id, r), end = e.endings[i];
    app.innerHTML = `<span class="tag">${e.year}｜${e.name}｜模擬結局</span>${progress(3)}<div class="panel soft ending-card">
        <div class="illustration">${end.art}</div>
        <span class="tag">${code(id, i)}｜${end.tag}</span>
        <h1>${end.title}</h1>
        <div class="scene-text">${paragraphs(end.body)}</div>
        <div class="quote"><b>幕僚總結：</b>「${safe(end.dialogue)}」</div>
        <p><b>結局反思：</b>${safe(end.reflection)}</p>
        <p class="small">以上為模擬結局，並非歷史事件的實際結果。</p>
        </div>
        <div class="panel">
        <h2>你的決策歷程</h2>${pathHtml(id, r)}</div>
        <div class="row">${btn('揭曉真實歷史 →', `reveal('${id}')`, 'primary')}${btn('重新體驗本章', `restart('${id}')`)}${btn('返回首頁', 'home()')}</div>`;
    scrollTopPage();
}

function reveal(id) {
    if (!state.results[id])
        return home();
    screen = 'history';
    chapter = id;
    const e = DATA[id], r = state.results[id];
    app.innerHTML = `<span class="tag">皇家歷史檔案 · ${e.year}｜史實</span>
        <h1>${e.name}：真實歷史結局</h1>
        <div class="panel">
        <div class="illustration">${e.emoji}📖</div>${paragraphs(e.history)}<h3>史料中的女王作為與職權界線</h3>
        <ul>${e.facts.map(f => `<li>${safe(f)}</li>`).join('')}</ul>
        <h3>歷史反思</h3>
        <p>${e.historyReflection}</p>
        </div>
        <div class="panel">
        <h2>你的選擇與真實歷史</h2>${r.map((v, i) => `<article class="panel"><span class="tag">第${i + 1}幕</span>
        <p><b>你的選擇：</b>${letters[v]}. ${safe(e.q[i].options[v].label)}</p>
        <p><b>史實／可確認範圍：</b>${safe(e.comparison[i])}</p>
        </article>`).join('')}<p class="small">與史實方向相近不等於更好的決策。缺乏史料的假設情境不能視為已證實的行動。</p>
        </div>
        <div class="panel">
        <h3>史料來源（沿用 V5）</h3>
        <div class="link-list">${e.sources.map(s => `<a target="_blank" rel="noopener noreferrer" href="${safe(s[1])}">${safe(s[0])} ↗</a>`).join('')}</div>
        </div>
        <div class="row">${count() === 3 ? btn('進入終章：王冠的重量 →', 'finale()', 'primary') : btn('返回章節首頁 →', 'home()', 'primary')}${btn('查看學習結算', 'report()')}${btn('閱讀女王生平', 'bio()')}${btn('重新體驗本章', `restart('${id}')`)}</div>`;
    scrollTopPage();
}
// ── 終章與隱藏彩蛋 ──

function finale() {
    if (count() !== 3)
        return report();
    screen = 'finale';
    app.innerHTML = `<span class="tag">FINAL CHAPTER｜全章完成</span>
        <div class="panel soft final-story">
        <div class="illustration">♛</div>
        <h1 class="chapter-title" style="text-align:center">王冠的重量</h1>
        <p>從 1966 年的阿伯凡，到 1992 年的溫莎城堡，再到 2020 年的全國演說。</p>
        <p>你已經歷三場不同年代的危機。</p>
        <p>有時，你必須在制度與關懷之間尋找平衡；有時，你必須在有限的資源中承擔責任；有時，你則需要在無法確定答案的情況下，向人民傳達希望。</p>
        <p>王冠象徵的不只是地位，也代表每一次選擇所伴隨的責任。</p>
        <p>歷史已經發生。而你所作出的決定，讓你有機會重新理解歷史中的困難、限制與價值衝突。</p>
        <h2 class="chapter-title" style="text-align:center">如果讓你來，你會比女王更好嗎？</h2>
        <p>或許答案並不只在於誰作出了更好的決定，而在於我們是否願意理解他人的處境、檢視自己的選擇，並承擔行動所帶來的影響。</p>
        </div>${btn('查看最終結算 →', 'report()', 'primary')} ${btn('返回首頁', 'home()')}`;
    scrollTopPage();
}

function secret() {
    if (count() !== 3 || !state.corgi)
        return report();
    screen = 'secret';
    app.innerHTML = `<div class="panel soft final-story">
        <div class="illustration">🐕👑</div>
        <p class="small" style="text-align:center">SECRET ENDING UNLOCKED</p>
        <h1 style="text-align:center">皇家柯基犬的午後</h1>
        <p>在完成最後一份王室簡報後，你終於獲得了一段短暫的休息時間。</p>
        <p>窗外的花園依舊安靜，一隻柯基犬走進房間，停在你的座位旁。</p>
        <p>它並不關心王室的財務報告，也不理解那些複雜的公共事務。</p>
        <p>對它而言，此刻最重要的事情，只是有人願意陪它在花園裡散步。</p>
        <p>或許，無論承擔多大的責任，每個人都需要適當休息，才能繼續面對未來的挑戰。</p>
        <h3>隱藏成就：皇家柯基犬的認可</h3>
        <p>CASEL：自我覺察與自我管理</p>
        </div>${btn('返回結算', 'report()', 'primary')}`;
    scrollTopPage();
}
// ── 結算與重新開始 ──

function report() {
    screen = 'report';
    chapter = null;
    pending = null;
    const completed = count(), total = completed * 3, skills = [0, 0, 0, 0, 0];
    for (const id of ids) {
        const r = state.results[id];
        if (r)
            r.forEach((v, i) => DATA[id].q[i].options[v].skills.forEach(s => skills[s]++));
    }
    const title = ['等待上任的皇家顧問', '初階歷史顧問', '王室歷史研究員', '三場危機的見證者'][completed];
    app.innerHTML = `<h1>你的女王決策報告</h1>
        <div class="panel soft">
        <div class="illustration">${completed === 3 && state.corgi ? '🐕👑' : '📜👑'}</div>
        <h2>${title}</h2>
        <p>已完成 <b>${completed}/3</b> 個歷史章節，共完成 <b>${total}/9</b> 次決策。</p>
        <p class="small">結算採每章最近一次完整遊玩紀錄；重新挑戰不會重複累計。未完成的進度可返回該章繼續。</p>${completed === 3 ? btn('閱讀終章：王冠的重量', 'finale()', 'primary') : ''} ${completed === 3 && state.corgi ? btn('🐕 隱藏彩蛋', 'secret()') : ''}</div>
        <h2>各章模擬結局</h2>
        <div class="grid">${ids.map(id => {
        const e = DATA[id], r = state.results[id], end = r ? e.endings[endIndex(id, r)] : null;
        return `<div class="card"><span class="tag">${e.year}｜${e.name}</span>
        <h3>${end ? end.art + ' ' + safe(end.title) : '尚未完成'}</h3>${end ? btn('查看結局', `showEnding('${id}',state.results['${id}'])`) + ' ' + btn('真實歷史', `reveal('${id}')`) : btn('開始／繼續', `start('${id}')`, 'primary')}</div>`;
    }).join('')}</div>
        <h2>CASEL 五大核心能力反思</h2>
        <p class="small">以下統計各能力在已完成決策中的涉及次數。同一選項可涉及多項能力；次數不等於個人能力高低，不是心理量表或人格測驗。</p>
        <div class="stack">${names.map((n, i) => `<div class="panel casel-card"><b>${n}｜${english[i]}</b><span class="casel-count">已完成決策中涉及 ${skills[i]} / ${total} 次</span>
        <div class="bar" role="progressbar" aria-label="${n}涉及次數" aria-valuemin="0" aria-valuemax="${total || 1}" aria-valuenow="${skills[i]}"><span style="width:${total ? skills[i] / total * 100 : 0}%"></span>
        </div>
        <p>${explanations[i]}</p>
        </div>`).join('')}</div>
        <div class="row">${btn('返回首頁', 'home()', 'primary')}${btn('重新挑戰全部章節', 'reset()')}</div>`;
    scrollTopPage();
}

function reset() {
    if (confirm('確定清除本次所有選擇、已完成章節與彩蛋，並重新遊玩？')) {
        state = blank();
        chapter = null;
        route = [];
        pending = null;
        save();
        home();
    }
}

// 初始化：所有腳本已按順序載入。
home();
