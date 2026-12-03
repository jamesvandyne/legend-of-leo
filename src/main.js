import {SIZE} from './game/board';
import {createRoom,step,goodLeft,swordReady} from './game';
import {createClock} from './app/clock';
import {generateRoom,kanjiReading,multiples,sums,oneOf} from './content';
import {inline,stacked} from './text';
import {strings} from './text/strings';
const fox='<svg viewBox="0 0 20 20"><path d="M6 10L2 19H14L12 10Z" fill="#c0392b"/><path d="M6 12H12V18H6Z" fill="#2f5fa8"/><path d="M6 15H12V16H6Z" fill="#6b4423"/><path d="M6 18H8V20H6zM10 18H12V20H10z" fill="#4a2f1b"/><path d="M3 1L7 4H11L15 1V8L9 13L3 8Z" fill="#ee8a2e"/><path d="M5 9L9 13L13 9L9 10Z" fill="#fff"/><path d="M6 7h1.5v1.5H6zM10.5 7H12v1.5h-1.5z" fill="#222"/><g class="sword"><path class="blade" d="M16 2L17.5 0L19 2V12H16Z" fill="#e8eef5" stroke="#44505c" stroke-width=".6"/><path d="M14.5 12h6v1.5h-6z" fill="#e0b030"/><path d="M16.7 13.5h1.6V17h-1.6z" fill="#6b4423"/><circle cx="17" cy="14" r="1.6" fill="#ee8a2e"/></g></svg>';
const blob='<svg viewBox="0 0 10 10"><path d="M1 9Q0 2 5 2T9 9Z" fill="#7a4bb5"/><path d="M3 5h1.3v1.6H3zM5.8 5h1.3v1.6H5.8z" fill="#fff"/></svg>';
const $=id=>document.getElementById(id);
for(const el of document.querySelectorAll('[data-text]'))el.innerHTML=(el.dataset.layout==='stacked'?stacked:inline)(strings[el.dataset.text]);
let last,mode='k',wrong,state,swingT;
const clock=createClock();
const kinds={k:[kanjiReading,{grades:[1]}],m:[oneOf('math',[multiples,sums]),undefined]};
const cellsEl=[...Array(SIZE)].map((_,i)=>{const b=document.createElement('button');b.onclick=()=>tap(i);$('grid').append(b);return b});
function start(){
 clearTimeout(swingT);cellsEl.forEach(b=>b.classList.remove('swing'));
 $('mk').setAttribute('aria-pressed',mode==='k');$('mm').setAttribute('aria-pressed',mode==='m');
 const [kind,options]=kinds[mode],room=generateRoom(kind,options,Math.random,SIZE,last);
 last=room.key;wrong=room.explainWrong;$('rule').innerHTML=stacked(room.rule);
 $('grid').className=mode;
 state=createRoom(room,clock.now());
 say(strings.ready);draw();
}
const say=(...messages)=>$('msg').innerHTML=inline(...messages);
function draw(){
 const {cells,player:p,monster:m,hearts,streak,config}=state,full=swordReady(state);
 cellsEl.forEach((b,i)=>{if(b.classList.contains('swing')&&i===p&&b.querySelector('.sword'))return;b.innerHTML=(cells[i]||'')+(i===p?fox:'')+(i===m?blob:'');if(i===p&&cells[i])b.innerHTML=cells[i]+fox.replace('<svg','<svg style="opacity:.45"');b.setAttribute('aria-label',(cells[i]||'empty')+(i===p?', you':'')+(i===m?', monster':''))});
 $('grid').classList.toggle('glow',full);
 $('hud').innerHTML='❤️'.repeat(hearts)+'🖤'.repeat(config.hearts-hearts)+`　⚔️ <span class="gauge${full?' full':''}" role="meter" aria-label="Sword power" aria-valuemin="0" aria-valuemax="${config.swordStreak}" aria-valuenow="${streak}">${[...Array(config.swordStreak).keys()].map(i=>`<i${i<streak?' class="on"':''}></i>`).join('')}</span>　${inline(strings.left)}: ${goodLeft(state)}`;
}
// The message for one step's events, or null to keep the current one.
function message(events){
 let t=null;
 for(const e of events)switch(e.type){
  case 'munchGood':t=[e.streak<state.config.swordStreak?strings.yum:strings.swordGlowing];break;
  case 'roomClear':t=[strings.roomClear];break;
  case 'munchBad':t=[wrong(e.cell)];break;
  case 'caught':t=[strings.caught];break;
  case 'swing':t=[strings.swing];break;
  case 'gameOver':t=[...t,strings.gameOver];break;
 }
 return t;
}
function dispatch(action){
 const from=state.player,r=step(state,action,clock.now(),Math.random);
 if(r.state===state)return;
 state=r.state;
 if(state.player!==from)cellsEl[from].classList.remove('swing');
 if(r.events.some(e=>e.type==='swing'))swing();
 const t=message(r.events);if(t!==null)say(...t);
 draw();
}
function swing(){const b=cellsEl[state.player];b.classList.add('swing');clearTimeout(swingT);swingT=setTimeout(()=>{b.classList.remove('swing');draw()},600)}
const munch=()=>dispatch({type:'munch'});
// Tapping a square walks there; tapping your own square stops walking and munches.
function tap(i){if(state.over)return say(strings.pressNewRoom);const own=i===state.player;dispatch({type:'walkTo',cell:i});if(own)munch()}
addEventListener('keydown',e=>{
 const d={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'}[e.key];
 if(d!==undefined){e.preventDefault();dispatch({type:'move',dir:d})}
 else if(e.key===' '){e.preventDefault();munch()}
});
for(const [id,v] of [['mk','k'],['mm','m']])$(id).onclick=e=>{e.target.blur();mode=v;last=null;start()};
$('eat').onclick=munch;$('new').onclick=e=>{e.target.blur();start()};
start();
clock.start(()=>dispatch({type:'tick'}));
