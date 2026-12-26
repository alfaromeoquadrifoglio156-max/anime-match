const $=id=>document.getElementById(id);
const questions=[
{q:"物語の舞台として惹かれるのは？",a:[["身近な街や学校",["日常・ほのぼの","青春・学園","恋愛"]],["自然豊かな田舎や旅先",["日常・ほのぼの","冒険","ファンタジー"]],["宇宙・未来・科学技術",["SF・ロボット"]],["異世界・神話・不思議な世界",["ファンタジー"]]]},
{q:"作品を好きになる一番の決め手は？",a:[["登場人物を好きになれる",["人物描写"]],["続きが気になるストーリー",["物語重視"]],["設定や世界観に浸れる",["世界観"]],["映像・音楽・演出が魅力的",["映像音楽"]]]},
{q:"心地よい物語のテンポは？",a:[["ゆったり、日常を味わう",["ゆったり"]],["会話も展開もほどよく",["標準"]],["次々に事件が起きる",["速い"]],["重厚でじっくり進む",["重厚"]]]},
{q:"見終わったあとに残ってほしい気持ちは？",a:[["癒やしや安心感",["癒やし"]],["笑顔や元気",["笑い"]],["感動や切なさ",["感動"]],["余韻や考察したくなる謎",["余韻"]]]},
{q:"特に惹かれる物語の軸は？",a:[["友情・青春・成長",["青春・学園","成長"]],["恋愛や人間関係",["恋愛"]],["冒険・旅・未知との出会い",["冒険"]],["謎・心理戦・社会の裏側",["ミステリー・サスペンス","心理"]]]},
{q:"好きになりやすいキャラクターは？",a:[["明るくて周囲を照らす人",["明るい"]],["寡黙だけど芯が強い人",["クール"]],["優しくて気配りのできる人",["穏やか"]],["不器用でも少しずつ成長する人",["成長"]]]},
{q:"作品の雰囲気はどれが好み？",a:[["温かく穏やか",["癒やし"]],["賑やかでユーモラス",["笑い"]],["緊張感がありシリアス",["重厚","心理"]],["幻想的で少し不思議",["世界観","余韻"]]]},
{q:"物語の中で見たいものは？",a:[["日々の暮らしの小さな発見",["日常・ほのぼの"]],["仲間と目標に向かう姿",["青春・学園","成長"]],["大きな戦いや迫力あるアクション",["バトル・アクション"]],["謎が少しずつ解けていく過程",["ミステリー・サスペンス","心理"]]]},
{q:"好きな作品の長さは？",a:[["短くまとまった作品",["短め"]],["1〜2クールくらい",["標準長"]],["長く続くシリーズ",["長編"]],["長さは気にしない",["長さ不問"]]]},
{q:"作品の年代は？",a:[["ここ数年の作品",["新しめ"]],["2010年代",["2010年代"]],["2000年代以前",["旧作"]],["年代は問わない",["年代不問"]]]}
];
let db=[],answers=[],step=0,ranked=[];
const tagGroups={
"人物描写":["Ensemble Cast","Coming of Age","Found Family","Family Life","Primarily Female Cast","Primarily Male Cast"],
"物語重視":["Drama","Mystery","Survival","Tragedy","Crime","Detective","Politics","War"],
"世界観":["Philosophy","Politics","Space","Worldbuilding","Urban Fantasy","Mythology","Gods","Aliens"],
"映像音楽":["Music","Idol","CGI","Full CGI"],
"ゆったり":["Iyashikei","Cute Girls Doing Cute Things","Family Life","Rural","Travel","Episodic"],
"速い":["Survival","Battle Royale","High Stakes Game","Swordplay","Martial Arts","Super Power"],
"重厚":["Psychological","Drama","War","Politics","Tragedy","Philosophy"],
"癒やし":["Iyashikei","Slice of Life","Family Life","Rural","Food","Animals"],
"笑い":["Comedy","Parody","Slapstick","Surreal Comedy"],
"感動":["Tragedy","Coming of Age","Family Life","Found Family"],
"余韻":["Philosophy","Psychological","Mystery","Surreal","Atmospheric"],
"心理":["Psychological","Detective","Crime","Philosophy"],
"明るい":["Comedy","Slapstick","Parody","Cute Girls Doing Cute Things"],
"クール":["Kuudere","Stoic","Anti-Hero"],
"穏やか":["Iyashikei","Family Life","Rural","Animals"],
"成長":["Coming of Age","Ensemble Cast","Found Family"],
"短め":["SHORT"],"標準長":["MEDIUM"],"長編":["LONG"]
};
function show(id){["home","quiz","result"].forEach(x=>$(x).classList.toggle("hidden",x!==id))}
function render(){const q=questions[step];$("step").textContent="質問 "+(step+1)+" / "+questions.length;$("bar").style.width=((step+1)/questions.length*100)+"%";$("question").textContent=q.q;$("hint").textContent="正解・不正解はありません。いちばん近いものを選んでください。";$("options").innerHTML="";q.a.forEach(([label])=>{const b=document.createElement("button");b.className="choice"+(answers[step]===label?" selected":"");b.textContent=label;b.onclick=()=>{answers[step]=label;render()};$("options").appendChild(b)});$("back").disabled=step===0;$("next").disabled=!answers[step];$("next").textContent=step===questions.length-1?"結果を見る":"次へ"}
function normalized(a){const tags=(a.tags||[]).map(x=>typeof x==="string"?x:x.name).filter(Boolean);return {g:a.g||[],genres:a.genres||[],tags,year:Number(a.year)||0,episodes:Number(a.episodes)||0,popularity:Number(a.popularity)||0}}
function features(a){const n=normalized(a);return [...n.g,...n.genres,...n.tags]}
function score(item){const a=normalized(item),f=features(item),has=x=>f.includes(x),ans=answers;let points=0,max=0,hits=[];
questions.forEach((q,i)=>{const chosen=q.a.find(x=>x[0]===ans[i]);if(!chosen)return;const keys=chosen[1];let weight=1;
if(i===0)weight=1.5;
if(i===4||i===7)weight=1.3;
if(i===8){const ep=a.episodes;if(keys[0]==="短め"&&ep>0&&ep<=13)points+=1.2;else if(keys[0]==="標準長"&&ep>=14&&ep<=26)points+=1.2;else if(keys[0]==="長編"&&ep>26)points+=1.2;else if(keys[0]==="長さ不問")points+=.7;max+=1.2;return;}
if(i===9){if(keys[0]==="新しめ"&&a.year>=2020)points+=1;else if(keys[0]==="2010年代"&&a.year>=2010&&a.year<2020)points+=1;else if(keys[0]==="旧作"&&a.year>0&&a.year<2010)points+=1;else if(keys[0]==="年代不問")points+=.5;max+=1;return;}
const tagKeys=tagGroups[keys[0]]||[];let hit=tagKeys.some(t=>has(t));if(keys.some(k=>a.g.includes(k)))hit=true;
if(hit){points+=weight;hits.push(keys[0]);}max+=weight;
});return {item,fit:max?points/max:0,hits,features:f}}
function predict(){ranked=db.map(score).filter(x=>x.item.title).sort((a,b)=>b.fit-a.fit);const main=ranked.slice(0,3);const top=main[0];if(!top){$("winner").textContent="候補を見つけられませんでした";show("result");return}
$("winner").textContent=top.item.title;$("explain").textContent=(top.item.year||"年代不明")+"年ごろの作品。回答との特徴一致から選ばれました。";
const why=top.hits.slice(0,3);$("reason").textContent=why.length?"今回の回答では「"+why.join("・")+"」に関係する特徴が一致しました。":"作品データ上で一致する特徴が少ないため、候補のひとつとして表示しています。";
$("candidates").innerHTML=main.slice(1).map((r,i)=>'<div class="candidate"><span class="rank">'+(i+2)+'</span><div><strong>'+esc(r.item.title)+'</strong><small>'+(r.item.year||"年代不明")+'年 · '+esc((r.item.g||[]).slice(0,3).join("・"))+'</small></div></div>').join("");
const pop=ranked.filter(x=>!main.some(m=>m.item.id===x.item.id)&&x.fit>=top.fit*.72&&x.item.popularity>0).sort((a,b)=>a.item.popularity-b.item.popularity||b.fit-a.fit)[0]||ranked.find(x=>!main.some(m=>m.item.id===x.item.id));
$("surpriseTitle").textContent=pop?.item.title||"今回は候補なし";$("surpriseExplain").textContent=pop?"回答との共通点がありながら、上位候補とは違う作品です。知らなかった作品との出会いになるかもしれません。":"作品データが増えると、意外な候補も見つけやすくなります。";
show("result");window.scrollTo({top:0,behavior:"smooth"})}
function esc(s){return String(s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function shareText(){return "私の好きなアニメ予想は『"+$("winner").textContent+"』！意外な好みは『"+$("surpriseTitle").textContent+"』でした。あなたの好みも当ててみて！\n"+location.href+"\n#好きなアニメ当てます"}
function makeImage(){const c=document.createElement("canvas");c.width=1200;c.height=630;const x=c.getContext("2d");x.fillStyle="#f5f4f0";x.fillRect(0,0,1200,630);x.fillStyle="#356b55";x.fillRect(0,0,18,630);x.fillStyle="#20231f";x.font="bold 34px sans-serif";x.fillText("あなたの好きなアニメ、当てます。",70,95);x.fillStyle="#6d736c";x.font="24px sans-serif";x.fillText("本命候補",70,175);x.fillStyle="#20231f";x.font="bold 58px sans-serif";x.fillText($("winner").textContent.slice(0,22),70,250);x.fillStyle="#356b55";x.font="bold 28px sans-serif";x.fillText("あなたの意外な好み",70,355);x.fillStyle="#20231f";x.font="bold 38px sans-serif";x.fillText($("surpriseTitle").textContent.slice(0,24),70,415);x.fillStyle="#6d736c";x.font="22px sans-serif";x.fillText("あなたも診断してみよう · "+location.host,70,550);x.strokeStyle="#d8ded7";x.lineWidth=3;x.strokeRect(45,35,1110,560);return c}
$("start").onclick=()=>{answers=[];step=0;show("quiz");render()};$("back").onclick=()=>{if(step>0){step--;render()}};$("next").onclick=()=>{if(step<questions.length-1){step++;render()}else predict()};$("again").onclick=()=>show("home");async function saveResultImage(){const blob=await new Promise(resolve=>makeImage().toBlob(resolve,"image/png"));if(!blob)return null;return new File([blob],"anime-taste-result.png",{type:"image/png"})} $("share").onclick=async()=>{try{const file=await saveResultImage();if(file&&navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:"私のアニメ好み診断結果",text:shareText()});return}}catch(e){if(e.name==="AbortError")return}window.open("https://twitter.com/intent/tweet?text="+encodeURIComponent(shareText()+"\n※結果画像も保存して添付できます"),"_blank","noopener")};$("saveImage").onclick=async()=>{const file=await saveResultImage();if(!file)return;const a=document.createElement("a");a.download=file.name;a.href=URL.createObjectURL(file);a.click();URL.revokeObjectURL(a.href)};
async function load(){try{const r=await fetch("anime-db.json",{cache:"no-store"});if(!r.ok)throw Error("database unavailable");db=await r.json();$("dbStatus").textContent=db.length.toLocaleString()+"作品";$("start").disabled=db.length===0}catch(e){$("dbStatus").textContent="作品データ未準備";$("start").disabled=true;$("start").textContent="作品データ準備中"}}
load();