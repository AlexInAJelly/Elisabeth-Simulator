// 附加頁面：女王生平、紀錄片與史料。
function bio() {
    app.innerHTML = `<h1>認識伊麗莎白二世</h1>
        <div class="panel">
        <div class="row">
        <div><img class="portrait" src="${COVER}" onerror="this.style.display='none';document.getElementById('portraitFallback').style.display='block'" alt="伊麗莎白二世照片">
        <div id="portraitFallback" style="display:none;font-size:80px">👑</div>
        </div>
        <div style="flex:1;min-width:200px">
        <h2>Elizabeth II（1926–2022）</h2>
        <p>英國在位最久的君主，1952年至2022年在位70年。她的公共角色主要是憲政、外交、儀式與國家象徵，而非直接指揮消防或制定防疫政策。</p>
        <a target="_blank" rel="noopener noreferrer" href="https://www.npg.org.uk/collections/queen-elizabeth-ii">查看英國國家肖像館女王照片與肖像 ↗</a>
        </div>
        </div>
        </div>
        <h2>生平時間軸</h2>
        <div class="panel timeline">
        <p><b>1926</b>｜4月21日出生於倫敦，父母後來成為喬治六世與伊麗莎白王后。</p>
        <p><b>1936</b>｜伯父愛德華八世退位，父親繼位，她成為王位第一順位繼承人。</p>
        <p><b>1940–1945</b>｜二戰期間向兒童廣播，並於1945年加入輔助領土勤務隊。</p>
        <p><b>1947</b>｜與菲利普親王結婚。</p>
        <p><b>1952–1953</b>｜1952年父親去世後即位；1953年於西敏寺加冕。</p>
        <p><b>1966／1992／2020</b>｜分別面對阿伯凡礦災、溫莎城堡大火及疫情中的公共溝通。</p>
        <p><b>2022</b>｜9月8日於蘇格蘭巴爾莫勒爾堡逝世。</p>
        </div>${btn('前往三個歷史事件', 'home()', 'primary')} ${btn('紀錄片與資料', 'docs()')}`;
    scrollTo(0, 0);
}
function docs() {
    app.innerHTML = `<h1>附加資訊｜史料與紀錄片</h1>
        <p>以下連結為官方史料、歷史機構介紹或影片資訊頁；串流觀看可能受地區或訂閱限制。</p>
        <h2>推薦紀錄片</h2>
        <div class="grid">
        <div class="card">
        <h3>Elizabeth: The Unseen Queen（2022）</h3>
        <p>BBC 製作，使用王室私人家庭影片，適合認識女王童年與家庭生活。</p>
        <a target="_blank" rel="noopener" href="https://www.bfi.org.uk/news/elizabeth-unseen-queen-bbc-bfi-national-archive">BFI 介紹 ↗</a>
        </div>
        <div class="card">
        <h3>Elizabeth at 90: A Family Tribute（2016）</h3>
        <p>王室成員回顧家庭影像與女王生平，可與正式王室敘事對照。</p>
        <a target="_blank" rel="noopener" href="https://www.bbc.co.uk/search?q=Elizabeth%20at%2090%20A%20Family%20Tribute">BBC 搜尋影片資訊 ↗</a>
        </div>
        <div class="card">
        <h3>When the Queen Spoke to the Nation（2022）</h3>
        <p>回顧女王對國家發表重要談話的歷史背景。</p>
        <a target="_blank" rel="noopener" href="https://www.bbc.co.uk/search?q=When%20the%20Queen%20Spoke%20to%20the%20Nation">BBC 搜尋影片資訊 ↗</a>
        </div>
        </div>
        <h2>主要史料</h2>
        <div class="panel link-list"><a target="_blank" rel="noopener" href="https://www.royal.uk/queens-life-and-reign-1">王室官方｜女王生平</a><a target="_blank" rel="noopener" href="https://www.rct.uk/visit/windsor-castle/the-fire-at-windsor-castle">皇家收藏信託｜溫莎城堡大火</a><a target="_blank" rel="noopener" href="https://www.royal.uk/queens-message-people-aberfan">王室官方｜阿伯凡紀念訊息</a><a target="_blank" rel="noopener" href="https://www.royal.uk/queens-broadcast-uk-and-commonwealth">王室官方｜2020疫情演說</a><a target="_blank" rel="noopener" href="https://www.rct.uk/schools/school-and-family-resources/a-focus-on-the-life-of-queen-elizabeth-ii-school-resources">皇家收藏信託｜女王生平教育資料</a>
        </div>${btn('回首頁', 'home()', 'primary')}`;
    scrollTo(0, 0);
}
