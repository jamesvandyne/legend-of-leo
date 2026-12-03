const rooms={"か":"日火花下","し":"四子","き":"木気","せい":"正生青","しょう":"小正生","こう":"口校","ひ":"日火"};
const others=[..."一右雨円王音貝学休玉金空月犬見五左三山車手十出森人水夕石赤千川先早草足村大男竹中虫町天田土二年白八百文本名立力林六七入"];
const fox='<svg viewBox="0 0 20 20"><path d="M6 10L2 19H14L12 10Z" fill="#c0392b"/><path d="M6 12H12V18H6Z" fill="#2f5fa8"/><path d="M6 15H12V16H6Z" fill="#6b4423"/><path d="M6 18H8V20H6zM10 18H12V20H10z" fill="#4a2f1b"/><path d="M3 1L7 4H11L15 1V8L9 13L3 8Z" fill="#ee8a2e"/><path d="M5 9L9 13L13 9L9 10Z" fill="#fff"/><path d="M6 7h1.5v1.5H6zM10.5 7H12v1.5h-1.5z" fill="#222"/><g class="sword"><path class="blade" d="M16 2L17.5 0L19 2V12H16Z" fill="#e8eef5" stroke="#44505c" stroke-width=".6"/><path d="M14.5 12h6v1.5h-6z" fill="#e0b030"/><path d="M16.7 13.5h1.6V17h-1.6z" fill="#6b4423"/><circle cx="17" cy="14" r="1.6" fill="#ee8a2e"/></g></svg>';
const blob='<svg viewBox="0 0 10 10"><path d="M1 9Q0 2 5 2T9 9Z" fill="#7a4bb5"/><path d="M3 5h1.3v1.6H3zM5.8 5h1.3v1.6H5.8z" fill="#fff"/></svg>';
const $=id=>document.getElementById(id),rand=a=>a[Math.random()*a.length|0];
let cells,key,p,m,hearts,over,safe,last,mode='k',isGood,wrong;
const int=(a,b)=>a+(Math.random()*(b-a+1)|0);
function mathRoom(){
 let k,good,bad;
 do{
  if(Math.random()<.5){const n=int(2,9);k='x'+n;
   isGood=c=>+c%n===0;good=()=>String(n*int(1,9));bad=()=>{let v;do v=int(1,9*n);while(v%n===0);return String(v)};
   $('rule').innerHTML=`Munch the multiples of ${n}<br>${n}の<ruby>倍数<rt>ばいすう</rt></ruby>を<ruby>全部<rt>ぜんぶ</rt></ruby><ruby>食<rt>た</rt></ruby>べよう！`;
   wrong=c=>`Oops! ${c} is not a multiple of ${n}. / ざんねん！${c}は ${n}の<ruby>倍数<rt>ばいすう</rt></ruby>ではないよ。`;
  }else{const t=int(6,15);k='+'+t;
   const sum=c=>c.split('+').reduce((a,b)=>a+ +b,0),make=v=>{const a=int(1,v-1);return a+'+'+(v-a)};
   isGood=c=>sum(c)===t;good=()=>make(t);bad=()=>{let v;do v=int(t-3,t+3);while(v===t);return make(v)};
   $('rule').innerHTML=`Munch every sum that makes ${t}<br><ruby>答<rt>こた</rt></ruby>えが${t}になる<ruby>足<rt>た</rt></ruby>し<ruby>算<rt>ざん</rt></ruby>を<ruby>全部<rt>ぜんぶ</rt></ruby><ruby>食<rt>た</rt></ruby>べよう！`;
   wrong=c=>`Oops! ${c} = ${sum(c)}, not ${t}. / ざんねん！${c}は ${sum(c)}だよ。`;
  }
 }while(k===last);
 last=k;return[good,bad];
}
function kanjiRoom(){
 let k;do k=rand(Object.keys(rooms));while(k===last);last=key=k;
 isGood=c=>rooms[key].includes(c);
 $('rule').innerHTML=`Munch every kanji read 「${key}」<br>「${key}」と<ruby>読<rt>よ</rt></ruby>む<ruby>漢字<rt>かんじ</rt></ruby>を<ruby>全部<rt>ぜんぶ</rt></ruby><ruby>食<rt>た</rt></ruby>べよう！`;
 wrong=c=>`Oops! ${c} is not read ${key}. / ざんねん！「${c}」は「${key}」と<ruby>読<rt>よ</rt></ruby>まないよ。`;
 return[()=>rand([...rooms[key]]),()=>rand(others)];
}
const cellsEl=[...Array(30)].map((_,i)=>{const b=document.createElement('button');b.onclick=()=>tap(i);$('grid').append(b);return b});
function start(){
 clearInterval(walk);streak=0;dizzy=0;clearTimeout(swingT);cellsEl.forEach(b=>b.classList.remove('swing'));
 $('mk').setAttribute('aria-pressed',mode==='k');$('mm').setAttribute('aria-pressed',mode==='m');
 const [yes,no]=mode==='k'?kanjiRoom():mathRoom();
 const good=new Set;while(good.size<8)good.add(Math.random()*30|0);
 cells=cellsEl.map((_,i)=>good.has(i)?yes():no());
 $('grid').className=mode;
 p=0;m=29;hearts=3;over=false;safe=0;
 say('Ready? / じゅんびはいい？');draw();
}
const say=t=>$('msg').innerHTML=t;
const left=()=>cells.filter(c=>c&&isGood(c)).length;
function draw(){
 cellsEl.forEach((b,i)=>{if(b.classList.contains('swing')&&i===p&&b.querySelector('.sword'))return;b.innerHTML=(cells[i]||'')+(i===p?fox:'')+(i===m?blob:'');if(i===p&&cells[i])b.innerHTML=cells[i]+fox.replace('<svg','<svg style="opacity:.45"');b.setAttribute('aria-label',(cells[i]||'empty')+(i===p?', you':'')+(i===m?', monster':''))});
 $('grid').classList.toggle('glow',streak>=3);
 $('hud').innerHTML='❤️'.repeat(hearts)+'🖤'.repeat(3-hearts)+`　⚔️ <span class="gauge${streak>=3?' full':''}" role="meter" aria-label="Sword power" aria-valuemin="0" aria-valuemax="3" aria-valuenow="${streak}">${[0,1,2].map(i=>`<i${i<streak?' class="on"':''}></i>`).join('')}</span>　Left / <ruby>残<rt>のこ</rt></ruby>り: ${left()}`;
}
function end(t){over=true;say(t)}
function hurt(t){hearts--;if(!hearts)end(t+' Game over. / ゲームオーバー');else say(t)}
function swing(){stopWalk();const b=cellsEl[p];b.classList.add('swing');clearTimeout(swingT);swingT=setTimeout(()=>{b.classList.remove('swing');draw()},600)}
const far=()=>[0,5,24,29].sort((a,b)=>dist(b,p)-dist(a,p))[0];
function caught(){if(over||p!==m||Date.now()<dizzy)return;
 if(streak>=3){streak=0;dizzy=Date.now()+3000;m=far();swing();say('Swing! The monster is dizzy. / えいっ！モンスターは<ruby>目<rt>め</rt></ruby>を<ruby>回<rt>まわ</rt></ruby>しているよ。');return}
 if(Date.now()>safe){stopWalk();safe=Date.now()+2000;m=far();hurt('A monster got you! / モンスターにつかまった！')}}
