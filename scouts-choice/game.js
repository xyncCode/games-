'use strict';
/* =====================================================================
   SCOUT'S CHOICE  -  a Big Drama House browser game.
   An original reality-show parody: every housemate starts with 2 lives,
   the Twist Room can take or give a life, the Dark Room jail,
   captaincy immunity, Ticket to Finale, Weekend Verdict.
   Goal: survive 10 weeks, keep Kahani's trust, and in the Grand Finale
   choose KAHANI to win. Choose HATE and you fail.
   ===================================================================== */
const cv=document.getElementById('c'),ctx=cv.getContext('2d');
const W=960,H=540;let K=1;
function fit(){const s=Math.min(innerWidth/W,innerHeight/H);K=Math.min(2.5,Math.max(1,s*(window.devicePixelRatio||1)));cv.width=Math.round(W*K);cv.height=Math.round(H*K);cv.style.width=W*s+'px';cv.style.height=H*s+'px';cv.style.left=(innerWidth-W*s)/2+'px';cv.style.top=(innerHeight-H*s)/2+'px';}
addEventListener('resize',fit);fit();

/* ---------- helpers ---------- */
const GOLD='#f5c542',PINK='#ff4f9a',TEAL='#2ee6d6',RED='#ff3b4e',GREEN='#3ddc84',FONT='"Trebuchet MS","Segoe UI",Arial,sans-serif';
const rand=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
function rr(x,y,w,h,r){ctx.beginPath();if(ctx.roundRect){ctx.roundRect(x,y,w,h,r);return;}r=Math.min(r,w/2,h/2);ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function txt(s,x,y,size=20,col='#fff',al='left',wt='700',sh=true){ctx.font=`${wt} ${size}px ${FONT}`;ctx.textAlign=al;ctx.textBaseline='middle';if(sh){ctx.fillStyle='rgba(0,0,0,.65)';ctx.fillText(s,x+2,y+2);}ctx.fillStyle=col;ctx.fillText(s,x,y);}
function wrapLines(s,maxW){const out=[];for(const para of String(s).split('\n')){let line='';for(const w of para.split(' ')){const t=line?line+' '+w:w;if(ctx.measureText(t).width>maxW&&line){out.push(line);line=w;}else line=t;}out.push(line);}return out;}
function wtxt(s,x,y,maxW,lh,size,col,al='left',wt='600'){ctx.font=`${wt} ${size}px ${FONT}`;const L=wrapLines(s,maxW);L.forEach((l,i)=>txt(l,x,y+i*lh,size,col,al,wt));return L.length;}
function panel(x,y,w,h,o={}){rr(x,y,w,h,o.r||14);ctx.fillStyle=o.fill||'rgba(14,6,30,.9)';ctx.fill();ctx.lineWidth=o.lw||3;ctx.strokeStyle=o.stroke||GOLD;ctx.stroke();}
function bigTitle(s,x,y,size){ctx.font=`900 ${size}px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=size/8;ctx.strokeStyle='#2a0b4d';ctx.strokeText(s,x,y);const g=ctx.createLinearGradient(0,y-size/2,0,y+size/2);g.addColorStop(0,'#fff3b0');g.addColorStop(.5,GOLD);g.addColorStop(1,'#b8860b');ctx.fillStyle=g;ctx.fillText(s,x,y);}
function bar(x,y,w,h,f,col){rr(x,y,w,h,h/2);ctx.fillStyle='rgba(255,255,255,.12)';ctx.fill();if(f>0){ctx.save();rr(x,y,w,h,h/2);ctx.clip();ctx.fillStyle=col;ctx.fillRect(x,y,w*clamp(f,0,1),h);ctx.restore();}rr(x,y,w,h,h/2);ctx.lineWidth=1.5;ctx.strokeStyle='rgba(245,197,66,.8)';ctx.stroke();}
function heart(x,y,r,col,letter,glow){ctx.save();if(glow){ctx.shadowColor=col;ctx.shadowBlur=glow;}ctx.beginPath();ctx.moveTo(x,y+r*.9);ctx.bezierCurveTo(x-r*1.7,y-r*.1,x-r*.9,y-r*1.15,x,y-r*.45);ctx.bezierCurveTo(x+r*.9,y-r*1.15,x+r*1.7,y-r*.1,x,y+r*.9);ctx.fillStyle=col;ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='rgba(255,255,255,.85)';ctx.stroke();ctx.restore();if(letter)txt(letter,x,y,r*.95,'#fff','center','900',false);}
function star(x,y,r,col){ctx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rad=i%2?r*.45:r;ctx.lineTo(x+Math.cos(a)*rad,y+Math.sin(a)*rad);}ctx.closePath();ctx.fillStyle=col;ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.stroke();}
function hash(s){let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))|0;return Math.abs(h);}

/* ---------- audio ---------- */
let AC=null,muted=false;
function beep(f,d=.1,type='square',v=.05,slide=0){if(muted)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.linearRampToValueAtTime(Math.max(30,f+slide),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d);}catch(e){}}
function ensureAC(){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();}catch(e){}}
/* tiny step-sequencer: original chiptune loop (A minor: Am-F-C-G) */
const MUS={mode:'house',next:0,step:0,noise:null};
const mf=m=>440*Math.pow(2,(m-69)/12);
const CHORDS=[[57,60,64],[53,57,60],[55,60,64],[55,59,62]],ROOTS=[45,41,48,43],ARP=[0,1,2,1,0,2,1,2];
function tone(f,t,d,type,v){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d+.02);}
function hat(t,v){if(!MUS.noise){const b=AC.createBuffer(1,AC.sampleRate*.05,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;MUS.noise=b;}const n=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();n.buffer=MUS.noise;f.type='highpass';f.frequency.value=7000;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.04);n.connect(f);f.connect(g);g.connect(AC.destination);n.start(t);}
function kick(t,v){const o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(40,t+.12);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.15);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+.16);}
function musicTick(){if(muted||!AC||AC.state!=='running'||MUS.mode==='off')return;const fin=MUS.mode==='finale',task=MUS.mode==='task',bpm=fin?138:task?124:108,sd=60/bpm/2;
 if(MUS.next<AC.currentTime)MUS.next=AC.currentTime+.05;
 while(MUS.next<AC.currentTime+.12){const st=MUS.step,t=MUS.next,bar=Math.floor(st/8)%4,i=st%8,ch=CHORDS[bar];
  tone(mf(ch[ARP[i]]+(fin&&i%2?12:0)+12),t,sd*.9,'square',.012);
  if(i%4===0)tone(mf(ROOTS[bar]),t,sd*3.6,'triangle',.05);else if(i===6)tone(mf(ROOTS[bar]+7),t,sd*1.6,'triangle',.035);
  if(i%4===0)kick(t,fin?.12:.08);if(i%2===1)hat(t,fin?.03:.018);
  if(fin&&i===0)tone(mf(ch[2]+24),t,sd*6,'sine',.02);
  MUS.next+=sd;MUS.step++;}}
const sfx={click(){beep(520,.07,'square',.04)},good(){beep(660,.1,'triangle',.07);setTimeout(()=>beep(880,.15,'triangle',.07),90)},bad(){beep(200,.3,'sawtooth',.07,-120)},hit(){beep(380,.06,'square',.05,120)},win(){[523,659,784,1046].forEach((f,i)=>setTimeout(()=>beep(f,.25,'triangle',.08),i*130))},tick(){beep(900,.04,'square',.03)}};

/* ---------- input ---------- */
const P={x:-99,y:-99,moved:0},keys={};
function pos(e){const r=cv.getBoundingClientRect();P.x=(e.clientX-r.left)*W/r.width;P.y=(e.clientY-r.top)*H/r.height;P.moved=performance.now();}
cv.addEventListener('pointermove',pos);
cv.addEventListener('pointerdown',e=>{e.preventDefault();P.down=true;pos(e);ensureAC();onClick(P.x,P.y);});
addEventListener('keydown',e=>{ensureAC();if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(e.code==='KeyM'){muted=!muted;toast(muted?'Sound OFF':'Sound ON','#fff');}keys[e.code]=true;if(e.repeat)return;if(ST[S]&&ST[S].key&&ST[S].key(e.code)===true)return;if(S!=='task'&&S!=='finale')kbButtons(e.code);});
function kbButtons(c){const live=ui.filter(b=>!b.dis);if(c==='Enter'||c==='Space'){const b=live.find(b=>/CONTINUE|START|ENTER|FACE|CONFIRM|PLAY AGAIN|TRY AGAIN|BACK/.test(b.label));if(b){sfx.click();b.fn(b);}return;}const m=/^(?:Digit|Numpad)([1-9])$/.exec(c);if(m){const b=live.filter(b=>!b.draw)[+m[1]-1];if(b){sfx.click();b.fn(b);}}}
addEventListener('keyup',e=>{keys[e.code]=false;});
addEventListener('pointerup',()=>{P.down=false;});addEventListener('pointercancel',()=>{P.down=false;});

/* ---------- data ---------- */
const HM=['Tanya','Irfan','Zaid','Simran','Champa','Vikram','MC Blaze','Rani','Riya','Bunty','Arjun','Sana','Pooja','Neelam','Karan','Dev'];
const DIFF={
 practice:{key:'practice',name:'CONTESTANT',sub:'Practice mode - learn the house',col:GREEN,lives:3,thrBase:14,thrStep:2,speed:.8,tVotes:45,boxGoal:7,cakeGoal:6,memBase:4,memLives:1,tTime:w=>9,trap:8,bad:14,badVotes:8,foe:4,decay:1,twistP:0,fspeed:.6,finT:[6,5,4],nLove:2,flee:0},
 hard:{key:'hard',name:'HOUSEMATE',sub:'Hard - for serious gamers',col:GOLD,lives:2,thrBase:26,thrStep:3.5,speed:1,tVotes:38,boxGoal:10,cakeGoal:8,memBase:5,memLives:0,tTime:w=>6.2-.2*w,trap:15,bad:22,badVotes:12,foe:4,decay:2,twistP:.5,fspeed:.9,finT:[4,3.5,3],nLove:3,flee:0},
 pro:{key:'pro',name:'PRO GAMER',sub:'Near impossible - only legends win',col:RED,lives:2,thrBase:35,thrStep:5,speed:1.15,tVotes:35,boxGoal:13,cakeGoal:10,memBase:6,memLives:0,tTime:w=>4.6-.2*w,trap:20,bad:28,badVotes:15,foe:3,decay:3,twistP:.85,fspeed:1.15,finT:[3.4,2.8,2.4],nLove:4,flee:1}
};
const TWISTS={fast:{n:'FAST FORWARD',d:'Everything runs 25% faster this week!'},double:{n:'DOUBLE TROUBLE',d:'+6 extra votes needed at the Weekend Verdict!'},mirror:{n:'MIRROR ROOM',d:'Movement controls are mirrored in tasks!'},dark:{n:'BLACKOUT',d:'The lights flicker. Keep your focus!'}};
const SCEN=[
{who:'Hate',say:'"Scout, my shoulders ache... one quick massage? We are like siblings, right?"',o:[['Sure - siblings do that!','trap'],['Sorry, Kahani is watching. Ask another housemate.','good'],['Quick one, then we talk about boundaries.','bad'],['Pretend to be fast asleep.','ok']]},
{who:'Hate',say:'"Let us share one plate tonight. Just us two, nobody else."',o:[['Sure, just us.','bad'],['Everyone eats together at the main table.','good'],['Only if we feed each other like buddies.','trap'],['Skip dinner and sulk.','ok']]},
{who:'The House',say:'"Scout, who matters more to you: Hate, or Kahani\'s trust?"',o:[['Both equally.','trap'],['Kahani. Always.','good'],['Hate is my game partner.','bad'],['No comment.','ok']]},
{who:'Hate',say:'"Come sit with me on the teapot throne, away from the cameras."',o:[['Okay, five minutes only.','bad'],['Talk loudly in the lounge instead, cameras on.','good'],['Only if it stays a secret.','trap'],['Ignore her completely.','ok']]},
{who:'Hate',say:'"A letter from Kahani? Do not read it now. Play with me!"',o:[['Read Kahani\'s letter right away.','good'],['Play with Hate first.','bad'],['Hide the letter to avoid drama.','trap'],['Read it tomorrow.','ok']]},
{who:'Hate',say:'"Wear this friendship band so everyone knows we are close."',o:[['Wear it proudly.','bad'],['Politely return it.','good'],['Wear it under the sleeve.','trap'],['Throw it in the shark pool.','ok']]},
{who:'Hate',say:'"Everyone is against me... please hug me."',o:[['Hug her tightly.','bad'],['Comfort her in words and call a friend to sit with her.','good'],['Walk away without a word.','ok'],['A quick hug, nobody will notice.','trap']]},
{who:'Host',say:'"Scout, in the finale, whose hand would you hold?"',o:[['Hate\'s. She kept me company.','bad'],['Kahani\'s. No doubt.','good'],['I will decide later.','trap'],['Dodge the question with a joke.','ok']]},
{who:'Hate',say:'"Pick me as your task partner, or I will nominate you!"',o:[['Pick Hate to stay safe.','bad'],['Pick Bunty and accept the risk.','good'],['Pick Hate, just for this task.','trap'],['Say nothing.','ok']]},
{who:'The House',say:'"Kahani\'s video message is ready. Where do you want to watch it?"',o:[['Alone in the Confession Room.','good'],['With Hate sitting beside me.','bad'],['Let Hate decide.','trap'],['With the whole house.','ok']]}
];
/* Week 7: Kahani enters as a guest */
const KVISIT={who:'Kahani',big:true,say:'"I only have a few minutes inside, Scout. Everyone outside is talking. Tell me honestly - where do I stand?"',o:[['"You come first. Hate is only a housemate in this game."','good'],['Spend the visit explaining game strategy.','ok'],['Call Hate over so she can explain too.','bad'],['Crack a joke and change the topic.','trap']]};
const FEM=['Tanya','Simran','Champa','Rani','Riya','Sana','Pooja','Neelam'];
const ANN=['that every housemate wears their mic at all times.','that nobody sleeps during the day.','that the Twist Room opens today. A life can be taken - or given.','that ration is earned, not given. Win the task!','that housemates speak only in Hindi in the house.','that the Dark Room jail is ready for rule-breakers.','that a special guest enters the house this week.','that the best performer becomes captain - and is safe.','that one housemate can earn the Ticket to Finale.','that the house prepares for its final week.'];
const RULES=['Always wear your mic.','No sleeping before lights-out.','No violence - ever.','Never discuss nominations.','Speak only in Hindi.','Do not leave without permission.'];
const TRIVIA=['Every housemate starts the season with 2 lives.','In the Twist Room a housemate can take - or give - a life.','The Dark Room is the house jail for rule-breakers.','The weekly captain is safe from nominations.','The Ticket to Finale is a direct pass to the last week.','Every morning in the house begins with a wake-up song.','The house has 104 cameras - and they never sleep.'];

/* ---------- game state ---------- */
let S='title',T=0,clock=0,ui=[],G=null,fx={shake:0,flash:0,fcol:'#fff'},toasts=[],parts=[];
const ST={};
const best=()=>{try{return +localStorage.getItem('bbsc_best_'+(G?G.D.key:'x'))||0}catch(e){return 0}};
function saveBest(k,w){try{const o=+localStorage.getItem('bbsc_best_'+k)||0;if(w>o)localStorage.setItem('bbsc_best_'+k,w);}catch(e){}CG.push();}
function bestOf(k){try{return +localStorage.getItem('bbsc_best_'+k)||0}catch(e){return 0}}
function toast(m,c='#fff'){toasts.push({m,c,t:2.4});}
function go(n,a){S=n;T=0;ui=[];MUS.mode=(n==='finale'||n==='finaleintro')?'finale':(n==='win'||n==='lose')?'off':n==='task'?'task':'house';if(ST[n].enter)ST[n].enter(a);}
function btn(x,y,w,h,label,fn,o={}){const b=Object.assign({x,y,w,h,label,fn,col:GOLD},o);ui.push(b);return b;}
const inside=(b,x,y)=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h;
function drawBtn(b){const hov=!b.dis&&inside(b,P.x,P.y);ctx.save();if(b.draw){b.draw(b,hov);ctx.restore();return;}if(hov){ctx.shadowColor=b.col;ctx.shadowBlur=20;}rr(b.x,b.y,b.w,b.h,12);ctx.fillStyle=b.dis?'rgba(60,60,70,.8)':hov?'rgba(70,30,130,.96)':'rgba(22,8,46,.94)';ctx.fill();ctx.lineWidth=hov?4:3;ctx.strokeStyle=b.dis?'#666':b.col;ctx.stroke();ctx.shadowBlur=0;const c=b.dis?'#999':'#fff';if(b.wrap){ctx.font=`700 ${b.size||15}px ${FONT}`;const L=wrapLines(b.label,b.w-24),lh=(b.size||15)+3,y0=b.y+b.h/2-(L.length-1)*lh/2;L.forEach((l,i)=>txt(l,b.x+b.w/2,y0+i*lh,b.size||15,c,'center','700',false));}else{txt(b.label,b.x+b.w/2,b.y+b.h/2-(b.sub?9:0),b.size||22,c,'center');if(b.sub)txt(b.sub,b.x+b.w/2,b.y+b.h/2+14,13,b.col,'center','600',false);}ctx.restore();}
const MUTE={x:W-46,y:H-46,w:34,h:34};
function onClick(x,y){if(inside(MUTE,x,y)){muted=!muted;toast(muted?'Sound OFF':'Sound ON','#fff');return;}for(let i=ui.length-1;i>=0;i--){const b=ui[i];if(!b.dis&&inside(b,x,y)){sfx.click();b.fn(b);return;}}if(ST[S].click)ST[S].click(x,y);}

function muteIcon(){const b=MUTE,hov=inside(b,P.x,P.y);rr(b.x,b.y,b.w,b.h,9);ctx.fillStyle=hov?'rgba(70,30,130,.95)':'rgba(10,4,24,.75)';ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle='rgba(245,197,66,.7)';ctx.stroke();const x=b.x+9,y=b.y+17;ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(x,y-4);ctx.lineTo(x+4,y-4);ctx.lineTo(x+9,y-9);ctx.lineTo(x+9,y+9);ctx.lineTo(x+4,y+4);ctx.lineTo(x,y+4);ctx.closePath();ctx.fill();ctx.strokeStyle=muted?RED:'#fff';ctx.lineWidth=2;ctx.beginPath();if(muted){ctx.moveTo(x+12,y-5);ctx.lineTo(x+19,y+5);ctx.moveTo(x+19,y-5);ctx.lineTo(x+12,y+5);}else{ctx.arc(x+10,y,5,-.9,.9);ctx.moveTo(x+14,y-8);ctx.arc(x+10,y,9,-.9,.9);}ctx.stroke();}
function eyeIcon(x,y,s){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.shadowColor=GOLD;ctx.shadowBlur=16;ctx.beginPath();ctx.arc(0,0,34,0,7);ctx.fillStyle=GOLD;ctx.fill();ctx.shadowBlur=0;ctx.beginPath();ctx.arc(0,0,27,0,7);ctx.fillStyle='#12051f';ctx.fill();const g=ctx.createRadialGradient(-5,-5,1,0,0,24);g.addColorStop(0,'#6a4aa8');g.addColorStop(1,'#0a0214');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,24,0,7);ctx.fill();const p=ctx.createRadialGradient(0,0,1,0,0,9);p.addColorStop(0,'#ff8ac0');p.addColorStop(1,'#7a0f3a');ctx.fillStyle=p;ctx.beginPath();ctx.arc(0,0,9,0,7);ctx.fill();ctx.fillStyle='rgba(255,255,255,.8)';ctx.beginPath();ctx.arc(-9,-10,4.5,0,7);ctx.fill();ctx.fillStyle='#ff2e4d';ctx.beginPath();ctx.arc(24,-24,5,0,7);ctx.fill();ctx.restore();}

/* ---------- difficulty helpers ---------- */
const dif=()=>G?clamp((G.week-1)/9,0,1):0;
const spd=()=>G.D.speed*(G.twist==='fast'?1.25:1);
const thr=()=>Math.max(5,G.D.thrBase+G.D.thrStep*G.week+(G.twist==='double'?6:0)+G.thrMod);

/* ---------- static background: the house ---------- */
const bgc=document.createElement('canvas');bgc.width=W*2;bgc.height=H*2;
(function(){const c=bgc.getContext('2d');c.scale(2,2);
 let g=c.createLinearGradient(0,0,0,260);g.addColorStop(0,'#12051f');g.addColorStop(1,'#46186f');c.fillStyle=g;c.fillRect(0,0,W,H);
 for(let i=0;i<8;i++){const x=i*120+10;c.fillStyle='rgba(255,255,255,.04)';c.fillRect(x,64,100,186);c.strokeStyle='rgba(245,197,66,.35)';c.lineWidth=2;c.strokeRect(x,64,100,186);}
 // floor checkerboard (perspective)
 const vy=200,N=9;for(let k=0;k<N;k++){const t0=.16*Math.pow(6.25,k/N),t1=.16*Math.pow(6.25,(k+1)/N),y0=vy+(H-vy)*t0,y1=vy+(H-vy)*t1;for(let i=-9;i<9;i++){c.beginPath();c.moveTo(480+i*80*t0,y0);c.lineTo(480+(i+1)*80*t0,y0);c.lineTo(480+(i+1)*80*t1,y1);c.lineTo(480+i*80*t1,y1);c.closePath();c.fillStyle=(i+k)&1?'#25134d':'#0f0a24';c.fill();}}
 g=c.createLinearGradient(0,250,0,H);g.addColorStop(0,'rgba(10,4,25,.75)');g.addColorStop(1,'rgba(10,4,25,0)');c.fillStyle=g;c.fillRect(0,250,W,H-250);
 c.fillStyle=GOLD;c.fillRect(0,250,W,5);c.fillStyle='rgba(245,197,66,.25)';c.fillRect(0,255,W,3);
 // house camera emblem
 c.save();c.translate(480,150);c.globalAlpha=.38;c.shadowColor=GOLD;c.shadowBlur=30;c.fillStyle=GOLD;c.beginPath();c.arc(0,0,62,0,7);c.fill();c.shadowBlur=0;c.fillStyle='#12051f';c.beginPath();c.arc(0,0,52,0,7);c.fill();let eg=c.createRadialGradient(-8,-8,2,0,0,48);eg.addColorStop(0,'#6a4aa8');eg.addColorStop(1,'#0a0214');c.fillStyle=eg;c.beginPath();c.arc(0,0,47,0,7);c.fill();c.strokeStyle='rgba(245,197,66,.35)';c.lineWidth=2;for(let i=0;i<6;i++){const a=i*Math.PI/3;c.beginPath();c.moveTo(Math.cos(a)*14,Math.sin(a)*14);c.lineTo(Math.cos(a+.9)*40,Math.sin(a+.9)*40);c.stroke();}let pg2=c.createRadialGradient(0,0,2,0,0,15);pg2.addColorStop(0,'#ff8ac0');pg2.addColorStop(1,'#7a0f3a');c.fillStyle=pg2;c.beginPath();c.arc(0,0,15,0,7);c.fill();c.fillStyle='rgba(255,255,255,.8)';c.beginPath();c.arc(-16,-18,7,0,7);c.fill();c.restore();
 // wall of fame frames
 [[190,95],[250,95],[690,95],[750,95],[810,95]].forEach(([x,y],i)=>{c.fillStyle='#2b1250';c.fillRect(x,y,48,62);c.strokeStyle=GOLD;c.lineWidth=3;c.strokeRect(x,y,48,62);c.fillStyle=['#e0507a','#4a8cff','#3ddc84','#f5c542','#b07cff'][i];c.beginPath();c.arc(x+24,y+26,10,0,7);c.fill();c.fillRect(x+10,y+38,28,18);});
 // giant teapot
 c.save();c.translate(95,205);c.lineWidth=4;c.strokeStyle=GOLD;c.fillStyle='#6b2fa0';c.beginPath();c.ellipse(0,0,64,46,0,0,7);c.fill();c.stroke();c.beginPath();c.moveTo(56,-8);c.quadraticCurveTo(110,-50,96,-70);c.quadraticCurveTo(80,-52,52,-26);c.fill();c.stroke();c.beginPath();c.arc(-66,0,24,Math.PI*.5,Math.PI*1.5);c.stroke();c.beginPath();c.ellipse(0,-44,34,11,0,0,7);c.fill();c.stroke();c.beginPath();c.arc(0,-60,9,0,7);c.fillStyle=GOLD;c.fill();c.restore();
 // shark pool
 c.save();let pg=c.createRadialGradient(830,306,10,830,306,125);pg.addColorStop(0,'#2ee6d6');pg.addColorStop(1,'#0b6b86');c.fillStyle=pg;c.beginPath();c.ellipse(830,306,125,22,0,0,7);c.fill();c.lineWidth=5;c.strokeStyle='#eafcff';c.stroke();c.restore();
 // lamps
 [[170,64],[400,40],[560,40],[790,64]].forEach(([x,y])=>{c.strokeStyle='#8a6d1c';c.lineWidth=2;c.beginPath();c.moveTo(x,0);c.lineTo(x,y);c.stroke();const lg=c.createRadialGradient(x,y,2,x,y,46);lg.addColorStop(0,'rgba(255,230,140,.95)');lg.addColorStop(.35,'rgba(255,200,80,.35)');lg.addColorStop(1,'rgba(255,200,80,0)');c.fillStyle=lg;c.fillRect(x-50,y-50,100,100);c.fillStyle='#ffe28a';c.beginPath();c.arc(x,y,9,0,7);c.fill();});
})();
const vig=document.createElement('canvas');vig.width=W*2;vig.height=H*2;
(function(){const c=vig.getContext('2d');c.scale(2,2);const g=c.createRadialGradient(W/2,H/2,H*.38,W/2,H/2,H*.95);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.65)');c.fillStyle=g;c.fillRect(0,0,W,H);c.fillStyle='rgba(0,0,0,.10)';for(let y=0;y<H;y+=3)c.fillRect(0,y,W,1);})();
function ambient(){
 ctx.save();ctx.globalCompositeOperation='lighter';
 for(let i=0;i<2;i++){const x0=(i?680:280)+200*Math.sin(clock*.6+i*2.3),sw=Math.sin(clock*.9+i)*70;const g=ctx.createLinearGradient(0,0,0,330);g.addColorStop(0,'rgba(255,230,160,.12)');g.addColorStop(1,'rgba(255,230,160,0)');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x0-6,0);ctx.lineTo(x0+6,0);ctx.lineTo(x0+110+sw,330);ctx.lineTo(x0-110+sw,330);ctx.fill();}
 const pg=.25+.2*Math.sin(clock*2);ctx.strokeStyle=`rgba(245,197,66,${pg})`;ctx.lineWidth=3;ctx.beginPath();ctx.arc(480,150,74+Math.sin(clock*2)*4,0,7);ctx.stroke();ctx.restore();
 const fx_=830+95*Math.sin(clock*.8),dir=Math.cos(clock*.8)>0?1:-1;ctx.fillStyle='#143a4d';ctx.beginPath();ctx.moveTo(fx_-14*dir,306);ctx.lineTo(fx_+4*dir,284);ctx.lineTo(fx_+16*dir,306);ctx.fill();ctx.strokeStyle='rgba(255,255,255,.6)';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(fx_,306,26,5,0,0,7);ctx.stroke();
}
function drawBG(){ctx.drawImage(bgc,0,0,W,H);ambient();}

/* ---------- characters ---------- */
const OL='rgba(22,8,34,.92)';
function person(x,y,s,o={}){
 const ph=o.ph||0,m=o.mood||'smile',skin=o.skin||'#f1c27d',hair=o.hair||'#241a14',shirt=o.shirt||'#4466ff',pose=o.pose,lg=o.long;
 ctx.save();ctx.translate(x,y);ctx.scale(s,s);
 const bob=o.bob===false?0:pose==='cheer'?-Math.abs(Math.sin(clock*6+ph))*7:Math.sin(clock*3+ph)*1.6;
 ctx.fillStyle='rgba(0,0,0,.38)';ctx.beginPath();ctx.ellipse(0,0,24,6,0,0,7);ctx.fill();
 ctx.translate(0,bob);ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle=OL;ctx.lineWidth=2;
 if(lg){ctx.fillStyle=hair;ctx.beginPath();ctx.moveTo(-18,-84);ctx.quadraticCurveTo(-25,-58,-18,-44);ctx.quadraticCurveTo(0,-40,18,-44);ctx.quadraticCurveTo(25,-58,18,-84);ctx.closePath();ctx.fill();ctx.stroke();}
 for(const sx of[-1,1]){rr(sx*7-5,-24,10,22,4);ctx.fillStyle=o.pants||'#1d1830';ctx.fill();ctx.stroke();ctx.beginPath();ctx.ellipse(sx*8.5,-2.5,7,3.8,0,0,7);ctx.fillStyle=o.shoe||'#f2f2f8';ctx.fill();ctx.stroke();}
 const sw=Math.sin(clock*2+ph)*.06;let aL=.2+sw,aR=-.2-sw;
 if(pose==='wave')aR=-2.5+Math.sin(clock*9)*.3;else if(pose==='cheer'){aL=2.6+Math.sin(clock*8)*.15;aR=-2.6-Math.sin(clock*8)*.15;}else if(m==='sad'){aL=.06;aR=-.06;}else if(pose==='point')aR=-1.5;
 const arm=(sx,a)=>{ctx.save();ctx.translate(sx*14,-57);ctx.rotate(a);rr(-4.5,0,9,25,4.5);ctx.fillStyle=o.suit||shirt;ctx.fill();ctx.fillStyle='rgba(0,0,0,.14)';ctx.fill();ctx.stroke();ctx.beginPath();ctx.arc(0,26,4.6,0,7);ctx.fillStyle=skin;ctx.fill();ctx.stroke();ctx.restore();};
 arm(-1,aL);
 const tor=()=>{ctx.beginPath();ctx.moveTo(-15,-61);ctx.quadraticCurveTo(0,-65,15,-61);ctx.lineTo(lg?18:14,-20);ctx.quadraticCurveTo(0,-16,lg?-18:-14,-20);ctx.closePath();};
 tor();ctx.fillStyle=o.suit||shirt;ctx.fill();
 if(o.suit){ctx.save();tor();ctx.clip();ctx.fillStyle='#f4f4f8';ctx.beginPath();ctx.moveTo(-6,-63);ctx.lineTo(6,-63);ctx.lineTo(0,-40);ctx.fill();ctx.fillStyle=o.tie||RED;ctx.beginPath();ctx.moveTo(-2,-60);ctx.lineTo(2,-60);ctx.lineTo(3,-44);ctx.lineTo(0,-40);ctx.lineTo(-3,-44);ctx.fill();ctx.restore();}
 else{ctx.beginPath();ctx.arc(0,-62,6,.15*Math.PI,.85*Math.PI);ctx.strokeStyle='rgba(0,0,0,.35)';ctx.stroke();ctx.strokeStyle=OL;}
 const gg=ctx.createLinearGradient(-16,0,16,0);gg.addColorStop(0,'rgba(255,255,255,.24)');gg.addColorStop(.45,'rgba(255,255,255,0)');gg.addColorStop(1,'rgba(0,0,0,.28)');tor();ctx.fillStyle=gg;ctx.fill();ctx.stroke();
 if(o.badge){ctx.beginPath();ctx.arc(0,-41,8,0,7);ctx.fillStyle=o.bcol||GOLD;ctx.fill();ctx.lineWidth=1.5;ctx.stroke();ctx.lineWidth=2;txt(o.badge,0,-40.5,11,'#222','center','900',false);}
 arm(1,aR);
 ctx.fillStyle=skin;rr(-4,-69,8,9,2);ctx.fill();
 for(const sx of[-1,1]){ctx.beginPath();ctx.arc(sx*15.5,-75,4,0,7);ctx.fillStyle=skin;ctx.fill();ctx.stroke();}
 ctx.beginPath();ctx.ellipse(0,-77,16,17,0,0,7);ctx.fillStyle=skin;ctx.fill();const hg=ctx.createRadialGradient(-5,-84,2,0,-77,21);hg.addColorStop(0,'rgba(255,255,255,.2)');hg.addColorStop(1,'rgba(0,0,0,.14)');ctx.fillStyle=hg;ctx.fill();ctx.stroke();
 const blink=((clock+ph*.37)%3.7)<.12;
 for(const sx of[-1,1]){const X=sx*6;
  if(blink||m==='closed'){ctx.beginPath();ctx.moveTo(X-3.5,-76);ctx.quadraticCurveTo(X,-74.3,X+3.5,-76);ctx.stroke();}
  else{ctx.beginPath();ctx.ellipse(X,-76,3.6,m==='shock'?5:4.3,0,0,7);ctx.fillStyle='#fff';ctx.fill();ctx.lineWidth=1.2;ctx.stroke();ctx.lineWidth=2;ctx.beginPath();ctx.arc(X+.3,-75.4,2.4,0,7);ctx.fillStyle=o.eye||'#3a2414';ctx.fill();ctx.beginPath();ctx.arc(X-.6,-76.6,.9,0,7);ctx.fillStyle='#fff';ctx.fill();
   if(lg){ctx.beginPath();ctx.moveTo(X+sx*3,-79.5);ctx.lineTo(X+sx*5.5,-81.5);ctx.stroke();}}
  const by=-83;ctx.beginPath();if(m==='angry'){ctx.moveTo(X+sx*4,by-2);ctx.lineTo(X-sx*3,by+1.5);}else if(m==='sad'){ctx.moveTo(X+sx*4,by+1);ctx.lineTo(X-sx*3,by-2);}else{ctx.moveTo(X+sx*4,by);ctx.quadraticCurveTo(X,by-2.4,X-sx*3.5,by);}ctx.strokeStyle=hair;ctx.lineWidth=2.2;ctx.stroke();ctx.strokeStyle=OL;ctx.lineWidth=2;}
 if(lg||m==='love'){ctx.fillStyle='rgba(255,90,130,.33)';for(const sx of[-1,1]){ctx.beginPath();ctx.ellipse(sx*10,-69.5,3.4,2,0,0,7);ctx.fill();}}
 if(o.beard){ctx.fillStyle=hair;ctx.globalAlpha=.85;ctx.beginPath();ctx.moveTo(-15,-74);ctx.quadraticCurveTo(-14,-60,0,-59);ctx.quadraticCurveTo(14,-60,15,-74);ctx.quadraticCurveTo(9,-66,0,-66);ctx.quadraticCurveTo(-9,-66,-15,-74);ctx.fill();ctx.globalAlpha=1;}
 const my=-67;ctx.lineWidth=1.8;ctx.beginPath();
 if(m==='smile'||m==='love'){ctx.moveTo(-5,my-1);ctx.quadraticCurveTo(0,my+6,5,my-1);ctx.closePath();ctx.fillStyle='#7a1f2b';ctx.fill();ctx.stroke();}
 else if(m==='sad'){ctx.moveTo(-4.5,my+2.5);ctx.quadraticCurveTo(0,my-2.5,4.5,my+2.5);ctx.stroke();}
 else if(m==='shock'){ctx.ellipse(0,my+1,2.8,3.8,0,0,7);ctx.fillStyle='#5a1020';ctx.fill();ctx.stroke();}
 else if(m==='angry'){ctx.moveTo(-4.5,my+1.5);ctx.quadraticCurveTo(0,my-1,4.5,my+1.5);ctx.stroke();}
 else{ctx.moveTo(-4,my);ctx.lineTo(4,my);ctx.stroke();}
 ctx.lineWidth=2;ctx.fillStyle=hair;ctx.beginPath();
 if(lg){ctx.moveTo(-17.5,-70);ctx.quadraticCurveTo(-20,-98,0,-97);ctx.quadraticCurveTo(20,-98,17.5,-70);ctx.quadraticCurveTo(14,-86,3,-89);ctx.quadraticCurveTo(-9,-85,-17.5,-70);}
 else{ctx.moveTo(-16.5,-76);ctx.quadraticCurveTo(-18,-98,0,-97);ctx.quadraticCurveTo(18,-98,16.5,-76);ctx.quadraticCurveTo(13,-87,5,-86);ctx.quadraticCurveTo(-2,-91,-8,-85);ctx.quadraticCurveTo(-13,-86,-16.5,-76);}
 ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='rgba(255,255,255,.2)';ctx.beginPath();ctx.ellipse(-6,-91,5,2,-.4,0,7);ctx.fill();
 if(o.cap){ctx.beginPath();ctx.moveTo(-17,-81);ctx.quadraticCurveTo(-18,-102,0,-102);ctx.quadraticCurveTo(18,-102,17,-81);ctx.closePath();ctx.fillStyle=o.cap;ctx.fill();ctx.fillStyle='rgba(255,255,255,.15)';ctx.fill();ctx.stroke();ctx.beginPath();ctx.ellipse(7,-81,19,4,0,0,7);ctx.fillStyle=o.cap;ctx.fill();ctx.stroke();ctx.beginPath();ctx.arc(0,-102,2.4,0,7);ctx.fillStyle=GOLD;ctx.fill();}
 if(o.headset){ctx.strokeStyle='#15151f';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,-78,20,Math.PI*1.08,Math.PI*1.92);ctx.stroke();ctx.lineWidth=2;ctx.strokeStyle=OL;rr(-23,-82,7,13,3);ctx.fillStyle='#ff2e4d';ctx.fill();ctx.stroke();rr(16,-82,7,13,3);ctx.fill();ctx.stroke();ctx.strokeStyle='#15151f';ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(-19,-70);ctx.quadraticCurveTo(-17,-62,-7,-64);ctx.stroke();ctx.beginPath();ctx.arc(-6.5,-64,2.2,0,7);ctx.fillStyle='#444';ctx.fill();ctx.strokeStyle=OL;}
 if(o.glasses){ctx.strokeStyle='#1a1010';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(-6,-76,5,0,7);ctx.moveTo(11,-76);ctx.arc(6,-76,5,0,7);ctx.moveTo(-1,-76);ctx.lineTo(1,-76);ctx.stroke();}
 if(o.earrings){for(const sx of[-1,1]){ctx.beginPath();ctx.arc(sx*15.5,-69,2.2,0,7);ctx.fillStyle=GOLD;ctx.fill();}}
 if(o.bindi){ctx.beginPath();ctx.arc(0,-84.5,1.6,0,7);ctx.fillStyle='#e0103a';ctx.fill();}
 if(o.crown){ctx.save();ctx.translate(0,-104);ctx.beginPath();ctx.moveTo(-12,6);ctx.lineTo(-13,-6);ctx.lineTo(-6,0);ctx.lineTo(0,-10);ctx.lineTo(6,0);ctx.lineTo(13,-6);ctx.lineTo(12,6);ctx.closePath();ctx.fillStyle=GOLD;ctx.fill();ctx.lineWidth=1.5;ctx.stroke();ctx.restore();}
 ctx.restore();
 if(o.name)txt(o.name,x,y+16*s,Math.max(11,12*s),o.ncol||'#fff','center','700');
}
const CH={
 scout:(o={})=>Object.assign({shirt:'#2b6cff',hair:'#241a14',cap:'#1a3fb0',headset:true,badge:'S',bcol:TEAL,pants:'#22263a'},o),
 kashvi:(o={})=>Object.assign({shirt:'#f5c542',hair:'#2a160c',long:true,badge:'K',bcol:'#fff',earrings:true,pants:'#3a2a5a'},o),
 love:(o={})=>Object.assign({shirt:'#ff4f9a',hair:'#4a1a2a',long:true,badge:'H',bcol:'#fff',pants:'#2a1830'},o),
 host:(o={})=>Object.assign({suit:'#1b1b2a',hair:'#141010',beard:true,skin:'#d9a066',shoe:'#111'},o),
 hm:(n,o={})=>{const h=hash(n),f=FEM.includes(n);return Object.assign({shirt:`hsl(${h%360},60%,50%)`,hair:['#241a14','#5a3a1a','#111','#7a2a1a'][h%4],skin:['#f1c27d','#c68642','#e0ac69','#d9a066'][(h>>3)%4],badge:n[0],bcol:'#fff',long:f,earrings:f&&h%2===0,bindi:f&&h%3===0,beard:!f&&h%3===0,glasses:h%5===0,ph:h%7},o);}
};
function speaker(who,x,y,s){if(who==='The House')eyeIcon(x,y-70*s,s*1.1);else if(who==='Hate')person(x,y,s,CH.love());else if(who==='Kahani')person(x,y,s,CH.kashvi({mood:'love'}));else person(x,y,s,CH.host());}

/* ---------- HUD ---------- */
function hud(){
 ctx.fillStyle='rgba(8,3,20,.94)';ctx.fillRect(0,0,W,56);ctx.fillStyle=GOLD;ctx.fillRect(0,56,W,3);
 rr(12,14,66,28,14);ctx.fillStyle=RED;ctx.fill();ctx.fillStyle=Math.sin(clock*5)>0?'#fff':'#ffb3b3';ctx.beginPath();ctx.arc(28,28,5,0,7);ctx.fill();txt('LIVE',40,28,14,'#fff','left','900',false);
 txt(`WEEK ${G.week}/10`,92,20,20,GOLD);if(G.captain||G.ticket){rr(92,32,96,16,8);ctx.fillStyle=G.ticket?'rgba(245,197,66,.9)':'rgba(46,230,214,.85)';ctx.fill();txt(G.ticket?'TICKET TO FINALE':'CAPTAIN - SAFE',140,40.5,9,'#1a0a2a','center','900',false);}else txt(G.D.name,92,40,12,G.D.col,'left','700',false);
 txt('LIVES',215,18,11,'#bbb','left','700',false);for(let i=0;i<Math.max(G.D.lives,G.lives);i++)heart(222+i*26,38,8,i<G.lives?RED:'#444');
 txt('KAHANI TRUST',335,18,11,'#bbb','left','700',false);bar(335,29,200,14,G.trust/100,G.trust<30?RED:GOLD);txt(Math.round(G.trust)+'%',540,36,12,'#fff','left','700',false);
 txt('WEEKEND VOTES  (need '+Math.ceil(thr())+')',590,18,11,'#bbb','left','700',false);bar(590,29,220,14,G.votes/100,TEAL);const mx=590+220*clamp(thr()/100,0,1);ctx.fillStyle=RED;ctx.fillRect(mx-2,25,4,22);
 txt('WARNINGS',850,18,11,'#bbb','left','700',false);for(let i=0;i<3;i++){rr(850+i*30,27,24,18,4);ctx.fillStyle=i<G.strikes?RED:'rgba(255,255,255,.15)';ctx.fill();if(i<G.strikes)txt('!',862+i*30,36,14,'#fff','center','900',false);}
}

/* ---------- game setup ---------- */
function newGame(k){const D=DIFF[k];G={D,week:1,lives:D.lives,trust:70,votes:40,carry:45,strikes:0,alive:HM.slice(),twist:null,thrMod:0,scen:shuffle(SCEN),tk:null,taskOrder:shuffle([0,1,2,3,4]).concat(shuffle([0,1,2,3,4])),nomList:[],noms:[],evicted:[],tdTotal:0,captain:false,ticket:false,lastT:null};}
function startWeek(){G.votes=Math.min(100,24+.35*G.carry);G.thrMod=0;G.twist=null;G.captain=false;G.lastT=null;if(G.week>=2&&Math.random()<G.D.twistP)G.twist=pick(Object.keys(TWISTS));G.tdTotal=0;go('weekcard');}

/* ---------- STATES ---------- */
ST.title={
 enter(){G=null;const d=[DIFF.practice,DIFF.hard,DIFF.pro];d.forEach((D,i)=>btn(300,196+i*62,360,54,D.name,()=>{newGame(D.key);go('intro');},{col:D.col,sub:D.sub,size:24}));btn(300,384,360,40,'HOW TO PLAY',()=>go('help'),{col:TEAL,size:18});},
 draw(){drawBG();bigTitle('BIG DRAMA HOUSE',480,50,56);bigTitle("SCOUT'S CHOICE",480,104,34);rr(392,132,176,30,15);ctx.fillStyle='rgba(10,4,24,.85)';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=PINK;ctx.stroke();txt('Kahani  or  Hate ?',480,147,18,PINK,'center','800',false);txt('SEASON 1  -  TWO LIVES EACH',480,178,12,TEAL,'center','800');
  const tv=TRIVIA[Math.floor(clock/5)%TRIVIA.length];rr(292,488,516,28,14);ctx.fillStyle='rgba(10,4,24,.85)';ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle='rgba(245,197,66,.5)';ctx.stroke();txt('DID YOU KNOW?  '+tv,550,502,11.5,'#ffe9a8','center','700',false);
  for(let i=0;i<3;i++){const D=[DIFF.practice,DIFF.hard,DIFF.pro][i];const b=bestOf(D.key);if(b)txt('best: week '+b,672,223+i*62,12,D.col,'left','700',false);}
  person(95,480,1.55,CH.kashvi({name:'KAHANI',ncol:GOLD,pose:'wave'}));person(215,496,1.7,CH.scout({name:'SCOUT',ncol:TEAL,ph:1}));person(850,480,1.55,CH.love({name:'HATE',ncol:PINK,ph:2}));
  txt('An original cartoon reality-show parody. All characters and events are fictional.',480,H-8,10,'#9a8bb8','center','600',false);}
};
ST.help={
 enter(){btn(380,470,200,48,'BACK',()=>go('title'),{col:TEAL});},
 draw(){drawBG();panel(60,30,840,430);txt('HOW TO PLAY',480,66,32,GOLD,'center');
  const L=['You are SCOUT, a gamer inside the Big Drama House. Kahani waits outside. Hate waits inside.',
  'Every week: NOMINATE 2 housemates > play a TASK > face HATE\'S TEMPTATION > Weekend Verdict vote.',
  'TASKS: Boxing Ring (click targets, never hit gold K hearts), Cake Tower (SPACE / click), Mission Ration (memory, keys 1-4), Wonderland Dodge (mouse / WASD), Dark Room Jailbreak (hit in the gold zone), Ticket to Finale (week 9 - keep the ticket in the spotlight).',
  'A near-perfect task (95%+) makes you CAPTAIN: immune at that Weekend Verdict. The Twist Room (weeks 3 and 6) lets you take or give a life. Wear your mic when the House asks!',
  'TEMPTATIONS: Hate tries to pull you close. Pick the choice that keeps Kahani\'s trust - you have seconds, buttons are shuffled, and "safe-sounding" traps exist!',
  'WEEKEND VOTE: reach the votes needed or lose a life. No lives left = evicted.',
  'Kahani\'s TRUST at 0 = she leaves. 3 House WARNINGS = ejected from the house.',
  'GRAND FINALE (after week 10): Kahani and Hate both appear. Click KAHANI 3 times while Hate\'s buttons try to block you. Choose Hate and you FAIL. Choose Kahani and you WIN.',
  'Keys: 1-4 pick choices, ENTER continues, M mutes sound.'];
  let y=112;for(const l of L){const n=wtxt(l,95,y,770,20,15,'#fff');y+=n*20+8;}}
};
ST.intro={
 enter(){btn(340,448,280,54,'ENTER THE HOUSE',()=>startWeek(),{size:24});},
 draw(){drawBG();panel(110,40,740,380);bigTitle('THE HOUSE CALLS',480,84,36);
  wtxt('Welcome, Scout! the Big Drama House has opened its doors - a teapot throne, a shark pool, 104 cameras and 16 rival housemates.',160,140,640,24,18,'#fff','left');
  wtxt('Kahani is cheering for you from outside. Hate is in the house, and she has plans for your heart.',160,225,640,24,18,'#ffd6e8','left');
  wtxt('Survive 10 weeks. Win the votes. Protect Kahani\'s trust. In the finale, choose KAHANI to win - choose HATE and you lose everything.',160,300,640,24,18,GOLD,'left');
  wtxt('Difficulty: '+G.D.name+' - '+G.D.sub,160,385,640,24,16,G.D.col,'left');
  person(80,520,1.15,CH.kashvi({pose:'wave'}));person(200,525,1.2,CH.scout());person(880,520,1.15,CH.love({ph:2}));}
};
ST.weekcard={
 enter(){btn(340,446,280,52,'CONTINUE',()=>go(G.week===3||G.week===6?'room2x':'nominate'),{size:24});if(T===0)setTimeout(()=>{if(S==='weekcard'&&!muted&&AC)[659,784,880,784,988].forEach((f,i)=>setTimeout(()=>beep(f,.16,'triangle',.05),i*140));},250);},
 draw(){drawBG();panel(130,62,700,372);const day=(G.week-1)*7+1;
  for(let i=0;i<3;i++){const nx=300+i*180+Math.sin(clock*3+i)*6,ny=88+Math.sin(clock*4+i*1.7)*4;txt(i%2?'\u266A':'\u266B',nx,ny,18,TEAL,'center','900',false);}
  txt('DAY '+day+'  -  WAKE-UP SONG!  Good morning, housemates!',480,88,15,TEAL,'center','800');
  bigTitle('WEEK '+G.week,480,132,50);txt('Votes needed this weekend: '+Math.ceil(thr()),480,176,20,'#fff','center');
  if(G.twist){const t=TWISTS[G.twist];txt('HOUSE TWIST:  '+t.n,480,210,19,RED,'center');txt(t.d,480,236,15,'#fff','center','600');}
  else txt(G.week===1?'No twist yet. Settle in, Scout - it only gets harder.':'No twist this week. The House is watching...',480,220,15,'#cdbbe8','center','600');
  rr(160,258,640,92,14);ctx.fillStyle='rgba(0,0,0,.4)';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='rgba(245,197,66,.6)';ctx.stroke();eyeIcon(215,304,.72);
  const full='"The House announces... '+ANN[G.week-1]+'"',n=Math.min(full.length,Math.floor(T*38));txt('ANNOUNCEMENT',265,276,11,GOLD,'left','900',false);wtxt(full.slice(0,n),265,300,510,22,17,'#fff','left','700');
  txt('HOUSE RULE: '+RULES[(G.week-1)%RULES.length],480,372,14,'#ffd6e8','center','700',false);
  txt('Housemates left: '+(G.alive.length+2)+(G.week===3||G.week===6?'   -   TWIST ROOM OPENS NEXT':''),480,404,14,'#cdbbe8','center','600',false);}
};
ST.room2x={
 enter(){G.r2=null;const nm=pick(G.alive);G.r2n=nm;
  btn(70,330,260,84,'TAKE A LIFE',()=>r2('take'),{col:RED,sub:'+1 life   -10 votes',size:22});
  btn(350,330,260,84,'GIVE A LIFE',()=>r2('give'),{col:GREEN,sub:'-1 life  +12 votes  +8 trust',size:22,dis:G.lives<=1});
  btn(630,330,260,84,'WALK OUT',()=>r2('skip'),{col:TEAL,sub:'+3 votes, no risk',size:22});},
 draw(){drawBG();hud();panel(70,72,820,240);
  ctx.save();ctx.translate(170,200);ctx.shadowColor='#b07cff';ctx.shadowBlur=30+10*Math.sin(clock*3);rr(-55,-100,110,170,12);ctx.fillStyle='#2a0f52';ctx.fill();ctx.lineWidth=5;ctx.strokeStyle='#b07cff';ctx.stroke();ctx.shadowBlur=0;txt('?',0,-25,52,'#fff','center','900');ctx.beginPath();ctx.arc(35,20,5,0,7);ctx.fillStyle=GOLD;ctx.fill();ctx.restore();
  bigTitle('TWIST ROOM',560,110,40);wtxt('The secret room is open. Every housemate has two lives - and in the Twist Room one life can be TAKEN from a rival, or GIVEN away. Your choice, Scout. The house is watching.',270,155,580,24,17,'#fff');
  txt('Target / receiver this week: '+G.r2n,560,280,16,GOLD,'center','800',false);
  if(G.r2){panel(70,330,820,130,{stroke:G.r2.col});txt(G.r2.head,480,365,26,G.r2.col,'center');wtxt(G.r2.msg,110,405,740,22,17,'#fff');}}
};
function r2(type){if(G.r2)return;ui=[];const n=G.r2n;let head,msg,col;
 if(type==='take'){G.lives++;G.votes=Math.max(0,G.votes-10);head='YOU TOOK A LIFE';msg='You took a life from '+n+'. Smart for the game - but the public calls it selfish. +1 life, -10 votes.';col=RED;sfx.bad();}
 else if(type==='give'){G.lives--;G.votes=Math.min(100,G.votes+12);G.trust=Math.min(100,G.trust+8);head='YOU GAVE A LIFE';msg='You gave a life to '+n+'. The whole house cheers, and Kahani is proud of you. -1 life, +12 votes, +8 trust.';col=GREEN;sfx.good();burst(480,300,GREEN,30);}
 else{G.votes=Math.min(100,G.votes+3);head='CALM AND COMPOSED';msg='You walk out of the Twist Room without touching anyone\'s life. The audience respects it. +3 votes.';col=TEAL;sfx.tick();}
 G.r2={head,msg,col};btn(340,476,280,50,'CONTINUE',()=>go('nominate'),{size:22});}
ST.nominate={
 enter(){G.sel=[];const pool=shuffle(G.alive).slice(0,6);G.nomList=pool.map(n=>({n,tag:pick(['ally','foe','foe','neutral','neutral'])}));
  G.mic=G.week>=2&&Math.random()<(G.D.key==='practice'?.35:.6)?{t:rand(1.5,4),on:false,left:2.6,done:false}:null;G.nomList.forEach((h,i)=>{btn(60+(i%3)*290,112+Math.floor(i/3)*152,270,140,h.n,()=>{const k=G.sel.indexOf(i);if(k>=0)G.sel.splice(k,1);else{G.sel.push(i);if(G.sel.length>2)G.sel.shift();}},{draw:(b,hov)=>{const s=G.sel.includes(i);rr(b.x,b.y,b.w,b.h,14);ctx.fillStyle=s?'rgba(255,59,78,.28)':hov?'rgba(70,30,130,.95)':'rgba(18,7,38,.92)';ctx.fill();ctx.lineWidth=s?5:3;ctx.strokeStyle=s?RED:GOLD;ctx.stroke();person(b.x+55,b.y+108,1.15,CH.hm(h.n,{bob:false}));txt(h.n,b.x+105,b.y+32,22,'#fff');const tc=h.tag==='ally'?GREEN:h.tag==='foe'?RED:'#bbb';txt(h.tag==='ally'?'ALLY':h.tag==='foe'?'PLOTTING':'NEUTRAL',b.x+105,b.y+62,16,tc);wtxt(h.tag==='ally'?'Betrayal! -6 votes if nominated':h.tag==='foe'?'Nominating cuts votes needed by '+G.D.foe:'No effect',b.x+105,b.y+88,155,17,13,'#cdbbe8');if(s)txt('NOMINATED',b.x+b.w/2,b.y+b.h-12,13,RED,'center','900',false);}});});
  G.nomBtn=btn(340,440,280,54,'CONFIRM NOMINATIONS',()=>{G.sel.forEach(i=>{const h=G.nomList[i];if(h.tag==='foe'){G.thrMod-=G.D.foe;}else if(h.tag==='ally'){G.votes=Math.max(0,G.votes-6);toast(h.n+' feels betrayed! -6 votes',RED);}});if(G.sel.some(i=>G.nomList[i].tag==='foe'))toast('Rival nominated! Votes needed lowered',GREEN);
   G.noms=G.sel.map(i=>G.nomList[i].n);const o=G.week===9?5:G.taskOrder[G.week<9?G.week-1:8];G.tk=TASKS[o].make();go('taskintro');},{size:18,dis:true});},
 update(dt){G.nomBtn.dis=G.sel.length!==2||!!(G.mic&&G.mic.on);const m=G.mic;if(m&&!m.done){if(!m.on){m.t-=dt;if(m.t<=0){m.on=true;sfx.bad();m.b=btn(rand(120,690),rand(170,330),150,56,'MIC ON',()=>micOn(),{draw:(b,hov)=>{ctx.fillStyle='rgba(60,0,10,.5)';ctx.fillRect(0,59,W,H);rr(250,80,460,46,23);ctx.fillStyle='rgba(10,4,24,.94)';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=RED;ctx.stroke();txt('"SCOUT, APNA MIC PEHEN LIJIYE!"  '+Math.max(0,m.left).toFixed(1)+'s',480,103,17,'#fff','center','900',false);ctx.shadowColor=RED;ctx.shadowBlur=20+10*Math.sin(clock*12);rr(b.x,b.y,b.w,b.h,28);ctx.fillStyle=hov?'#ff5a6a':RED;ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#fff';ctx.stroke();ctx.shadowBlur=0;rr(b.x+18,b.y+14,12,20,6);ctx.fillStyle='#fff';ctx.fill();ctx.fillRect(b.x+23,b.y+34,2,8);txt('MIC ON',b.x+92,b.y+28,20,'#fff','center','900',false);}});}}else{m.left-=dt;if(m.left<=0){m.done=true;m.on=false;ui.splice(ui.indexOf(m.b),1);G.votes=Math.max(0,G.votes-6);toast('No mic! The House cuts 6 votes',RED);fx.shake=.3;}}}},
 key(c){if(G.mic&&G.mic.on&&(c==='Enter'||c==='Space')){micOn();return true;}},
 draw(){drawBG();hud();bigTitle("NOMINATIONS",480,86,30);txt('Pick exactly 2 housemates. Allies hurt when nominated; plotting rivals help you.',480,414,16,'#fff','center','600');
}
};
function micOn(){const m=G.mic;if(!m||!m.on)return;m.on=false;m.done=true;ui.splice(ui.indexOf(m.b),1);sfx.good();toast('Mic on. The House is satisfied.',GREEN);}
const TASKS=[];
ST.taskintro={
 enter(){btn(340,448,280,54,'START TASK',()=>go('task'),{size:24});},
 draw(){drawBG();hud();panel(120,80,720,350);txt('WEEKLY TASK',480,115,18,TEAL,'center');bigTitle(G.tk.title,480,160,38);wtxt(G.tk.desc,170,215,620,24,17,'#fff');txt(G.tk.goalText,480,370,20,GOLD,'center');if(G.twist)txt('Twist: '+TWISTS[G.twist].n,480,405,16,RED,'center','700',false);}
};
ST.task={
 enter(){G.tk.t0=0;G.endT=0;},
 update(dt){const tk=G.tk;if(!tk.done)tk.update(dt);else{G.endT+=dt;if(G.endT>.9)go('taskres');}},
 click(x,y){if(!G.tk.done&&G.tk.click)G.tk.click(x,y);},
 key(c){if(!G.tk.done&&G.tk.key)G.tk.key(c);},
 draw(){drawBG();G.tk.draw();hud();if(G.twist==='dark'){const a=.18+(Math.sin(clock*7)>.8?.5:0)+.1*Math.sin(clock*1.3);ctx.fillStyle=`rgba(0,0,0,${a})`;ctx.fillRect(0,59,W,H);}
  if(G.tk.done){ctx.fillStyle='rgba(0,0,0,.45)';ctx.fillRect(0,59,W,H);bigTitle(G.tk.score>=.999?'PERFECT!':'TIME!',480,300,60);}}
};
ST.taskres={
 enter(){const tk=G.tk,D=G.D;G.gain=Math.round(tk.score*D.tVotes);G.votes=Math.min(100,G.votes+G.gain);G.trust=clamp(G.trust+tk.tdelta,0,100);if(tk.score>=.6)sfx.good();else sfx.bad();G.newCap=false;if(G.week===9){if(tk.score>=.999){G.ticket=true;burst(480,250,GOLD,50);}}else if(tk.score>=.95){G.captain=true;G.newCap=true;burst(480,250,TEAL,40);}
  btn(340,448,280,54,'CONTINUE',()=>{if(G.trust<=0)lose('left');else go('tempt');},{size:24});},
 draw(){drawBG();hud();panel(180,90,600,330);bigTitle('TASK RESULT',480,135,36);txt('Performance',480,190,18,'#cdbbe8','center');bar(280,210,400,26,G.tk.score,G.tk.score>.6?GREEN:G.tk.score>.3?GOLD:RED);txt(Math.round(G.tk.score*100)+'%',480,223,18,'#fff','center','900',false);
  txt('Votes earned: +'+G.gain,480,285,24,TEAL,'center');const td=Math.round(G.tk.tdelta);txt('Kahani trust: '+(td>=0?'+':'')+td,480,325,22,td<0?RED:'#fff','center');if(G.week===9)txt(G.ticket?'TICKET TO FINALE WON! You are safe in week 10.':'No Ticket to Finale. Week 10 will be a fight.',480,375,18,G.ticket?GOLD:'#9a8bb8','center','800',false);
  else if(G.newCap)txt('NEW CAPTAIN! Immune at this Weekend Verdict.',480,375,19,TEAL,'center','900',false);
  else txt(G.tk.score>=.6?'The House is impressed. (95%+ makes you captain)':'The House is disappointed.',480,375,16,'#9a8bb8','center','600',false);}
};
ST.tempt={
 enter(){const sc=G.week===7?KVISIT:G.scen[(G.week-1)%G.scen.length];G.sc=sc;G.tphase='ask';G.tmax=G.D.tTime(G.week);G.tleft=G.tmax;G.res=null;const opts=shuffle(sc.o);
  opts.forEach((o,i)=>btn(55+(i%2)*435,300+Math.floor(i/2)*84,415,72,o[0],()=>pickT(o[1],o[0]),{wrap:true,size:16,col:TEAL}));},
 update(dt){if(G.tphase==='ask'){G.tleft-=dt;if(G.tleft<=0)pickT('timeout','');}},
 draw(){drawBG();hud();panel(40,76,880,205,G.sc.big?{stroke:GOLD,lw:5}:{});speaker(G.sc.who,130,262,1.5);
  txt(G.sc.big?'SPECIAL GUEST - KAHANI ENTERS THE HOUSE!':G.sc.who.toUpperCase()+' says:',210,106,18,G.sc.who==='Hate'?PINK:GOLD);wtxt(G.sc.say,210,142,670,26,21,'#fff');
  if(G.tphase==='ask'){bar(210,244,640,14,G.tleft/G.tmax,G.tleft<1?RED:GOLD);txt('CHOOSE FAST!  '+G.tleft.toFixed(1)+'s',860,251,11,'#fff','right','700',false);}
  else{panel(55,300,850,160,{stroke:G.res.col});txt(G.res.head,480,335,28,G.res.col,'center');wtxt(G.res.msg,110,385,740,24,18,'#fff','left');}
  if(G.twist==='dark'){ctx.fillStyle=`rgba(0,0,0,${.15+(Math.sin(clock*7)>.8?.5:0)})`;ctx.fillRect(0,59,W,H);}}
};
function pickT(type,label){if(G.tphase!=='ask')return;G.tphase='res';ui=[];const D=G.D;let head,msg,col;
 G.lastT=type;const big=G.sc.big?2:1;if(type==='good'){G.trust=Math.min(100,G.trust+6*big);G.votes=Math.min(100,G.votes+8*big);head='PERFECT CHOICE';msg=big>1?'Kahani hugs you goodbye at the main door. The whole country saw it. +12 Trust, +16 Votes.':'Kahani smiles from the Wall of Fame. +6 Trust, +8 Votes.';col=GREEN;sfx.good();}
 else if(type==='ok'){G.trust-=2;head='SAFE... BUT AWKWARD';msg='Nothing dramatic happened, but Kahani noticed the hesitation. -2 Trust.';col=GOLD;sfx.tick();}
 else if(type==='trap'){G.trust-=D.trap;G.strikes++;G.votes=Math.max(0,G.votes-D.badVotes*.6);head='IT WAS A TRAP!';msg='That sounded harmless, but the cameras caught it. -'+D.trap+' Trust and a House WARNING!';col=RED;fx.shake=.5;fx.flash=.5;fx.fcol='#f00';sfx.bad();}
 else if(type==='timeout'){G.trust-=D.bad;G.strikes++;G.votes=Math.max(0,G.votes-D.badVotes);head='TOO SLOW!';msg='While you froze, Hate took control of the moment. -'+D.bad+' Trust and a WARNING!';col=RED;fx.shake=.5;fx.flash=.5;fx.fcol='#f00';sfx.bad();}
 else{G.trust-=D.bad;G.strikes++;G.votes=Math.max(0,G.votes-D.badVotes);head='KAHANI SAW THAT';msg='Trust crashes. -'+D.bad+' Trust, -'+D.badVotes+' Votes and a House WARNING!';col=RED;fx.shake=.5;fx.flash=.5;fx.fcol='#f00';sfx.bad();}
 G.trust=Math.max(0,G.trust);G.res={head,msg,col};
 btn(340,470,280,52,'CONTINUE',()=>{if(G.trust<=0)lose('left');else if(G.strikes>=3)lose('ejected');else go('vote');},{size:22});}
ST.vote={
 enter(){G.shown=0;G.byVotes=G.votes>=thr();G.saveBy=G.byVotes?'':G.captain?'captain':(G.ticket&&G.week===10)?'ticket':'';G.safe=G.byVotes||!!G.saveBy;G.rev=false;G.out=[];const n=G.week<=9?(G.week%2===0?2:1):0;for(let i=0;i<n&&G.alive.length>3;i++){const pool=G.noms.filter(x=>G.alive.includes(x)),e=pool.length&&Math.random()<.8?pick(pool):pick(G.alive);G.alive.splice(G.alive.indexOf(e),1);G.out.push(e);}
  G.card=G.lastT==='good'?['LAJAWAB!','The host applauds how you handled Hate this week.',GREEN]:G.lastT==='ok'?['THEEK HAI...','"Safe game, Scout. But the audience wants clarity."',GOLD]:['DOGHLA GAME?','"You say one thing and do another, Scout!"',RED];
  G.vbtn=btn(340,462,280,52,'CONTINUE',()=>{G.trust=Math.max(0,G.trust-G.D.decay);G.carry=G.votes;
   if(!G.safe){G.lives--;if(G.lives<=0){lose('evicted');return;}toast('You lost a life!',RED);}
   if(G.trust<=0){lose('left');return;}
   saveBest(G.D.key,G.week);
   if(G.week>=10)go('finaleintro');else{G.week++;CG.midgame(startWeek);}},{size:22,dis:true});},
 update(dt){G.shown=Math.min(G.votes,G.shown+dt*28);if(G.shown>=G.votes&&!G.rev&&T>1){G.rev=true;if(G.safe)sfx.good();else{sfx.bad();fx.shake=.6;fx.flash=.5;fx.fcol='#f00';}}G.vbtn.dis=!G.rev;},
 draw(){drawBG();hud();panel(100,80,760,360);bigTitle('WEEKEND VERDICT',480,112,34);person(160,330,1.4,CH.host({pose:'point'}));if(T>.6){rr(250,128,560,32,16);ctx.fillStyle='rgba(0,0,0,.5)';ctx.fill();txt('HOST REPORT CARD: '+G.card[0],266,144,13,G.card[2],'left','900',false);txt(G.card[1],796,144,12,'#fff','right','600',false);}
  txt('Public votes for Scout',250,174,15,'#cdbbe8');bar(250,190,540,34,G.shown/100,TEAL);const mx=250+540*clamp(thr()/100,0,1);ctx.fillStyle=RED;ctx.fillRect(mx-3,180,6,54);txt('NEED '+Math.ceil(thr()),mx,252,14,RED,'center','900',false);txt(Math.round(G.shown)+'',270,207,20,'#fff','left','900',false);
  if(G.out.length)txt('Evicted this week: '+G.out.join(', '),480,296,17,'#cdbbe8','center','600');else if(G.week===10)txt('No eviction - the finalists are decided!',480,296,17,'#cdbbe8','center','600');
  if(G.rev){if(G.safe){txt('SAFE!',480,360,50,GREEN,'center','900');txt(G.saveBy==='captain'?"Low votes - but CAPTAIN'S IMMUNITY saves Scout!":G.saveBy==='ticket'?'Low votes - but the TICKET TO FINALE saves Scout!':'Scout stays in the house.',480,405,18,G.saveBy?TEAL:'#fff','center','700');}else{txt('IN DANGER!',480,360,50,RED,'center','900');txt('You lose a life. '+(G.lives-1)+' left.',480,405,18,'#fff','center','600');}}}
};
ST.finaleintro={
 enter(){btn(340,456,280,54,'FACE THE FINALE',()=>go('finale'),{size:22});},
 draw(){drawBG();panel(100,70,760,360);bigTitle('GRAND FINALE',480,116,48);
  wtxt('Scout, you survived 10 weeks in the Big Drama House! The final stage is set. Kahani and Hate both stand before you - and the host asks the question the whole country has been waiting for...',150,175,660,26,19,'#fff');
  txt('"WHOM DO YOU CHOOSE?"',480,285,34,GOLD,'center','900');wtxt('Click KAHANI 3 times. Hate\'s buttons will try to block you, Kahani moves, and your hesitation counts. Click HATE and you fail.',150,335,660,24,17,PINK);
  person(60,505,1.2,CH.kashvi({name:'KAHANI',ncol:GOLD}));person(900,505,1.2,CH.love({name:'HATE',ncol:PINK}));person(200,515,1.1,CH.scout({mood:'shock'}));}
};
ST.finale={
 enter(){G.fr=0;G.ftime=G.D.finT[0];G.fleft=G.ftime;mkFin();},
 update(dt){G.fleft-=dt;for(const b of G.fb){b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.x<20||b.x+b.w>940)b.vx*=-1,b.x=clamp(b.x,20,940-b.w);if(b.y<140||b.y+b.h>510)b.vy*=-1,b.y=clamp(b.y,140,510-b.h);
   if(b.k&&G.D.flee){const dx=b.x+b.w/2-P.x,dy=b.y+b.h/2-P.y,d=Math.hypot(dx,dy);if(d<130&&d>1){b.vx+=dx/d*260*dt;b.vy+=dy/d*260*dt;const sp=Math.hypot(b.vx,b.vy),mx=G.fsp*1.6;if(sp>mx){b.vx*=mx/sp;b.vy*=mx/sp;}}}}
  if(G.fleft<=0)lose('hesitate');},
 click(x,y){for(let i=G.fb.length-1;i>=0;i--){const b=G.fb[i];if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h){if(b.k){G.fr++;sfx.good();burst(x,y,GOLD,30);if(G.fr>=3)win();else{G.ftime=G.D.finT[G.fr];G.fleft=G.ftime;mkFin();}}else lose('love');return;}}},
 draw(){drawBG();ctx.save();ctx.globalCompositeOperation='lighter';const sg=ctx.createRadialGradient(480,330,10,480,330,320);sg.addColorStop(0,'rgba(255,220,120,.25)');sg.addColorStop(1,'rgba(255,220,120,0)');ctx.fillStyle=sg;ctx.fillRect(0,0,W,H);ctx.restore();trophy(480,100,.9);
  bigTitle('GRAND FINALE',480,32,26);txt(['"Do you choose me?"','"Are you sure?"','"One last time... choose!"'][G.fr],480,82,24,'#fff','center');txt('Round '+(G.fr+1)+'/3 - click KAHANI (gold). Anything else loses!',480,112,15,GOLD,'center','700',false);
  bar(60,124,840,10,G.fleft/G.ftime,G.fleft<1?RED:GOLD);
  for(const b of G.fb){if(b.k)continue;rr(b.x,b.y,b.w,b.h,18);ctx.fillStyle='rgba(255,79,154,.92)';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#fff';ctx.stroke();heart(b.x+34,b.y+b.h/2,16,'#ff1f7a');txt('HATE',b.x+b.w/2+16,b.y+b.h/2,28,'#fff','center','900');}
  for(const b of G.fb){if(!b.k)continue;ctx.save();ctx.shadowColor=GOLD;ctx.shadowBlur=22+8*Math.sin(clock*8);rr(b.x,b.y,b.w,b.h,16);const g=ctx.createLinearGradient(0,b.y,0,b.y+b.h);g.addColorStop(0,'#fff3b0');g.addColorStop(1,'#d89a12');ctx.fillStyle=g;ctx.fill();ctx.lineWidth=4;ctx.strokeStyle='#fff';ctx.stroke();ctx.restore();txt('KAHANI',b.x+b.w/2+10,b.y+b.h/2,Math.min(24,b.w/5.5),'#3a1a00','center','900',false);heart(b.x+20,b.y+b.h/2,10,'#e0225a','K');}
  person(90,520,1.1,CH.kashvi());person(870,520,1.1,CH.love({mood:'angry'}));person(480,535,.9,CH.scout());}
};
function mkFin(){const D=G.D,r=G.fr;G.fsp=(150+70*r)*D.fspeed;const w=70+G.trust*.8,fb=[];for(let i=0;i<D.nLove;i++){const a=rand(0,6.28);fb.push({x:rand(60,700),y:rand(150,420),w:170,h:70,vx:Math.cos(a)*G.fsp*rand(.7,1.1),vy:Math.sin(a)*G.fsp*rand(.7,1.1),k:false});}const a=rand(0,6.28);fb.push({x:rand(300,600),y:rand(180,400),w:w,h:50,vx:Math.cos(a)*G.fsp,vy:Math.sin(a)*G.fsp,k:true});G.fb=fb;}
function trophy(x,y,s){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.shadowColor=GOLD;ctx.shadowBlur=25;const g=ctx.createLinearGradient(-30,0,30,0);g.addColorStop(0,'#b8860b');g.addColorStop(.5,'#fff3b0');g.addColorStop(1,'#b8860b');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-28,-30);ctx.lineTo(28,-30);ctx.quadraticCurveTo(28,10,0,16);ctx.quadraticCurveTo(-28,10,-28,-30);ctx.fill();ctx.fillRect(-4,14,8,18);ctx.fillRect(-18,30,36,8);ctx.lineWidth=5;ctx.strokeStyle='#d89a12';ctx.beginPath();ctx.arc(-30,-14,11,Math.PI*.5,Math.PI*1.5);ctx.arc(30,-14,11,-Math.PI*.5,Math.PI*.5);ctx.stroke();ctx.restore();}
function burst(x,y,col,n){for(let i=0;i<n;i++){const a=rand(0,6.28),s=rand(60,320);parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-60,t:rand(.6,1.4),c:col||pick([GOLD,PINK,TEAL,'#fff']),r:rand(2,5)});}}
function win(){saveBest(G.D.key,11);try{localStorage.setItem('bbsc_won_'+G.D.key,'1')}catch(e){}CG.push();CG.happy();go('win');}
function lose(why){saveBest(G.D.key,G.week);go('lose',why);}
ST.win={
 enter(){sfx.win();for(let i=0;i<8;i++)setTimeout(()=>burst(rand(100,860),rand(80,300),null,40),i*250);btn(250,468,220,50,'PLAY AGAIN',()=>CG.midgame(()=>{newGame(G.D.key);go('intro');}),{size:20});btn(490,468,220,50,'MAIN MENU',()=>go('title'),{size:20,col:TEAL});},
 update(dt){if(Math.random()<.08)burst(rand(60,900),rand(60,200),null,12);},
 draw(){drawBG();ctx.save();ctx.globalCompositeOperation='lighter';const sg=ctx.createRadialGradient(480,300,10,480,300,360);sg.addColorStop(0,'rgba(255,220,120,.35)');sg.addColorStop(1,'rgba(255,220,120,0)');ctx.fillStyle=sg;ctx.fillRect(0,0,W,H);ctx.restore();
  bigTitle('KAHANI CHOSEN!',480,70,58);bigTitle('SCOUT WINS BIG DRAMA HOUSE',480,128,34);trophy(480,215,1.6);
  person(330,420,1.9,CH.scout({name:'SCOUT - WINNER',ncol:GOLD,pose:'cheer',crown:true}));person(500,420,1.9,CH.kashvi({name:'KAHANI',ncol:GOLD,pose:'cheer',mood:'love'}));person(820,440,1.4,CH.love({mood:'sad',name:'HATE - FAILED',ncol:'#999',shirt:'#8a5a6e',bob:false}));
  txt('Difficulty beaten: '+G.D.name+(G.D.key==='pro'?'  -  LEGEND!':''),480,170,18,G.D.col,'center');txt('The cheat code of the heart: choose Kahani, every time.',480,H-9,12,'#ffe9a8','center','700',false);}
};
ST.lose={
 enter(w){G.why=w;sfx.bad();fx.shake=.8;btn(250,468,220,50,'TRY AGAIN',()=>CG.midgame(()=>{newGame(G.D.key);go('intro');}),{size:20});btn(490,468,220,50,'MAIN MENU',()=>go('title'),{size:20,col:TEAL});},
 draw(){drawBG();ctx.fillStyle='rgba(60,0,10,.45)';ctx.fillRect(0,0,W,H);const R={evicted:['EVICTED!','The public voted you out of the Big Drama House.'],left:['KAHANI LEFT','Her trust hit zero. Outside the house, she walked away.'],ejected:['EJECTED!','Three House warnings. The doors open - you are out.'],love:['YOU CHOSE HATE...','Kahani turns away. The trophy slips from your hands. FAIL.'],hesitate:['YOU HESITATED','The clock ran out. Hate grabbed your hand first. FAIL.']}[G.why];
  bigTitle(R[0],480,90,52);wtxt(R[1],180,160,600,28,22,'#fff','left');txt('You reached week '+G.week+' of 10  -  '+G.D.name,480,230,20,GOLD,'center');
  person(480,450,1.7,CH.scout({mood:'sad',bob:false}));person(250,420,1.5,CH.kashvi({mood:'sad',bob:false,name:'KAHANI',ncol:GOLD}));
  if(G.why==='love'||G.why==='hesitate')person(710,420,1.5,CH.love({name:'HATE',ncol:PINK}));}
};

/* ---------- TASK 1: nomination boxing ring ---------- */
function mkBoxing(){const D=G.D,d=dif(),mul=spd(),dur=20,goal=Math.round(D.boxGoal*(1+.45*d));let t=0,pts=0,sp=.5,tg=[],fl=[];
 const tk={title:'NOMINATION BOXING RING',desc:'Punch the rival faces before they vanish!\nGOLD K hearts are Kahani - NEVER hit them (-3 pts, trust loss).\nPINK H hearts give +2 points but cost Kahani\'s trust.\nMissing a click costs half a point.',goalText:'Goal: '+goal+' points in '+dur+' seconds',done:false,tdelta:0,
 get score(){return clamp(pts/goal,0,1);},
 update(dt){t+=dt;sp-=dt;if(sp<=0&&t<dur-.6){sp=(.85-.32*d)/mul*rand(.8,1.15);const r=Math.random(),life=(1.55-.7*d)/mul;tg.push({x:rand(110,850),y:rand(150,470),life,max:life,type:r<.62?'foe':r<.81?'K':'L',n:pick(G.alive)});}
  tg.forEach(o=>o.life-=dt);tg=tg.filter(o=>o.life>0);fl.forEach(f=>{f.t+=dt;f.y-=36*dt;});fl=fl.filter(f=>f.t<.8);if(t>=dur)tk.done=true;},
 click(x,y){for(let i=tg.length-1;i>=0;i--){const o=tg[i];if(Math.hypot(x-o.x,y-o.y)<38){if(o.type==='foe'){pts+=1;fl.push({x:o.x,y:o.y,t:0,s:'+1',c:GREEN});sfx.hit();}else if(o.type==='L'){pts+=2;tk.tdelta-=6;fl.push({x:o.x,y:o.y,t:0,s:'+2 (trust -6)',c:PINK});sfx.hit();}else{pts=Math.max(0,pts-3);tk.tdelta-=8;fl.push({x:o.x,y:o.y,t:0,s:'KAHANI! -3',c:RED});sfx.bad();fx.shake=.3;fx.flash=.3;fx.fcol='#f00';}tg.splice(i,1);return;}}pts=Math.max(0,pts-.5);sfx.tick();},
 draw(){ctx.fillStyle='rgba(10,4,25,.55)';ctx.fillRect(40,86,880,440);for(let i=0;i<3;i++){ctx.strokeStyle=['#ff3b4e','#fff','#2f7bff'][i];ctx.lineWidth=5;ctx.strokeRect(40+i*7,86+i*7,880-i*14,440-i*14);}
  tg.forEach(o=>{const f=o.life/o.max,r=30+4*Math.sin(clock*10);ctx.save();ctx.globalAlpha=Math.min(1,f*3);if(o.type==='foe'){ctx.fillStyle=`hsl(${hash(o.n)%360},60%,50%)`;ctx.beginPath();ctx.arc(o.x,o.y,r,0,7);ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#fff';ctx.stroke();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(o.x-10,o.y-5,5,0,7);ctx.arc(o.x+10,o.y-5,5,0,7);ctx.fill();ctx.fillStyle='#111';ctx.beginPath();ctx.arc(o.x-10,o.y-4,2.4,0,7);ctx.arc(o.x+10,o.y-4,2.4,0,7);ctx.fill();ctx.strokeStyle='#111';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-18+o.x,o.y-14);ctx.lineTo(o.x-4,o.y-9);ctx.moveTo(o.x+18,o.y-14);ctx.lineTo(o.x+4,o.y-9);ctx.stroke();ctx.beginPath();ctx.arc(o.x,o.y+14,8,Math.PI*1.15,Math.PI*1.85);ctx.stroke();txt(o.n,o.x,o.y+r+12,12,'#fff','center','700');}
   else if(o.type==='K')heart(o.x,o.y,r*.85,GOLD,'K',20);else heart(o.x,o.y,r*.85,PINK,'H',16);
   ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(o.x,o.y,r+8,-Math.PI/2,-Math.PI/2+6.28*f);ctx.stroke();ctx.restore();});
  fl.forEach(f=>txt(f.s,f.x,f.y,20,f.c,'center','900'));taskHud(t,dur,'Points: '+pts.toFixed(1)+' / '+goal);}};return tk;}

/* ---------- TASK 2: cake tower ---------- */
function mkCake(){const D=G.D,d=dif(),mul=spd(),goal=D.cakeGoal,lh=28,baseY=490;let layers=[{x:370,w:220}],cur={x:100,w:220,dir:1},placed=0,falls=[],t=0,msg='';
 const tk={title:'BIRTHDAY CAKE TOWER',desc:'Stack the cake layers! The moving layer slides side to side.\nPress SPACE or click to drop it. Overhang gets cut off - align perfectly to keep your width!\nIf a layer misses completely, the tower collapses.',goalText:'Goal: stack '+goal+' layers',done:false,tdelta:0,
 get score(){return clamp(placed/goal,0,1);},
 drop(){const p=layers[layers.length-1],l=Math.max(cur.x,p.x),r=Math.min(cur.x+cur.w,p.x+p.w),ov=r-l;if(ov<=3){falls.push({x:cur.x,y:baseY-lh*(placed+1),w:cur.w,vy:0,c:placed});tk.done=true;sfx.bad();fx.shake=.4;return;}
   if(Math.abs(cur.x-p.x)<=6){cur.x=p.x;cur.w=p.w;msg='PERFECT!';burst(cur.x+cur.w/2,baseY-lh*(placed+1),GOLD,10);sfx.good();}else{if(cur.x<l)falls.push({x:cur.x,y:baseY-lh*(placed+1),w:l-cur.x,vy:0,c:placed});if(cur.x+cur.w>r)falls.push({x:r,y:baseY-lh*(placed+1),w:cur.x+cur.w-r,vy:0,c:placed});cur.x=l;cur.w=ov;msg='';sfx.hit();}
   layers.push({x:cur.x,w:cur.w,c:placed});placed++;if(placed>=goal){tk.done=true;return;}cur={x:cur.dir>0?60:900-cur.w,w:cur.w,dir:-cur.dir};},
 update(dt){t+=dt;const sp=(190+260*d)*mul;cur.x+=cur.dir*sp*dt;if(cur.x<40){cur.x=40;cur.dir=1;}if(cur.x+cur.w>920){cur.x=920-cur.w;cur.dir=-1;}falls.forEach(f=>{f.vy+=900*dt;f.y+=f.vy*dt;});falls=falls.filter(f=>f.y<600);if(t>40)tk.done=true;},
 click(){tk.drop();},key(c){if(c==='Space'||c==='Enter')tk.drop();},
 draw(){ctx.fillStyle='rgba(10,4,25,.4)';ctx.fillRect(0,59,W,H);ctx.fillStyle='#4a2a12';ctx.fillRect(0,baseY,W,50);ctx.fillStyle='#e8e8f0';ctx.beginPath();ctx.ellipse(480,baseY,150,10,0,0,7);ctx.fill();
  const lay=(x,w,y,c)=>{ctx.fillStyle=`hsl(${(c*47+330)%360},75%,${68}%)`;rr(x,y,w,lh-2,6);ctx.fill();ctx.fillStyle='#fff';ctx.fillRect(x+4,y,w-8,6);ctx.strokeStyle='rgba(0,0,0,.35)';ctx.lineWidth=2;rr(x,y,w,lh-2,6);ctx.stroke();};
  layers.forEach((l,i)=>{if(i>0)lay(l.x,l.w,baseY-lh*i,l.c);});falls.forEach(f=>lay(f.x,f.w,f.y,f.c));if(!tk.done)lay(cur.x,cur.w,baseY-lh*(placed+1),placed);
  if(placed>0&&placed>=goal){const t0=layers[layers.length-1];ctx.fillStyle='#ff1f4a';ctx.beginPath();ctx.arc(t0.x+t0.w/2,baseY-lh*goal-8,9,0,7);ctx.fill();}
  if(msg)txt(msg,480,160,30,GOLD,'center','900');taskHud(t,40,'Layers: '+placed+' / '+goal);}};return tk;}

/* ---------- TASK 3: mission ration (memory) ---------- */
function mkRation(){const D=G.D,d=dif(),mul=spd(),L=D.memBase+Math.floor(d*3);const seq=[];for(let i=0;i<L;i++)seq.push(Math.floor(Math.random()*4));
 const pads=[{n:'ATTA',c:'#e0334c',x:300,y:150},{n:'DAL',c:'#2f7bff',x:500,y:150},{n:'CHAI',c:'#2fbf6b',x:300,y:310},{n:'NAMAK',c:'#f5c542',x:500,y:310}];
 let round=1,phase='wait',pt=0,lit=-1,inp=0,mist=0,done=0,pressT=0,pressI=-1,t=0;
 const tk={title:'MISSION RATION',desc:'Watch the ration pads light up, then repeat the pattern.\nClick the pads or press keys 1-4.\nEach round adds one more step. '+(D.memLives?'You may make 1 mistake.':'ONE mistake ends the task!'),goalText:'Goal: complete '+L+' rounds',done:false,tdelta:0,
 get score(){return clamp(done/L,0,1);},
 press(i){if(phase!=='input')return;pressI=i;pressT=.18;if(seq[inp]===i){inp++;sfx.hit();if(inp===round){done++;round++;if(round>L){tk.done=true;sfx.good();}else{phase='wait';pt=0;}}}else{mist++;sfx.bad();fx.shake=.3;if(mist>D.memLives)tk.done=true;else{phase='wait';pt=0;}}},
 update(dt){t+=dt;pt+=dt;pressT-=dt;if(phase==='wait'&&pt>.9){phase='show';pt=0;}else if(phase==='show'){const on=.5/mul,gap=.2/mul,cyc=on+gap,i=Math.floor(pt/cyc);if(i>=round){phase='input';pt=0;inp=0;lit=-1;}else{const nl=(pt%cyc<on)?seq[i]:-1;if(nl!==lit&&nl>=0)beep(300+nl*140,.15,'triangle',.05);lit=nl;}}else if(phase==='input'){lit=-1;if(pt>2.5+round*(1.1/mul)){mist++;sfx.bad();if(mist>D.memLives)tk.done=true;else{phase='wait';pt=0;}}}},
 click(x,y){pads.forEach((p,i)=>{if(x>=p.x&&x<=p.x+190&&y>=p.y&&y<=p.y+150)tk.press(i);});},key(c){const m={Digit1:0,Digit2:1,Digit3:2,Digit4:3,Numpad1:0,Numpad2:1,Numpad3:2,Numpad4:3,KeyQ:0,KeyW:1,KeyA:2,KeyS:3};if(c in m)tk.press(m[c]);},
 draw(){ctx.fillStyle='rgba(10,4,25,.5)';ctx.fillRect(0,59,W,H);txt(phase==='show'?'WATCH...':phase==='input'?'YOUR TURN!':'GET READY',480,120,28,phase==='input'?GREEN:GOLD,'center','900');
  pads.forEach((p,i)=>{const on=lit===i||(pressT>0&&pressI===i);ctx.save();if(on){ctx.shadowColor=p.c;ctx.shadowBlur=40;}rr(p.x,p.y,190,150,18);ctx.fillStyle=on?p.c:'rgba(255,255,255,.08)';ctx.fill();ctx.lineWidth=on?6:4;ctx.strokeStyle=p.c;ctx.stroke();ctx.restore();txt(p.n,p.x+95,p.y+62,26,on?'#fff':p.c,'center','900');txt('['+(i+1)+']',p.x+95,p.y+104,18,on?'#fff':'#bbb','center','700',false);});
  if(phase==='input'){const lim=2.5+round*(1.1/mul);bar(300,480,390,12,1-pt/lim,pt/lim>.7?RED:TEAL);}
  taskHud(t,0,'Round '+Math.min(round,L)+' / '+L+(D.memLives?'   Mistakes: '+mist+'/1':''));}};return tk;}

/* ---------- TASK 4: wonderland dodge ---------- */
function mkDodge(){const D=G.D,d=dif(),mul=spd(),dur=18,mir=G.twist==='mirror';let t=0,hp=3,inv=0,stars=0,it=[],sp=0,sps=0,spk=0,px=480,py=470,fl=[];
 const tk={title:'WONDERLAND DODGE',desc:'Dodge the falling teacups! Move with the MOUSE / touch, or WASD / arrow keys.\nCatch gold stars for bonus score. Collect gold K hearts (+trust).\nAvoid pink L hearts (-10 trust).'+(mir?'\nMIRROR ROOM: your left and right are swapped!':''),goalText:'Survive '+dur+' seconds with as many lives and stars as you can',done:false,tdelta:0,
 get score(){return hp>0?clamp(hp/3*.6+Math.min(stars,12)/12*.4,0,1):clamp(t/dur*.25,0,.25);},
 update(dt){t+=dt;inv-=dt;sp-=dt;sps-=dt;spk-=dt;const sy=(160+220*d)*mul;
  if(sp<=0){sp=(.62-.26*d)/mul;it.push({t:'cup',x:rand(40,920),y:70,vy:sy*rand(.85,1.3),ph:rand(0,6),dr:d>.4?rand(30,90):0});}
  if(sps<=0){sps=.8/mul;it.push({t:'star',x:rand(40,920),y:70,vy:sy*.8,ph:0,dr:0});}
  if(spk<=0){spk=1.1/mul;it.push({t:Math.random()<.5?'K':'L',x:rand(40,920),y:70,vy:sy*.75,ph:rand(0,6),dr:40});}
  let ax=0,ay=0;if(keys.ArrowLeft||keys.KeyA)ax-=1;if(keys.ArrowRight||keys.KeyD)ax+=1;if(keys.ArrowUp||keys.KeyW)ay-=1;if(keys.ArrowDown||keys.KeyS)ay+=1;
  if(ax||ay){px+=ax*(mir?-1:1)*480*dt;py+=ay*480*dt;}else if((P.down||performance.now()-P.moved<4000)){const tx=mir?W-P.x:P.x,ty=P.y;const dx=tx-px,dy=ty-py,dd=Math.hypot(dx,dy);if(dd>2){const m=Math.min(dd,560*dt);px+=dx/dd*m;py+=dy/dd*m;}}
  px=clamp(px,24,936);py=clamp(py,110,505);
  for(const o of it){o.y+=o.vy*dt;o.ph+=dt*3;o.x+=Math.sin(o.ph)*o.dr*dt;}
  for(let i=it.length-1;i>=0;i--){const o=it[i];if(o.y>570){it.splice(i,1);continue;}if(Math.hypot(o.x-px,o.y-(py-30))<(o.t==='cup'?30:34)){if(o.t==='cup'){if(inv<=0){hp--;inv=1.1;sfx.bad();fx.shake=.35;fx.flash=.3;fx.fcol='#f00';}else continue;}else if(o.t==='star'){stars++;sfx.tick();fl.push({x:o.x,y:o.y,t:0,s:'+star',c:GOLD});}else if(o.t==='K'){tk.tdelta+=4;sfx.good();fl.push({x:o.x,y:o.y,t:0,s:'trust +4',c:GOLD});}else{tk.tdelta-=10;sfx.bad();fl.push({x:o.x,y:o.y,t:0,s:'trust -10',c:PINK});}it.splice(i,1);}}
  fl.forEach(f=>{f.t+=dt;f.y-=40*dt;});fl=fl.filter(f=>f.t<.8);if(hp<=0||t>=dur)tk.done=true;},
 draw(){ctx.fillStyle='rgba(10,4,25,.35)';ctx.fillRect(0,59,W,H);
  for(const o of it){if(o.t==='cup'){ctx.save();ctx.translate(o.x,o.y);ctx.rotate(Math.sin(o.ph)*.5);ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(-20,-12);ctx.lineTo(20,-12);ctx.quadraticCurveTo(18,18,0,18);ctx.quadraticCurveTo(-18,18,-20,-12);ctx.fill();ctx.strokeStyle=GOLD;ctx.lineWidth=3;ctx.stroke();ctx.beginPath();ctx.arc(22,0,8,-1.2,1.2);ctx.stroke();ctx.fillStyle='#d65a9c';ctx.fillRect(-20,-12,40,5);ctx.restore();}else if(o.t==='star')star(o.x,o.y,16,GOLD);else if(o.t==='K')heart(o.x,o.y,14,GOLD,'K',14);else heart(o.x,o.y,14,PINK,'H',14);}
  if(inv<=0||Math.floor(clock*14)%2)person(px,py,.9,CH.scout({bob:false}));fl.forEach(f=>txt(f.s,f.x,f.y,18,f.c,'center','900'));
  txt('Lives:',700,76,16,'#fff','right');for(let i=0;i<3;i++)heart(720+i*26,76,9,i<hp?RED:'#444');taskHud(t,dur,'Stars: '+stars+(mir?'   (MIRRORED)':''));}};return tk;}
function taskHud(t,dur,label){if(dur>0){bar(60,70,840,10,1-t/dur,t/dur>.8?RED:GOLD);}txt(label,60,98,18,'#fff','left','800');}
/* ---------- TASK 5: Dark Room jailbreak (ice slab) ---------- */
function mkJail(){const D=G.D,d=dif(),mul=spd(),dur=20,goal=Math.round((D.key==='practice'?16:D.key==='hard'?24:30)*(1+.2*d)),gz=.085-.035*d,gr=.22;let t=0,dmg=0,m=0,md=1,cd=0,sw=0,fl=[];
 const cr=[];for(let i=0;i<26;i++){let x=480+rand(-30,30),y=300+rand(-30,30);const a=rand(0,6.28),pts=[[x,y]];for(let k=0;k<5;k++){x+=Math.cos(a+rand(-.6,.6))*rand(14,30);y+=Math.sin(a+rand(-.6,.6))*rand(14,30);pts.push([clamp(x,345,615),clamp(y,165,435)]);}cr.push(pts);}
 const tk={title:'DARK ROOM JAILBREAK',desc:'The House has locked your team inside the Dark Room jail behind an ice slab!\nA power meter swings left and right. Press SPACE or click when the marker is in the GOLD zone for a SMASH (+3).\nGreen = small hit (+1). Red = you slip and lose a second!',goalText:'Goal: '+goal+' damage in '+dur+' seconds',done:false,tdelta:0,
 get score(){return clamp(dmg/goal,0,1);},
 hit(){if(cd>0||tk.done)return;cd=.2;sw=.22;const off=Math.abs(m-.5);if(off<gz){dmg+=3;fl.push({x:480,y:250,t:0,s:'SMASH! +3',c:GOLD});burst(480,300,'#bff4ff',18);sfx.good();fx.shake=.25;}else if(off<gr){dmg+=1;fl.push({x:480,y:250,t:0,s:'+1',c:GREEN});burst(480,300,'#dff',6);sfx.hit();}else{t+=1;fl.push({x:480,y:250,t:0,s:'SLIP! -1s',c:RED});sfx.bad();}if(dmg>=goal){tk.done=true;burst(480,300,'#bff4ff',60);}},
 update(dt){t+=dt;cd-=dt;sw-=dt;m+=md*dt*(1.05+1.1*d)*mul;if(m>1){m=1;md=-1;}if(m<0){m=0;md=1;}fl.forEach(f=>{f.t+=dt;f.y-=40*dt;});fl=fl.filter(f=>f.t<.8);if(t>=dur)tk.done=true;},
 click(){tk.hit();},key(c){if(c==='Space'||c==='Enter')tk.hit();},
 draw(){ctx.fillStyle='rgba(6,2,14,.7)';ctx.fillRect(0,59,W,H);
  ctx.fillStyle='#1a1426';ctx.fillRect(300,140,360,320);
  const f=clamp(dmg/goal,0,1),ig=ctx.createLinearGradient(340,160,620,440);ig.addColorStop(0,'rgba(220,250,255,.95)');ig.addColorStop(1,'rgba(120,200,235,.85)');ctx.save();ctx.globalAlpha=1-f*.55;rr(340,160,280,280,10);ctx.fillStyle=ig;ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#eaffff';ctx.stroke();ctx.restore();
  ctx.strokeStyle='rgba(30,70,100,.8)';ctx.lineWidth=2;cr.slice(0,Math.floor(f*cr.length)).forEach(p=>{ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();});
  for(let i=0;i<7;i++){const x=310+i*57;const bg=ctx.createLinearGradient(x-5,0,x+5,0);bg.addColorStop(0,'#555');bg.addColorStop(.5,'#ccc');bg.addColorStop(1,'#444');ctx.fillStyle=bg;ctx.fillRect(x-4,130,8,340);}
  ctx.fillStyle='#333';ctx.fillRect(296,126,368,10);ctx.fillRect(296,462,368,10);txt('DARK ROOM',480,118,20,RED,'center','900');
  person(210,450,1.35,CH.scout({mood:'angry',bob:false}));ctx.save();ctx.translate(232,372);ctx.rotate(sw>0?.9:-.5);ctx.fillStyle='#7a4a22';ctx.fillRect(-3,-60,6,62);rr(-16,-74,32,18,4);ctx.fillStyle='#888';ctx.fill();ctx.strokeStyle=OL;ctx.lineWidth=2;ctx.stroke();ctx.restore();
  ['Bunty','Riya'].forEach((n,i)=>person(720+i*95,450,1.1,CH.hm(n,{mood:'shock'})));
  const bx=230,bw=500,by=492;rr(bx,by,bw,22,11);ctx.fillStyle=RED;ctx.fill();rr(bx+bw*(.5-gr),by,bw*gr*2,22,0);ctx.fillStyle=GREEN;ctx.fill();rr(bx+bw*(.5-gz),by,bw*gz*2,22,0);ctx.fillStyle=GOLD;ctx.fill();rr(bx,by,bw,22,11);ctx.lineWidth=2;ctx.strokeStyle='#fff';ctx.stroke();
  const mx=bx+bw*m;ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(mx,by-4);ctx.lineTo(mx-8,by-16);ctx.lineTo(mx+8,by-16);ctx.fill();ctx.fillRect(mx-2,by-2,4,26);
  fl.forEach(q=>txt(q.s,q.x,q.y,24,q.c,'center','900'));taskHud(t,dur,'Damage: '+dmg+' / '+goal);}};return tk;}

/* ---------- TASK 6: Ticket to Finale (week 9) ---------- */
function mkTicket(){const D=G.D,mul=spd(),mir=G.twist==='mirror',dur=24,need=.72,zw=D.key==='practice'?.15:D.key==='hard'?.11:.085;let t=0,x=.5,v=0,inZ=0,gust=0,gt=1.5,bub=[],zc=.5;
 const LINES=['Scout, look here!','Come sit with me!','Just one selfie?','Your friends are calling!','Kahani who?','Help me with this!'];
 const tk={title:'TICKET TO FINALE',desc:'The golden ticket is a direct pass to the last week!\nKeep the ticket inside the moving GOLD spotlight. Hate\'s distractions push it around.\nMove the MOUSE (or drag your finger), or use LEFT / RIGHT (A / D) to steer.'+(mir?'\nMIRROR ROOM: controls are swapped!':''),goalText:'Stay in the spotlight '+Math.round(need*100)+'% of '+dur+' s to win the ticket',done:false,tdelta:0,
 get score(){return clamp(inZ/(dur*need),0,1);},
 update(dt){t+=dt;gt-=dt;if(gt<=0){gt=rand(1,2.2)/mul;gust=rand(-1,1)*(.55+.5*(t/dur));if(Math.abs(gust)>.35)bub.push({s:pick(LINES),x:gust>0?rand(120,360):rand(600,840),y:rand(150,260),t:0});}
  let ax=0;if(keys.ArrowLeft||keys.KeyA)ax-=1;if(keys.ArrowRight||keys.KeyD)ax+=1;if(mir)ax=-ax;
  v+=gust*dt*1.3*mul+rand(-1,1)*dt*.5;if(ax)v+=ax*dt*3;else if((P.down||performance.now()-P.moved<4000)){const px=clamp(((mir?W-P.x:P.x)-180)/600,0,1);v+=(px-x)*dt*7;}
  v*=1-Math.min(1,dt*2.6);x+=v*dt;if(x<0){x=0;v=Math.abs(v)*.4;}if(x>1){x=1;v=-Math.abs(v)*.4;}
  zc=.5+.3*Math.sin(t*.55*mul)+.08*Math.sin(t*1.7);if(Math.abs(x-zc)<zw)inZ+=dt;
  bub.forEach(b=>b.t+=dt);bub=bub.filter(b=>b.t<1.6);if(inZ>=dur*need){tk.done=true;sfx.win();}else if(t>=dur)tk.done=true;},
 draw(){ctx.fillStyle='rgba(6,2,14,.6)';ctx.fillRect(0,59,W,H);const X=v=>180+600*v,inz=Math.abs(x-zc)<zw;
  ctx.save();ctx.globalCompositeOperation='lighter';const sg=ctx.createRadialGradient(X(zc),330,5,X(zc),330,150);sg.addColorStop(0,'rgba(255,220,120,.45)');sg.addColorStop(1,'rgba(255,220,120,0)');ctx.fillStyle=sg;ctx.beginPath();ctx.moveTo(X(zc)-14,60);ctx.lineTo(X(zc)+14,60);ctx.lineTo(X(zc)+600*zw+30,420);ctx.lineTo(X(zc)-600*zw-30,420);ctx.fill();ctx.restore();
  rr(170,322,620,16,8);ctx.fillStyle='rgba(255,255,255,.12)';ctx.fill();rr(X(zc-zw),318,1200*zw,24,8);ctx.fillStyle='rgba(245,197,66,.55)';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=GOLD;ctx.stroke();
  ctx.save();ctx.translate(X(x),300);ctx.rotate(v*.35);if(inz){ctx.shadowColor=GOLD;ctx.shadowBlur=30;}rr(-52,-26,104,52,8);const tg=ctx.createLinearGradient(0,-26,0,26);tg.addColorStop(0,'#fff3b0');tg.addColorStop(1,'#d89a12');ctx.fillStyle=tg;ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#fff';ctx.stroke();ctx.shadowBlur=0;txt('TICKET',0,-8,15,'#3a1a00','center','900',false);txt('TO FINALE',0,10,12,'#3a1a00','center','900',false);ctx.restore();
  bub.forEach(b=>{ctx.globalAlpha=clamp(1.6-b.t,0,1);rr(b.x-90,b.y-18,180,36,18);ctx.fillStyle='rgba(255,79,154,.92)';ctx.fill();txt(b.s,b.x,b.y,14,'#fff','center','800',false);ctx.globalAlpha=1;});
  person(110,500,1.1,CH.love({pose:'wave'}));person(850,500,1.1,CH.scout({mood:inz?'smile':'shock',bob:false}));
  bar(300,470,360,14,inZ/(dur*need),TEAL);txt('In the spotlight',300,456,12,'#cdbbe8','left','700',false);txt(inz?'IN THE ZONE!':'GET BACK IN!',480,380,22,inz?GOLD:RED,'center','900');
  taskHud(t,dur,'Spotlight time: '+inZ.toFixed(1)+' / '+(dur*need).toFixed(1)+'s'+(mir?'   (MIRRORED)':''));}};return tk;}
TASKS.push({make:mkBoxing},{make:mkCake},{make:mkRation},{make:mkDodge},{make:mkJail},{make:mkTicket});

/* ---------- loop ---------- */
let last=performance.now();
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;try{tick(dt);}catch(e){console.error(e);window.__lastErr=e;}requestAnimationFrame(frame);}
window.step=(n=1,dt=1/60)=>{for(let i=0;i<n;i++)tick(dt);};
function tick(dt){if(CG.inAd)return;clock+=dt;T+=dt;
 const st=ST[S];if(st.update)st.update(dt);
 ctx.setTransform(K,0,0,K,0,0);ctx.save();if(fx.shake>0){ctx.translate(rand(-8,8)*fx.shake*2,rand(-8,8)*fx.shake*2);fx.shake-=dt;}
 ctx.clearRect(0,0,W,H);st.draw();ui.forEach(drawBtn);
 for(const p of parts){p.t-=dt;p.vy+=380*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;}parts=parts.filter(p=>p.t>0);for(const p of parts){ctx.fillStyle=p.c;ctx.globalAlpha=clamp(p.t,0,1);ctx.fillRect(p.x,p.y,p.r,p.r*1.6);}ctx.globalAlpha=1;
 ctx.restore();
 ctx.drawImage(vig,0,0,W,H);
 if(fx.flash>0){ctx.fillStyle=fx.fcol;ctx.globalAlpha=Math.min(.4,fx.flash);ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;fx.flash-=dt;}
 muteIcon();musicTick();CG.track(!['title','help','intro','win','lose'].includes(S));
 toasts.forEach((t,i)=>{t.t-=dt;const a=clamp(t.t,0,1);ctx.globalAlpha=a;rr(280,H-80-i*40,400,32,16);ctx.fillStyle='rgba(0,0,0,.8)';ctx.fill();txt(t.m,480,H-64-i*40,16,t.c,'center','700',false);ctx.globalAlpha=1;});toasts=toasts.filter(t=>t.t>0);}
go('title');requestAnimationFrame(frame);
CG.init({keys:['practice','hard','pro'].flatMap(k=>['bbsc_best_'+k,'bbsc_won_'+k]),mute:on=>{if(on){CG.saved=muted;muted=true;try{if(AC)AC.suspend()}catch(e){}}else{muted=CG.saved;try{if(AC)AC.resume()}catch(e){}}}});
