const $=id=>document.getElementById(id);
const questions=[
{q:"どんな世界観に惹かれる？",a:["現実に近い日常・街","自然や田舎、旅先","未来・宇宙・ロボット","魔法・異世界・幻想世界","歴史・昔の時代","何でもあり！"]},
{q:"作品で一番大切にするのは？",a:["キャラクターの魅力","ストーリーの面白さ","世界観や設定の深さ","映像・作画の美しさ","音楽・主題歌","作品全体の雰囲気"]},
{q:"好きな物語のテンポは？",a:["ゆったり穏やか","ほどよいテンポ","展開が速く刺激的","重厚でじっくり"]},
{q:"観終わったあと、どんな気持ちになりたい？",a:["癒やされたい・ほっこり","笑って元気になりたい","感動して泣きたい","興奮・爽快感がほしい","余韻に浸りたい・考察したい"]},
{q:"特に好きなテーマは？",a:["友情・青春・成長","恋愛・人間関係","冒険・旅・発見","戦争・政治・歴史","音楽・部活・仕事","謎解き・心理戦","日常の小さな幸せ"]},
{q:"好きなキャラクターのタイプは？",a:["明るく元気","クールで寡黙","優しく穏やか","個性的で面白い","強くて頼もしい","不器用で成長していく"]},
{q:"アニメの年代は？",a:["最近の作品が好き","2010年代が好き","2000年代以前が好き","年代は気にしない"]}
];
let db=[],answers=[],step=0,results=[];
const genreMap={"日常・ほのぼの":["Slice of Life","Iyashikei"],"コメディ・ギャグ":["Comedy"],"青春・学園":["School","Coming of Age"],"恋愛":["Romance"],"SF・ロボット":["Sci-Fi","Mecha","Space"],"ファンタジー":["Fantasy","Magic","Supernatural"],"バトル・アクション":["Action"],"ミステリー・サスペンス":["Mystery","Psychological","Thriller"],"スポーツ":["Sports"],"歴史・時代劇":["Historical"],"音楽":["Music"],"冒険":["Adventure"]};
function show(id){["home","quiz","result"].forEach(x=>$(x).classList.toggle("hidden",x!==id))}
function render(){const q=questions[step];$("step").textContent="QUESTION "+(step+1)+" / "+questions.length;$("bar").style.width=((step+1)/questions.length*100)+"%";$("question").textContent=q.q;$("hint").textContent="一番近いものを選んでね。";$("options").innerHTML="";q.a.forEach(v=>{const b=document.createElement("button");b.className="choice"+(answers[step]===v?" selected":"");b.textContent=v;b.onclick=()=>{answers[step]=v;render()};$("options").appendChild(b)});$("back").disabled=step===0;$("back").style.opacity=step===0?".35":"1";$("next").disabled=!answers[step];$("next").textContent=step===questions.length-1?"推理する ✦":"次へ →"}
function score(a){let s=0;const g=a.genres||[],t=(a.tags||[]).map(x=>x.name),genres=Object.entries(genreMap).filter(([k,v])=>v.some(x=>g.includes(x)||t.includes(x))).map(x=>x[0]),ans=answers;
const has=(...xs)=>xs.some(x=>genres.includes(x)||g.includes(x)||t.includes(x));
if(ans[0]==="現実に近い日常・街"&&has("日常・ほのぼの","青春・学園","恋愛"))s+=4;
if(ans[0]==="自然や田舎、旅先"&&has("日常・ほのぼの","冒険","ファンタジー"))s+=4;
if(ans[0]==="未来・宇宙・ロボット"&&has("SF・ロボット"))s+=5;
if(ans[0]==="魔法・異世界・幻想世界"&&has("ファンタジー"))s+=5;
if(ans[0]==="歴史・昔の時代"&&has("歴史・時代劇"))s+=5;
const focus={"キャラクターの魅力":["Character Development","Ensemble Cast"],"ストーリーの面白さ":["Drama","Mystery"],"世界観や設定の深さ":["Worldbuilding","Politics","Space"],"映像・作画の美しさ":["Visual Arts"],"音楽・主題歌":["Music"],"作品全体の雰囲気":["Iyashikei","Atmospheric"]};if((focus[ans[1]]||[]).some(x=>t.includes(x)))s+=3;
if(ans[2]==="ゆったり穏やか"&&t.some(x=>["Iyashikei","Slow Life"].includes(x)))s+=3;
if(ans[2]==="展開が速く刺激的"&&t.some(x=>["Survival","Battle Royale","High Stakes Game"].includes(x)))s+=3;
if(ans[2]==="重厚でじっくり"&&t.some(x=>["Psychological","Drama","Politics"].includes(x)))s+=3;
if(ans[3]==="癒やされたい・ほっこり"&&has("日常・ほのぼの"))s+=4;
if(ans[3]==="笑って元気になりたい"&&has("コメディ・ギャグ"))s+=4;
if(ans[3]==="感動して泣きたい"&&g.includes("Drama"))s+=3;
if(ans[3]==="興奮・爽快感がほしい"&&g.includes("Action"))s+=3;
if(ans[3]==="余韻に浸りたい・考察したい"&&t.some(x=>["Psychological","Philosophy","Mystery"].includes(x)))s+=3;
const theme={"友情・青春・成長":["青春・学園","Sports"],"恋愛・人間関係":["恋愛","Romance","Drama"],"冒険・旅・発見":["冒険","Adventure"],"戦争・政治・歴史":["歴史・時代劇","War","Politics"],"音楽・部活・仕事":["音楽","Music","Work"],"謎解き・心理戦":["ミステリー・サスペンス","Mystery","Psychological"],"日常の小さな幸せ":["日常・ほのぼの","Slice of Life"]};if((theme[ans[4]]||[]).some(x=>genres.includes(x)||g.includes(x)||t.includes(x)))s+=4;
const chars={"明るく元気":["Comedy"],"クールで寡黙":["Kuudere","Stoic"],"優しく穏やか":["Iyashikei"],"個性的で面白い":["Ensemble Cast","Comedy"],"強くて頼もしい":["Strong Male Lead","Strong Female Lead"],"不器用で成長していく":["Coming of Age","Character Development"]};if((chars[ans[5]]||[]).some(x=>t.includes(x)))s+=2;
const y=a.year||0;if(ans[6]==="最近の作品が好き"&&y>=2020)s+=2;if(ans[6]==="2010年代が好き"&&y>=2010&&y<2020)s+=2;if(ans[6]==="2000年代以前が好き"&&y>0&&y<2010)s+=2;if(ans[6]==="年代は気にしない")s++;
return {a,s,genres}}
function predict(){results=db.map(score).sort((x,y)=>y.s-x.s).slice(0,3);const top=results[0];$("winner").textContent=top?.a.title||"候補を見つけられませんでした";$("explain").textContent=top?"あなたの回答と作品のジャンル・テーマ・雰囲気の一致度から推理しました。":"作品データを読み込めませんでした。";$("candidates").innerHTML=results.slice(1).map((r,i)=>'<div class="candidate"><span class="rank">'+(i+2)+'位</span><div><strong>'+esc(r.a.title)+'</strong><small>'+(r.a.year||"年代不明")+'年 ・ '+r.genres.slice(0,3).join("／")+'</small></div></div>').join("");show("result");window.scrollTo({top:0,behavior:"smooth"})}
function esc(s){return String(s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
$("start").onclick=()=>{answers=[];step=0;show("quiz");render()};$("back").onclick=()=>{if(step>0){step--;render()}};$("next").onclick=()=>{if(step<questions.length-1){step++;render()}else predict()};$("again").onclick=()=>show("home");$("share").onclick=()=>{const text="私の好きなアニメ予想は「"+(results[0]?.a.title||"")+"」！"+(results[1]?" 次点："+results.slice(1).map(x=>x.a.title).join("／"):"")+"\nあなたの好きなアニメも当ててみよう！\n"+location.href+"\n#アニメ診断 #ANIMEMATCH";location.href="https://twitter.com/intent/tweet?text="+encodeURIComponent(text)};
async function load(){try{const r=await fetch("anime-db.json",{cache:"no-store"});if(!r.ok)throw Error();db=await r.json();$("dbStatus").textContent=db.length.toLocaleString()+"作品を収録"}catch(e){$("dbStatus").textContent="作品データ準備中"}}load();