const dist=(a,b)=>Math.abs(a%6-b%6)+Math.abs((a/6|0)-(b/6|0));
const near=i=>[i-6,i+6,i%6?i-1:-1,i%6<5?i+1:-1].filter(n=>n>=0&&n<30);
function move(n){if(over||n==null)return;cellsEl[p].classList.remove('swing');p=n;caught();draw()}
function munch(){
 const c=cells[p];if(over||!c)return;cells[p]='';
 if(isGood(c)){streak=Math.min(3,streak+1);if(!left())end('Room clear! / クリア！');else say(streak<3?'Yum! / おいしい！':'Your sword is glowing! / <ruby>剣<rt>けん</rt></ruby>が<ruby>光<rt>ひか</rt></ruby>っているよ！')}
 else{streak=0;hurt(wrong(c))}
 draw();
}
let walk,streak=0,dizzy=0,swingT;
const stopWalk=()=>{clearInterval(walk);walk=null};
function tap(i){stopWalk();if(over)return say('Press New room. / 「<ruby>新<rt>あたら</rt></ruby>しい<ruby>部屋<rt>へや</rt></ruby>」をおしてね。');if(i===p)return munch();
 const step=()=>{move(near(p).sort((a,b)=>dist(a,i)-dist(b,i))[0]);if(p===i||over)stopWalk()};
 walk=0;step();if(walk===0)walk=setInterval(step,180)}
addEventListener('keydown',e=>{
 const d={ArrowUp:p-6,ArrowDown:p+6,ArrowLeft:p%6?p-1:-1,ArrowRight:p%6<5?p+1:-1}[e.key];
 if(d!==undefined){e.preventDefault();if(near(p).includes(d))move(d)}
 else if(e.key===' '){e.preventDefault();munch()}
});
for(const [id,v] of [['mk','k'],['mm','m']])$(id).onclick=e=>{e.target.blur();mode=v;last=null;start()};
$('eat').onclick=munch;$('new').onclick=e=>{e.target.blur();start()};
setInterval(()=>{if(over||document.hidden)return;if(Date.now()<dizzy)return;const n=near(m);m=Math.random()<.6?n.sort((a,b)=>dist(a,p)-dist(b,p))[0]:rand(n);caught();draw()},1600);
start();
