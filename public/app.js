'use strict';
const categoryNames = ['すべての投稿', '勉強・進路', '部活・趣味', '学校生活', 'やってみたい'];
const categoryIcons = ['▦', '✎', '♫', '☀', '✳'];
const categoryClasses = ['', '', 'hobby', 'school', 'try'];
const seedPosts = [
  { id:'s1',category:'勉強・進路',title:'英単語、ひとりだと続かない人いる？',body:'テスト前だけがんばるのを卒業したい。まずは15分、5個だけ覚えてみようと思う。同じ気持ちの人、おすすめの覚え方を教えて！',step:'英単語を5個覚えて、声に出してみる',nickname:'まめ',minutes:15,cheers:12,date:'2026-11-27T07:20:00+09:00',replies:[{nickname:'そら',body:'例文を自分の好きなものに変えると覚えやすいよ！'}]},
  { id:'s2',category:'部活・趣味',title:'スマホだけで、短い映画をつくりたい。',body:'何もない放課後を、映画みたいに切り取れたら楽しそう。編集も撮影も初心者だけど、まずは身近な風景から。人が写らない素材でやってみます。',step:'帰り道の空を10秒だけ撮ってみる',nickname:'フィルム',minutes:5,cheers:18,date:'2026-11-26T17:00:00+09:00',replies:[]},
  { id:'s3',category:'学校生活',title:'朝が苦手な自分に、ちいさな作戦。',body:'毎朝バタバタするので、明日の自分をちょっとだけ助けたい。前の晩にできる準備、みんなは何してる？',step:'明日の持ち物をひとつの場所にまとめる',nickname:'ねむ',minutes:5,cheers:9,date:'2026-11-26T16:30:00+09:00',replies:[{nickname:'ぽん',body:'服も一緒に用意しておくと、朝ちょっと楽になる！'}]},
  { id:'s4',category:'やってみたい',title:'絵が苦手だけど、1日1スケッチ。',body:'うまい絵より、毎日続けられる絵を描いてみたい。机の上のものなら、5分で始められそう。最初のモチーフ、何がいいかな？',step:'お気に入りのマグカップを描いてみる',nickname:'いろ',minutes:5,cheers:21,date:'2026-11-25T18:00:00+09:00',replies:[]},
  { id:'s5',category:'勉強・進路',title:'進路って、好きなことから考えてもいい？',body:'まだ将来の夢は決まっていないけど、好きなことは少しある。「気になる」をメモして、共通点を探してみたいです。',step:'最近「おもしろい」と思ったことを3つ書く',nickname:'しおり',minutes:15,cheers:15,date:'2026-11-25T15:00:00+09:00',replies:[]},
  { id:'s6',category:'部活・趣味',title:'はじめてのギター、まずは1コード。',body:'家にあったギターを借りてみた。指が思うように動かないけど、音が出るだけでもうれしい。初心者のころ、どうやって練習してた？',step:'好きな曲の最初のコードを練習する',nickname:'おと',minutes:30,cheers:8,date:'2026-11-24T17:00:00+09:00',replies:[]}
];
const $ = selector => document.querySelector(selector);
const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const STORAGE_KEY = 'houkago-demo-v1';
const MAX_POSTS = 100;
const MAX_REPLIES = 100;
let state = { posts:[], cheers:[], saved:[], hidden:[] };
let category = categoryNames[0], savedOnly = false, currentPost = null, toastTimer;
function validReply(r) { return r && typeof r.nickname === 'string' && r.nickname.length <= 16 && typeof r.body === 'string' && r.body.length <= 300; }
function validPost(p) { return p && typeof p.id === 'string' && /^[a-zA-Z0-9-]{1,80}$/.test(p.id) && categoryNames.slice(1).includes(p.category) && typeof p.title === 'string' && p.title.trim().length > 0 && p.title.length <= 50 && typeof p.body === 'string' && p.body.length <= 500 && typeof p.step === 'string' && p.step.length <= 60 && typeof p.nickname === 'string' && p.nickname.length <= 16 && [5,15,30,60].includes(p.minutes) && Number.isFinite(Date.parse(p.date)) && Array.isArray(p.replies) && p.replies.length <= MAX_REPLIES && p.replies.every(validReply); }
try { const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)); if (saved && Array.isArray(saved.posts) && saved.posts.length <= MAX_POSTS && saved.posts.every(validPost) && ['cheers','saved','hidden'].every(key => Array.isArray(saved[key]) && saved[key].length <= 206 && saved[key].every(id => typeof id === 'string' && /^[a-zA-Z0-9-]{1,80}$/.test(id)))) state = saved; } catch { /* 初回や保存データの破損時も、一覧を表示する。 */ }
function persist(previous) { try { localStorage.setItem(STORAGE_KEY,JSON.stringify(state)); return true; } catch { state = previous; toast('保存できませんでした。ブラウザーの保存設定や空き容量を確認してください。'); return false; } }
function update(mutator) { const previous = structuredClone(state); mutator(); return persist(previous); }
// サンプルへの返信も posts にコピーして保存し、次回からコピーを使う。
function availablePosts() { const ids = new Set(state.posts.map(p => p.id)); return [...state.posts,...seedPosts.filter(p => !ids.has(p.id))].filter(p => !state.hidden.includes(p.id)); }
function cheerCount(p) { const original = seedPosts.find(s => s.id === p.id); return (original ? original.cheers : 0) + (state.cheers.includes(p.id) ? 1 : 0); }
function toast(message) { clearTimeout(toastTimer); $('#toast').textContent = message; toastTimer = setTimeout(() => { $('#toast').textContent=''; },4200); }
function openDialog(id) { const dialog = document.getElementById(id); if (!dialog.open) dialog.showModal(); }
document.querySelectorAll('[data-open]').forEach(button => button.addEventListener('click',() => openDialog(button.dataset.open)));
document.addEventListener('click',event => { if (event.target.closest('[data-close]')) event.target.closest('dialog').close(); });
document.querySelectorAll('dialog').forEach(dialog => dialog.addEventListener('click',event => { if (event.target === dialog) { const r=dialog.getBoundingClientRect(); if (event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom) dialog.close(); } }));
function renderCategories() { $('#categories').innerHTML = categoryNames.map((name,i) => `<button type="button" data-category="${escapeHTML(name)}" class="${category===name?'active':''}" aria-pressed="${category===name}"><span class="cat-icon" aria-hidden="true">${categoryIcons[i]}</span>${escapeHTML(name)}<span class="cat-count">${availablePosts().filter(p=>i===0||p.category===name).length}</span></button>`).join(''); }
function render() {
  renderCategories();
  const query = $('#search').value.trim().toLocaleLowerCase();
  let posts = availablePosts().filter(p => (category===categoryNames[0]||p.category===category) && (!savedOnly||state.saved.includes(p.id)) && `${p.title} ${p.body} ${p.step} ${p.nickname}`.toLocaleLowerCase().includes(query));
  const sort = $('#sort').value;
  posts.sort((a,b) => sort==='cheer' ? cheerCount(b)-cheerCount(a) : sort==='short' ? a.minutes-b.minutes : Date.parse(b.date)-Date.parse(a.date));
  $('#post-count').textContent = `${posts.length}件`;
  $('#active-filter').textContent = [category!==categoryNames[0]?category:'',savedOnly?'保存した投稿':'',query?`「${$('#search').value.trim()}」の検索結果`:''].filter(Boolean).join(' / ');
  $('#empty').hidden = posts.length!==0;
  $('#posts').innerHTML = posts.map(p => `<article class="post-card"><div class="card-top"><span class="category-tag ${categoryClasses[categoryNames.indexOf(p.category)]}">${escapeHTML(p.category)}</span><span class="time-badge">◷ ${p.minutes}分の一歩</span></div><button class="card-title" type="button" data-detail="${p.id}">${escapeHTML(p.title)}</button><p class="card-body">${escapeHTML(p.body)}</p><div class="step"><div><small>MY NEXT STEP</small>${escapeHTML(p.step)}</div></div><div class="card-bottom"><span class="author"><span class="avatar" aria-hidden="true">${escapeHTML(Array.from(p.nickname)[0]||'な')}</span><span class="author-name">${escapeHTML(p.nickname)}</span></span><div class="card-actions"><button class="cheer ${state.cheers.includes(p.id)?'chosen':''}" data-cheer="${p.id}" type="button" aria-pressed="${state.cheers.includes(p.id)}" aria-label="${escapeHTML(p.title)}を応援"><span aria-hidden="true">✳</span> 応援 ${cheerCount(p)}</button><button class="reply-count" type="button" data-detail="${p.id}" aria-label="${escapeHTML(p.title)}の返信を見る">返信 ${p.replies.length}</button><button class="save ${state.saved.includes(p.id)?'chosen':''}" data-save="${p.id}" type="button" aria-pressed="${state.saved.includes(p.id)}" aria-label="${escapeHTML(p.title)}を保存">${state.saved.includes(p.id)?'▣':'▢'}</button></div></div></article>`).join('');
  $('#all-posts').classList.toggle('active',!savedOnly); $('#all-posts').setAttribute('aria-pressed',String(!savedOnly));
  $('#saved-posts').classList.toggle('active',savedOnly); $('#saved-posts').setAttribute('aria-pressed',String(savedOnly));
}
$('#categories').addEventListener('click',event=>{const button=event.target.closest('[data-category]');if(button){category=button.dataset.category;render();}});
$('#search').addEventListener('input',render); $('#sort').addEventListener('change',render);
$('#all-posts').addEventListener('click',()=>{savedOnly=false;render();}); $('#saved-posts').addEventListener('click',()=>{savedOnly=true;render();});
$('#reset-filters').addEventListener('click',()=>{category=categoryNames[0];savedOnly=false;$('#search').value='';render();});
function toggle(key,id) { if(update(()=>{state[key]=state[key].includes(id)?state[key].filter(x=>x!==id):[...state[key],id];})){render();if(key==='saved')toast(state.saved.includes(id)?'このブラウザーに保存しました。':'保存を解除しました。');return true;}return false; }
document.addEventListener('click',event=>{const detail=event.target.closest('[data-detail]'),cheer=event.target.closest('[data-cheer]'),save=event.target.closest('[data-save]');if(detail)showDetail(detail.dataset.detail);if(cheer&&toggle('cheers',cheer.dataset.cheer)&&$('#detail').open)showDetail(currentPost);if(save)toggle('saved',save.dataset.save);});
function showDetail(id) {
  const p = availablePosts().find(p=>p.id===id); if(!p)return; currentPost=id;
  $('#detail-content').innerHTML=`<div class="dialog-heading"><div><span class="category-tag ${categoryClasses[categoryNames.indexOf(p.category)]}">${escapeHTML(p.category)}</span><h2 id="detail-title">${escapeHTML(p.title)}</h2></div><button class="close" type="button" data-close aria-label="閉じる">×</button></div><div class="detail-author">${escapeHTML(p.nickname)} · ${new Intl.DateTimeFormat('ja-JP',{year:'numeric',month:'numeric',day:'numeric',timeZone:'Asia/Tokyo'}).format(new Date(p.date))} · ${p.minutes}分の一歩</div><p class="detail-body">${escapeHTML(p.body)}</p><div class="step detail-step"><div><small>MY NEXT STEP</small>${escapeHTML(p.step)}</div></div><div class="detail-actions"><button type="button" class="cheer ${state.cheers.includes(id)?'chosen':''}" data-cheer="${id}" aria-pressed="${state.cheers.includes(id)}">✳ 応援 ${cheerCount(p)}</button><button type="button" id="hide-post">この端末で非表示</button></div><h3>この一歩への返信 <small>(${p.replies.length})</small></h3><div>${p.replies.length?p.replies.map(r=>`<div class="reply"><small>${escapeHTML(r.nickname)}</small><p>${escapeHTML(r.body)}</p></div>`).join(''):'<p class="form-note">まだ返信はありません。ひとこと応援してみよう。</p>'}</div><form class="reply-form" id="reply-form"><label>ニックネーム<input name="nickname" maxlength="16" placeholder="省略すると「ななし」"></label><label>返信<textarea name="body" maxlength="300" required rows="3" placeholder="個人情報を書かず、やさしい言葉で。300文字まで。"></textarea></label><p class="form-note">返信も、このブラウザーだけに保存されます。</p><button type="submit" class="button primary">返信する</button></form>`;
  $('#hide-post').addEventListener('click',()=>{if(update(()=>state.hidden.push(id))){$('#detail').close();render();toast('この端末で非表示にしました。管理者への通報は送信されません。');}});
  $('#reply-form').addEventListener('submit',event=>{event.preventDefault();const data=new FormData(event.currentTarget),body=String(data.get('body')).trim();if(!body){toast('返信を入力してください。');return;}if(p.replies.length>=MAX_REPLIES){toast('体験版では1投稿につき返信は100件までです。');return;}if(!state.posts.some(x=>x.id===id)&&state.posts.length>=MAX_POSTS){toast('このブラウザーの保存上限に達しました。');return;}if(update(()=>{let stored=state.posts.find(x=>x.id===id);if(!stored){stored=structuredClone(p);state.posts.push(stored);}stored.replies.push({nickname:String(data.get('nickname')).trim()||'ななし',body});})){showDetail(id);render();toast('返信をこのブラウザーに保存しました。');}});
  openDialog('detail');
}
$('#post-form').addEventListener('submit',event=>{
  event.preventDefault(); const data=new FormData(event.currentTarget); const title=String(data.get('title')).trim(),body=String(data.get('body')).trim(),step=String(data.get('step')).trim();
  if(!title||!body||!step){toast('タイトル・話したいこと・小さな一歩を入力してください。');return;}
  if(state.posts.length>=MAX_POSTS){toast('体験版の投稿保存は100件までです。');return;}
  const post={id:crypto.randomUUID(),nickname:String(data.get('nickname')).trim()||'ななし',category:String(data.get('category')),title,body,step,minutes:Number(data.get('minutes')),date:new Date().toISOString(),replies:[]};
  if(update(()=>state.posts.unshift(post))){event.currentTarget.reset();$('#compose').close();category=categoryNames[0];savedOnly=false;$('#search').value='';$('#sort').value='new';render();$('#board').scrollIntoView({behavior:'smooth'});toast('あなたの一歩を、このブラウザーに保存しました。');}
});
render();
