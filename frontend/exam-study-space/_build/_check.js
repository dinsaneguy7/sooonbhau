
"use strict";
const DATA = JSON.parse(document.getElementById("payload").textContent);
const UNITS = DATA.units, AIDS = DATA.aids;
const ALL = []; UNITS.forEach(u=>u.sections.forEach(s=>ALL.push({...s, unit:u})));
const BYID = Object.fromEntries(ALL.map(s=>[s.id,s]));
const TOTAL = ALL.length, TOTAL_WORDS = ALL.reduce((a,s)=>a+s.words,0);
const KEY = "examStudySpace.v1";

/* ---------------- storage (sandbox-safe) ---------------- */
const store = {
  ok:true,
  load(){ try{ const v=localStorage.getItem(KEY); return v?JSON.parse(v):null; }catch(e){ this.ok=false; return null; } },
  save(v){ try{ localStorage.setItem(KEY,JSON.stringify(v)); }catch(e){ this.ok=false; document.getElementById("storageWarn").style.display="block"; } }
};
function defaultExam(){ const d=new Date(); d.setDate(d.getDate()+1); d.setHours(9,0,0,0); return d.getTime(); }
let state = store.load() || { done:[], exam:defaultExam(), streak:0, boxes:{}, started:Date.now(), milestones:[], theme:"dark" };
function applyTheme(t){
  const theme = t==="light" ? "light" : "dark";
  document.documentElement.dataset.theme = theme;
  const btn = document.getElementById("themeBtn");
  if(btn) btn.textContent = theme==="light" ? "🌙 Night" : "☀️ Day";
}
applyTheme(state.theme);
document.getElementById("themeBtn").onclick=()=>{
  state.theme = state.theme==="light" ? "dark" : "light";
  applyTheme(state.theme);
  persist();
};
if(!state.done) state.done=[];
if(!state.milestones) state.milestones=[];
if(!store.ok) document.getElementById("storageWarn").style.display="block";
const doneSet = new Set(state.done);
function persist(){ store.save(state); }
function currentSection(){ return ALL.find(s=>!doneSet.has(s.id)) || null; }
function isUnlocked(id){ const cur=currentSection(); return doneSet.has(id) || (cur && cur.id===id); }
function idx(id){ return ALL.findIndex(s=>s.id===id); }

/* ---------------- helpers ---------------- */
const $ = q=>document.querySelector(q);
function el(html){ const t=document.createElement("template"); t.innerHTML=html.trim(); return t.content.firstChild; }
function esc(s){ return s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
function miniMd(s){ return esc(s).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>"); }
function toast(msg,big){ const t=el(`<div class="toast${big?" big":""}">${msg}</div>`); $("#toasts").appendChild(t); setTimeout(()=>{t.style.opacity="0"; t.style.transition="opacity .4s"; setTimeout(()=>t.remove(),400);}, big?4200:2800); }
function confetti(n=46){
  const colors=["#f59e0b","#ec4899","#22c55e","#38bdf8","#a78bfa","#ffd166","#f472b6"];
  for(let i=0;i<n;i++){
    const c=el(`<span class="confetti"></span>`);
    c.style.left=Math.random()*100+"vw";
    c.style.background=colors[i%colors.length];
    c.style.animationDuration=(0.9+Math.random()*1.1)+"s";
    c.style.animationDelay=(Math.random()*0.35)+"s";
    c.style.transform=`rotate(${Math.random()*360}deg)`;
    document.body.appendChild(c); setTimeout(()=>c.remove(),2600);
  }
}
function fmtDur(ms){
  if(ms<0) ms=0;
  const s=Math.floor(ms/1000), d=Math.floor(s/86400), h=Math.floor(s%86400/3600), m=Math.floor(s%3600/60), ss=s%60;
  return (d>0? d+"d ":"")+String(h).padStart(2,"0")+":"+String(m).padStart(2,"0")+":"+String(ss).padStart(2,"0");
}

/* ---------------- progress UI ---------------- */
function remaining(){ return ALL.filter(s=>!doneSet.has(s.id)); }
function remainingMin(){ return remaining().reduce((a,s)=>a+s.min,0); }
function updateProgress(){
  const done=doneSet.size, pct=Math.round(done/TOTAL*100);
  $("#overallFill").style.width=pct+"%";
  $("#overallText").innerHTML=`<b>${done}/${TOTAL}</b> sections · <b>${pct}%</b> of syllabus · ${TOTAL-done} remaining`;
  $("#stDone").textContent=done; $("#stLeft").textContent=TOTAL-done; $("#stStreak").textContent=state.streak;
  const rem=remainingMin();
  $("#nagText").innerHTML = done===TOTAL
    ? `🏆 <b>All ${TOTAL} sections complete.</b> Revision mode unlocked — revisit anything, anytime.`
    : `🔥 <b>${TOTAL-done} sections left</b> (≈${rem} min of reading) · next up: <b>${esc(currentSection().title.slice(0,60))}</b>`;
  const hrs=(state.exam-Date.now())/3600000;
  const chip=$("#paceChip");
  if(done===TOTAL){ chip.textContent="✅ MISSION COMPLETE"; chip.className="pace ok"; }
  else if(hrs<=0){ chip.textContent="⏰ EXAM TIME — good luck!"; chip.className="pace hot"; }
  else if(rem/60 < hrs*0.3){ chip.textContent="🙂 Comfortable pace"; chip.className="pace ok"; }
  else if(rem/60 < hrs*0.55){ chip.textContent="⚡ Steady — keep moving"; chip.className="pace mid"; }
  else { chip.textContent="🔥 Crunch mode — no breaks"; chip.className="pace hot"; }
  renderSidebar();
}
function tick(){
  $("#countdown").textContent="⏳ "+fmtDur(state.exam-Date.now());
  const hrs=(state.exam-Date.now())/3600000, rem=remainingMin(), chip=$("#paceChip");
  if(doneSet.size<TOTAL && hrs>0){
    if(rem/60 < hrs*0.3){ chip.textContent="🙂 Comfortable pace"; chip.className="pace ok"; }
    else if(rem/60 < hrs*0.55){ chip.textContent="⚡ Steady — keep moving"; chip.className="pace mid"; }
    else { chip.textContent="🔥 Crunch mode — no breaks"; chip.className="pace hot"; }
  }
}
setInterval(tick,1000);

/* ---------------- sidebar ---------------- */
let openId=null;
function renderSidebar(){
  const cur=currentSection();
  const list=$("#unitList"); list.innerHTML="";
  UNITS.forEach(u=>{
    const done=u.sections.filter(s=>doneSet.has(s.id)).length;
    const ud=el(`<div class="unit" style="--uacc:${u.acc};--uacc2:${u.acc2}">
      <div class="unit-head"><span class="ue">${u.emoji}</span><span class="ut">${esc(u.title)}</span><span class="uc">${done}/${u.sections.length}</span></div>
      <div class="unit-bar"><i style="width:${done/u.sections.length*100}%"></i></div></div>`);
    u.sections.forEach(s=>{
      const isDone=doneSet.has(s.id), isCur=cur&&cur.id===s.id, locked=!isDone&&!isCur;
      const ic=isDone?"✅":isCur?"▶️":"🔒";
      const part=s.part?` ·${s.part[0]}/${s.part[1]}`:"";
      const row=el(`<div class="sec ${isDone?"done":""} ${isCur?"current":""} ${locked?"locked":""} ${openId===s.id?"open":""}" data-id="${s.id}">
        <span class="ic">${ic}</span><span class="st">${esc(s.title)}${part}</span><span class="sm">${s.min}m</span></div>`);
      row.addEventListener("click",()=>{
        openSection(s.id); $("#sidebar").classList.remove("open");
      });
      ud.appendChild(row);
    });
    list.appendChild(ud);
  });
  const c=list.querySelector(".sec.current"); if(c) c.scrollIntoView({block:"nearest"});
}

/* ---------------- search ---------------- */
$("#search").addEventListener("input",e=>{
  const q=e.target.value.trim().toLowerCase(), box=$("#searchResults");
  box.innerHTML="";
  if(q.length<2) return;
  const hits=ALL.filter(s=>s.title.toLowerCase().includes(q)||s.text.toLowerCase().includes(q)).slice(0,14);
  if(!hits.length){ box.innerHTML=`<div class="sr">No matches for “${esc(q)}”.</div>`; return; }
  hits.forEach(s=>{
    let snip="";
    const p=s.text.toLowerCase().indexOf(q);
    if(p>=0) snip="…"+esc(s.text.slice(Math.max(0,p-45),p+75)).replace(/\n/g," ")+"…";
    const locked=!isUnlocked(s.id);
    const r=el(`<div class="sr">${locked?"🔒 ":""}<b>${s.unit.emoji} ${esc(s.title)}</b><span class="snip">${snip||s.unit.title}</span></div>`);
    r.addEventListener("click",()=>{
      openSection(s.id); e.target.value=""; box.innerHTML=""; $("#sidebar").classList.remove("open");
    });
    box.appendChild(r);
  });
});

/* ---------------- section rendering ---------------- */
let viewMode="study", gateObserver=null, readPct=0;
function openSection(id){
  const s=BYID[id]; if(!s) return;
  openId=id; viewMode="study"; readPct=0;
  const u=s.unit, isDone=doneSet.has(id);
  document.documentElement.style.setProperty("--acc",u.acc);
  document.documentElement.style.setProperty("--acc2",u.acc2);
  const partChip=s.part?`<span class="chip part">PART ${s.part[0]} OF ${s.part[1]} — consecutive, nothing skipped</span>`:"";
  const crumbs=[`<span class="u-chip">${u.emoji} ${esc(u.title)}</span>`].concat(s.crumbs.map(c=>`<span>› ${esc(c)}</span>`)).join("");
  const view=$("#sectionView");
  view.innerHTML=`
    <div class="sec-head">
      <div class="crumbs">${crumbs}</div>
      <div class="sec-title">${esc(s.title)}</div>
      <div class="sec-meta">
        <span class="chip orig">✔ 100% ORIGINAL CONTENT</span>
        ${partChip}
        <span class="chip">${s.words.toLocaleString()} words · ~${s.min} min</span>
        ${isDone?'<span class="chip donechip">✅ COMPLETED — review mode</span>':""}
        <span class="viewtoggle">
          <button id="vtStudy" class="on">🎨 Study view</button>
          <button id="vtSource">📜 Exact source</button>
        </span>
      </div>
      <div class="readbar"><i id="readFill"></i></div>
    </div>
    <div id="contentMount"></div>
    <div id="gateMount"></div>`;
  renderContent(s);
  renderGate(s);
  $("#vtStudy").addEventListener("click",()=>{ viewMode="study"; $("#vtStudy").classList.add("on"); $("#vtSource").classList.remove("on"); renderContent(s); renderGate(s); });
  $("#vtSource").addEventListener("click",()=>{ viewMode="source"; $("#vtSource").classList.add("on"); $("#vtStudy").classList.remove("on"); renderContent(s); renderGate(s); });
  $("#main").scrollTo({top:0});
  renderSidebar();
  // anchor links inside original content (TOC)
  view.querySelectorAll("a[data-anchor]").forEach(a=>{
    a.addEventListener("click",ev=>{
      ev.preventDefault();
      const slug=a.getAttribute("data-anchor").replace(/^#/,"");
      let target=(u.slugs&&u.slugs[slug]);
      if(!target){ for(const uu of UNITS){ if(uu.slugs[slug]){ target=uu.slugs[slug]; break; } } }
      if(target){ openSection(target); }
      else toast("Anchor not found in this unit.");
    });
  });
}
function renderContent(s){
  const mount=$("#contentMount");
  if(viewMode==="source"){
    mount.innerHTML=`<div class="srcnote">📜 <b>Verbatim source</b> — every character of this section exactly as in <code>${esc(s.unit.file)}</code> (file MD5 <code>${s.unit.md5}</code>). The formatted Study View contains the identical content; this view proves it.</div>
      <pre class="rawsrc">${esc(s.raw)}</pre>`;
    return;
  }
  mount.innerHTML=`<div class="orig-content">${s.html}</div>`;
  // exam-definition chips (UI decoration only — original heading text untouched)
  mount.querySelectorAll("h2,h3,h4").forEach(h=>{
    if(/\b(definition|meaning)\b/i.test(h.textContent) && h.textContent.length<90){
      h.appendChild(el(`<span class="defchip">📌 EXAM DEF</span>`));
    }
  });
  // interactive skill checkboxes (state kept separately; original label text untouched)
  mount.querySelectorAll(".taskbox").forEach((cb,i)=>{
    const k=s.id+":"+i;
    cb.checked=!!state.boxes[k];
    cb.addEventListener("change",()=>{ state.boxes[k]=cb.checked; persist(); });
  });
  renderAids(s,mount);
  if(s.id==="u3-08") renderMLLab(mount);
  if(typeof window.renderUnitLabs==="function") window.renderUnitLabs(s, mount);
  mount.appendChild(el(`<div id="sentinel" style="height:2px"></div>`));
}
function renderMLLab(mount){
  const lab=el(`<div class="ml-lab">
    <div class="ml-lab-head"><b>🔬 INTERACTIVE PLAYGROUND: HOW CLASSIFICATION ALGORITHMS THINK</b><span class="aid-badge">CLICK ANYWHERE ON THE PLOT TO MOVE ★</span></div>
    <div class="ml-tabs">
      <button class="ml-tab on" data-algo="knn">1. KNN (Neighbors)</button>
      <button class="ml-tab" data-algo="logreg">2. Logistic Regression</button>
      <button class="ml-tab" data-algo="nb">3. Naive Bayes</button>
      <button class="ml-tab" data-algo="tree">4. Decision Tree</button>
    </div>
    <div class="ml-grid">
      <div>
        <div class="ml-canvas-wrap"><canvas id="mlCanvas" width="340" height="280"></canvas></div>
        <div class="ml-controls" id="mlControls"></div>
      </div>
      <div class="ml-info">
        <div class="ml-pred" id="mlPred"></div>
        <div class="ml-box" id="mlAnalogy"></div>
        <div class="ml-box" id="mlHow"></div>
      </div>
    </div>
  </div>`);
  mount.appendChild(lab);
  const pts=[
    {x:0.18,y:0.22,c:0},{x:0.25,y:0.35,c:0},{x:0.15,y:0.48,c:0},{x:0.32,y:0.20,c:0},{x:0.38,y:0.38,c:0},{x:0.28,y:0.55,c:0},{x:0.44,y:0.26,c:0},{x:0.22,y:0.68,c:0},
    {x:0.65,y:0.78,c:1},{x:0.78,y:0.68,c:1},{x:0.82,y:0.84,c:1},{x:0.58,y:0.64,c:1},{x:0.72,y:0.52,c:1},{x:0.88,y:0.58,c:1},{x:0.62,y:0.86,c:1},{x:0.50,y:0.76,c:1}
  ];
  let algo="knn", kVal=3, test={x:0.48,y:0.50};
  const cv=lab.querySelector("#mlCanvas"), ctx=cv.getContext("2d");
  const W=cv.width, H=cv.height;
  const INFO={
    knn:{
      analogy:`<h4>🏠 Everyday Analogy: Moving to a New Neighborhood</h4>Suppose you move into a new house (★) and people want to guess if you own a dog (Blue) or a cat (Orange). <b>KNN doesn't learn any formula</b> — it just looks at your <b>K closest neighbors</b> and takes a majority vote!`,
      how:`<h4>⚙️ How It Works</h4>1. Measure distance from ★ to every training point.<br>2. Pick the <b>K</b> nearest points.<br>3. Majority class wins. (Try changing <b>K</b> below to see the vote flip near the border!)`
    },
    logreg:{
      analogy:`<h4>📈 Everyday Analogy: Exam Pass Probability</h4>Imagine predicting <b>Pass (Blue) vs Fail (Orange)</b> from Study Hours & Practice Tests. Logistic Regression draws a <b>straight dividing line</b> and uses an <b>S-curve (sigmoid)</b> to output a probability from 0% to 100%.`,
      how:`<h4>⚙️ How It Works</h4>1. Computes a weighted score <code>z = w1·x + w2·y + b</code>.<br>2. Squashes <code>z</code> into <code>0%–100%</code> via <code>1 / (1 + e^-z)</code>.<br>3. If probability ≥ 50% → Blue, else Orange.`
    },
    nb:{
      analogy:`<h4>🕵️ Everyday Analogy: Detective Counting Independent Clues</h4>Like a <b>spam filter</b> checking words ("FREE", "WIN"), Naive Bayes assumes each feature is an <b>independent clue</b>. It checks how likely ★'s X-position and Y-position are for Blue vs Orange separately, then multiplies them!`,
      how:`<h4>⚙️ How It Works</h4>1. Learns the mean & spread (bell curve) of X and Y for each class.<br>2. Multiplies <code>P(x|Class) × P(y|Class) × P(Class)</code>.<br>3. Picks the class with higher posterior probability.`
    },
    tree:{
      analogy:`<h4>❓ Everyday Analogy: Playing "20 Questions"</h4>A Decision Tree asks a sequence of <b>Yes/No questions</b> (like a flowchart): <i>"Is Study Hours &gt; 52%?"</i> → if No, <i>"Is Practice &gt; 62%?"</i>. This chops the space into neat rectangular boxes!`,
      how:`<h4>⚙️ How It Works</h4>1. Splits data along one axis at a time (e.g. <code>x &gt; 0.52</code>) to maximize purity.<br>2. Repeats recursively.<br>3. ★ is classified by whichever <b>if/else box</b> it lands in.`
    }
  };
  function statsFor(c){
    const sub=pts.filter(p=>p.c===c);
    const mx=sub.reduce((a,p)=>a+p.x,0)/sub.length, my=sub.reduce((a,p)=>a+p.y,0)/sub.length;
    const vx=sub.reduce((a,p)=>a+(p.x-mx)**2,0)/sub.length, vy=sub.reduce((a,p)=>a+(p.y-my)**2,0)/sub.length;
    return {mx,my,sx:Math.sqrt(vx),sy:Math.sqrt(vy)};
  }
  const st0=statsFor(0), st1=statsFor(1);
  function gauss(v,m,s){ return Math.exp(-0.5*((v-m)/s)**2)/(s*Math.sqrt(2*Math.PI)); }
  function predict(x,y){
    if(algo==="knn"){
      const dists=pts.map((p,i)=>({i,c:p.c,x:p.x,y:p.y,d:Math.hypot(p.x-x,p.y-y)})).sort((a,b)=>a.d-b.d);
      const top=dists.slice(0,kVal);
      const b=top.filter(p=>p.c===1).length, o=kVal-b;
      return {cls:b>=o?1:0, top, txt:`KNN (K=${kVal}): ${b} Blue vs ${o} Orange → <b>${b>=o?"BLUE (Pass)":"ORANGE (Fail)"}</b>`};
    }
    if(algo==="logreg"){
      const z=6.5*(x-0.50)+5.5*(y-0.50);
      const p=1/(1+Math.exp(-z));
      return {cls:p>=0.5?1:0, p, txt:`Logistic Regression: P(Blue) = <b>${Math.round(p*100)}%</b> → <b>${p>=0.5?"BLUE (Pass)":"ORANGE (Fail)"}</b>`};
    }
    if(algo==="nb"){
      const l0=gauss(x,st0.mx,st0.sx)*gauss(y,st0.my,st0.sy);
      const l1=gauss(x,st1.mx,st1.sx)*gauss(y,st1.my,st1.sy);
      const p=l1/(l0+l1+1e-12);
      return {cls:p>=0.5?1:0, p, txt:`Naive Bayes: P(Blue|x,y) = <b>${Math.round(p*100)}%</b> → <b>${p>=0.5?"BLUE (Pass)":"ORANGE (Fail)"}</b>`};
    }
    const cls=(x>0.52 || (x<=0.52 && y>0.62))?1:0;
    const rule=x>0.52?"x > 0.52 → Blue":(y>0.62?"x ≤ 0.52 AND y > 0.62 → Blue":"x ≤ 0.52 AND y ≤ 0.62 → Orange");
    return {cls, txt:`Decision Tree Rule: <code>${rule}</code> → <b>${cls===1?"BLUE (Pass)":"ORANGE (Fail)"}</b>`};
  }
  function draw(){
    const isLight=document.documentElement.getAttribute("data-theme")==="light";
    ctx.clearRect(0,0,W,H);
    ctx.fillStyle=isLight?"#f8fafc":"#0b1020"; ctx.fillRect(0,0,W,H);
    if(algo==="logreg"){
      const g=ctx.createLinearGradient(0,H,W,0);
      g.addColorStop(0,"rgba(249,115,22,0.22)"); g.addColorStop(0.5,"rgba(148,163,184,0.06)"); g.addColorStop(1,"rgba(56,189,248,0.24)");
      ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
      ctx.strokeStyle=isLight?"#0284c7":"#38bdf8"; ctx.lineWidth=2; ctx.setLineDash([6,4]);
      ctx.beginPath(); ctx.moveTo(0.92*W,0); ctx.lineTo(0.08*W,H); ctx.stroke(); ctx.setLineDash([]);
    } else if(algo==="tree"){
      ctx.fillStyle="rgba(249,115,22,0.14)"; ctx.fillRect(0,(1-0.62)*H,0.52*W,0.62*H);
      ctx.fillStyle="rgba(56,189,248,0.14)"; ctx.fillRect(0.52*W,0,0.48*W,H); ctx.fillRect(0,0,0.52*W,(1-0.62)*H);
      ctx.strokeStyle=isLight?"#7c3aed":"#a78bfa"; ctx.lineWidth=2; ctx.setLineDash([5,4]);
      ctx.beginPath(); ctx.moveTo(0.52*W,0); ctx.lineTo(0.52*W,H); ctx.moveTo(0,(1-0.62)*H); ctx.lineTo(0.52*W,(1-0.62)*H); ctx.stroke(); ctx.setLineDash([]);
    } else if(algo==="nb"){
      [[st0,"249,115,22"],[st1,"56,189,248"]].forEach(([st,rgb])=>{
        ctx.strokeStyle=`rgba(${rgb},0.65)`; ctx.fillStyle=`rgba(${rgb},0.10)`; ctx.lineWidth=1.5;
        ctx.beginPath(); ctx.ellipse(st.mx*W,(1-st.my)*H,st.sx*W*1.6,st.sy*H*1.6,0,0,Math.PI*2); ctx.fill(); ctx.stroke();
      });
    }
    const res=predict(test.x,test.y);
    if(algo==="knn"){
      res.top.forEach(p=>{
        ctx.strokeStyle=isLight?"#475569":"#cbd5e1"; ctx.lineWidth=1.5; ctx.setLineDash([3,3]);
        ctx.beginPath(); ctx.moveTo(test.x*W,(1-test.y)*H); ctx.lineTo(p.x*W,(1-p.y)*H); ctx.stroke();
      });
      ctx.setLineDash([]);
    }
    pts.forEach(p=>{
      const px=p.x*W, py=(1-p.y)*H;
      const isNbr=algo==="knn" && res.top.some(t=>t.x===p.x&&t.y===p.y);
      ctx.beginPath(); ctx.arc(px,py,isNbr?7.5:5.5,0,Math.PI*2);
      ctx.fillStyle=p.c===1?"#0ea5e9":"#f97316"; ctx.fill();
      ctx.lineWidth=isNbr?2.5:1.5; ctx.strokeStyle=isNbr?(isLight?"#0f172a":"#ffffff"):"rgba(255,255,255,0.6)"; ctx.stroke();
    });
    const tx=test.x*W, ty=(1-test.y)*H;
    ctx.fillStyle=res.cls===1?"#0ea5e9":"#f97316";
    ctx.strokeStyle=isLight?"#0f172a":"#ffffff"; ctx.lineWidth=2;
    ctx.beginPath(); ctx.arc(tx,ty,9,0,Math.PI*2); ctx.fill(); ctx.stroke();
    ctx.fillStyle="#ffffff"; ctx.font="bold 11px sans-serif"; ctx.textAlign="center"; ctx.textBaseline="middle"; ctx.fillText("★",tx,ty+0.5);
    lab.querySelector("#mlPred").innerHTML=res.txt;
    lab.querySelector("#mlAnalogy").innerHTML=INFO[algo].analogy;
    lab.querySelector("#mlHow").innerHTML=INFO[algo].how;
    const ctrl=lab.querySelector("#mlControls");
    ctrl.innerHTML=algo==="knn"?`<span>K = <b id="kOut">${kVal}</b></span><input type="range" min="1" max="7" step="2" value="${kVal}" id="kSlider"><span>(Odd K avoids ties)</span>`:`<span>Click anywhere on the chart to test a new ★ point.</span>`;
    const sl=ctrl.querySelector("#kSlider");
    if(sl) sl.oninput=()=>{ kVal=+sl.value; draw(); };
  }
  lab.querySelectorAll(".ml-tab").forEach(b=>b.onclick=()=>{
    lab.querySelectorAll(".ml-tab").forEach(x=>x.classList.remove("on"));
    b.classList.add("on"); algo=b.dataset.algo; draw();
  });
  cv.onclick=e=>{
    const r=cv.getBoundingClientRect();
    test.x=Math.max(0.05,Math.min(0.95,(e.clientX-r.left)/r.width));
    test.y=Math.max(0.05,Math.min(0.95,1-(e.clientY-r.top)/r.height));
    draw();
  };
  draw();
}
function renderAids(s,mount){
  const aid=AIDS.sections[s.id];
  if(!aid) return;
  const zone=el(`<div class="aids">
    <div class="aids-head"><b>🧠 MEMORY BOOSTERS</b><span class="aid-badge">ADDED STUDY AID — NOT PART OF THE ORIGINAL NOTES</span></div>
  </div>`);
  (aid.diagrams||[]).forEach(d=>{ const g=buildDiagram(d); if(g) zone.appendChild(g); });
  if(aid.cards&&aid.cards.length){
    const grid=el(`<div class="aid-cards"></div>`);
    const icons={mnemonic:"🧠",confusion:"⚠️",exam:"🎯",tip:"💡"};
    aid.cards.forEach(c=>{
      grid.appendChild(el(`<div class="aid-card ${c.type}"><div class="ac-t">${icons[c.type]||"💡"} ${esc(c.title)}</div><div class="ac-b">${miniMd(c.body)}</div></div>`));
    });
    zone.appendChild(grid);
  }
  mount.appendChild(zone);
}
function renderGate(s){
  const mount=$("#gateMount"); mount.innerHTML="";
  const isDone=doneSet.has(s.id);
  const i=idx(s.id), next=ALL[i+1];
  if(isDone){
    const g=el(`<div class="gate"><div class="hint">✅ You completed this section. Review as often as you like — it stays unlocked forever.</div>
      <div class="nextrow">${next?`<button id="nextBtn">Next: ${esc(next.title.slice(0,55))} →</button>`:`<button id="nextBtn">🏆 Finish line</button>`}
      ${i>0?`<button class="navbtn" id="prevBtn">← Previous</button>`:""}</div></div>`);
    mount.appendChild(g);
    $("#nextBtn").addEventListener("click",()=>{ if(next) openSection(next.id); else showDone(); });
    if($("#prevBtn")) $("#prevBtn").addEventListener("click",()=>openSection(ALL[i-1].id));
    return;
  }
  const g=el(`<div class="gate">
    <div class="hint" id="gateHint">📖 Scroll through the whole section (both views count). The button unlocks at the bottom — opening alone never marks it read.</div>
    <button id="completeBtn" disabled>🔒 Reach the bottom to unlock</button>
    <div class="nextrow" id="afterRow" style="display:none"></div>
  </div>`);
  mount.appendChild(g);
  const btn=$("#completeBtn");
  if(gateObserver) gateObserver.disconnect();
  const sentinel=$("#sentinel");
  if(sentinel){
    gateObserver=new IntersectionObserver(entries=>{
      entries.forEach(en=>{
        if(en.isIntersecting && viewMode==="study" || en.isIntersecting && viewMode==="source"){
          btn.disabled=false; btn.textContent="✅ Mark as Read — complete this section";
          $("#gateHint").textContent="🎉 Bottom reached! Lock it in and keep the chain alive:";
        }
      });
    },{root:$("#main"),threshold:0});
    gateObserver.observe(sentinel);
  } else { btn.disabled=false; btn.textContent="✅ Mark as Read — complete this section"; }
  btn.addEventListener("click",()=>completeSection(s));
}
$("#main").addEventListener("scroll",()=>{
  const m=$("#main");
  const pct=Math.min(100,Math.round(m.scrollTop/(m.scrollHeight-m.clientHeight||1)*100));
  const f=$("#readFill"); if(f) f.style.width=pct+"%";
});
function completeSection(s){
  if(doneSet.has(s.id)) return;
  doneSet.add(s.id); state.done=ALL.filter(x=>doneSet.has(x.id)).map(x=>x.id);
  state.streak=(state.streak||0)+1; persist();
  confetti();
  const left=TOTAL-doneSet.size;
  toast(`✅ <b>${esc(s.title.slice(0,48))}</b> complete! ${left>0?`<b>${left}</b> to go — momentum is everything.`:"That was the LAST one!"}`,true);
  const pct=Math.round(doneSet.size/TOTAL*100);
  [25,50,75].forEach(m=>{
    if(pct>=m && !state.milestones.includes(m)){
      state.milestones.push(m); persist();
      setTimeout(()=>{ toast(m===50?"🌗 HALFWAY THERE — 50% of the syllabus is banked!":m===25?"🌱 25% done — the hardest part (starting) is over.":"🚀 75% — the finish line is in sight!",true); confetti(30); },700);
    }
  });
  updateProgress();
  const i=idx(s.id), next=ALL[i+1];
  const row=$("#afterRow");
  if(row){
    row.style.display="flex";
    $("#completeBtn").style.display="none";
    $("#gateHint").innerHTML="✅ Section banked. Don't break the chain:";
    row.innerHTML=`${next?`<button id="nextBtn">Next: ${esc(next.title.slice(0,55))} →</button>`:`<button id="nextBtn">🏆 Claim your trophy</button>`}
      <button class="navbtn" id="stayBtn">Stay & review</button>`;
    $("#nextBtn").addEventListener("click",()=>{ if(next) openSection(next.id); else showDone(); });
    $("#stayBtn").addEventListener("click",()=>openSection(s.id));
  }
  if(doneSet.size===TOTAL){ setTimeout(showDone,900); }
}
function showDone(){
  const mins=Math.round((Date.now()-(state.started||Date.now()))/60000);
  $("#doneStats").innerHTML=`<b>${TOTAL}</b> sections · <b>${TOTAL_WORDS.toLocaleString()}</b> words · 4 units · finished in <b>${mins}</b> minutes of session time.`;
  const rev=$("#revLinks"); rev.innerHTML="";
  UNITS.forEach(u=>{
    const qs=u.sections.find(s=>s.title==="Quick Revision Sheet");
    if(qs){ const b=el(`<button class="dg-btn">${u.emoji} ${esc(u.title)} revision</button>`); b.addEventListener("click",()=>{ $("#doneOverlay").style.display="none"; openSection(qs.id); }); rev.appendChild(b); }
  });
  $("#doneOverlay").style.display="flex"; confetti(90);
}
$("#doneClose").addEventListener("click",()=>$("#doneOverlay").style.display="none");

/* ---------------- diagram builders ---------------- */
function chainDg(cfg){
  const g=el(`<div class="dg"><div class="dg-title">🔧 ${esc(cfg.title)}</div></div>`);
  const wrap=el(`<div class="chain ${cfg.layout||""}"></div>`);
  const detail=el(`<div class="dg-detail">👆 Click any stage to see what happens there.</div>`);
  cfg.nodes.forEach((nd,i)=>{
    if(i>0 && cfg.layout!=="grid" && cfg.layout!=="v") wrap.appendChild(el(`<span class="carrow">→</span>`));
    if(i>0 && cfg.layout==="v") wrap.appendChild(el(`<span class="carrow" style="text-align:center">↓</span>`));
    const b=el(`<button class="cnode${nd.hot?" hot":""}">${nd.label}${nd.sub?`<small>${nd.sub}</small>`:""}</button>`);
    b.addEventListener("click",()=>{
      wrap.querySelectorAll(".cnode").forEach(x=>x.classList.remove("on")); b.classList.add("on");
      detail.innerHTML=nd.detail;
    });
    wrap.appendChild(b);
  });
  g.appendChild(wrap); g.appendChild(detail);
  if(cfg.note) g.appendChild(el(`<div class="dg-note">${cfg.note}</div>`));
  return g;
}
function selectorDg(cfg){
  const g=el(`<div class="dg"><div class="dg-title">🔧 ${esc(cfg.title)}</div></div>`);
  const seg=el(`<div class="seg"></div>`), panel=el(`<div class="dg-panel"></div>`);
  cfg.options.forEach((op,i)=>{
    const b=el(`<button${i===0?' class="on"':""}>${op.label}</button>`);
    b.addEventListener("click",()=>{
      seg.querySelectorAll("button").forEach(x=>x.classList.remove("on")); b.classList.add("on");
      panel.innerHTML=`<div class="dg-panel">${op.panel}</div>`;
      if(op.after) op.after(panel);
    });
    seg.appendChild(b);
  });
  panel.innerHTML=`<div class="dg-panel">${cfg.options[0].panel}</div>`;
  g.appendChild(seg); g.appendChild(panel);
  if(cfg.note) g.appendChild(el(`<div class="dg-note">${cfg.note}</div>`));
  if(cfg.options[0].after) cfg.options[0].after(panel);
  return g;
}
function ms(pairs){ return `<div class="mini-stats">${pairs.map(p=>`<div class="ms"><b>${p[0]}</b>${p[1]}</div>`).join("")}</div>`; }

const SVG_STAR=`<svg viewBox="0 0 460 240" width="460"><g font-family="inherit" font-size="11" font-weight="700">
<rect x="175" y="90" width="110" height="60" rx="9" fill="#3b2f10" stroke="#f59e0b" stroke-width="2"/><text x="230" y="115" fill="#ffd166" text-anchor="middle">FACT_SALES</text><text x="230" y="132" fill="#c9a24a" text-anchor="middle" font-size="9">FKs + measures</text>
${[[60,20,"Dim_Time"],[330,20,"Dim_Customer"],[60,180,"Dim_Product"],[330,180,"Dim_Store"]].map(d=>`<rect x="${d[0]}" y="${d[1]}" width="105" height="40" rx="8" fill="#1a2348" stroke="#5b6aa8"/><text x="${d[0]+52}" y="${d[1]+25}" fill="#cdd5f4" text-anchor="middle">${d[2]}</text>`).join("")}
<g stroke="#5b6aa8" stroke-width="1.6"><line x1="165" y1="40" x2="195" y2="90"/><line x1="330" y1="40" x2="270" y2="90"/><line x1="165" y1="200" x2="195" y2="150"/><line x1="330" y1="200" x2="270" y2="150"/></g>
<text x="230" y="228" fill="#8fd6a8" text-anchor="middle" font-size="10">Single-level denormalized dims → fewer joins → FAST</text></g></svg>`;
const SVG_SNOW=`<svg viewBox="0 0 560 240" width="560"><g font-size="10.5" font-weight="700">
<rect x="225" y="90" width="110" height="60" rx="9" fill="#3b2f10" stroke="#f59e0b" stroke-width="2"/><text x="280" y="115" fill="#ffd166" text-anchor="middle">FACT_SALES</text><text x="280" y="132" fill="#c9a24a" text-anchor="middle" font-size="9">FKs + measures</text>
<rect x="90" y="95" width="100" height="40" rx="8" fill="#1a2348" stroke="#5b6aa8"/><text x="140" y="120" fill="#cdd5f4" text-anchor="middle">Dim_Product</text>
<rect x="5" y="30" width="95" height="34" rx="8" fill="#141b38" stroke="#44508c"/><text x="52" y="51" fill="#9aa5d1" text-anchor="middle">Dim_Category</text>
<rect x="5" y="165" width="95" height="34" rx="8" fill="#141b38" stroke="#44508c"/><text x="52" y="186" fill="#9aa5d1" text-anchor="middle">Dim_Brand</text>
<rect x="370" y="95" width="100" height="40" rx="8" fill="#1a2348" stroke="#5b6aa8"/><text x="420" y="120" fill="#cdd5f4" text-anchor="middle">Dim_Customer</text>
<rect x="490" y="30" width="65" height="34" rx="8" fill="#141b38" stroke="#44508c"/><text x="522" y="51" fill="#9aa5d1" text-anchor="middle">Dim_City</text>
<rect x="490" y="165" width="65" height="34" rx="8" fill="#141b38" stroke="#44508c"/><text x="522" y="186" fill="#9aa5d1" text-anchor="middle">Country</text>
<g stroke="#5b6aa8" stroke-width="1.5"><line x1="190" y1="115" x2="225" y2="115"/><line x1="100" y1="60" x2="130" y2="95"/><line x1="100" y1="175" x2="130" y2="135"/><line x1="335" y1="115" x2="370" y2="115"/><line x1="470" y1="100" x2="500" y2="64"/><line x1="470" y1="130" x2="500" y2="165"/></g>
<text x="280" y="228" fill="#fca5a5" text-anchor="middle" font-size="10">Normalized sub-tables → less redundancy → MORE joins → slower</text></g></svg>`;
const SVG_GAL=`<svg viewBox="0 0 460 220" width="460"><g font-size="10.5" font-weight="700">
<rect x="30" y="30" width="110" height="46" rx="9" fill="#3b2f10" stroke="#f59e0b" stroke-width="2"/><text x="85" y="57" fill="#ffd166" text-anchor="middle">FACT_SALES</text>
<rect x="320" y="30" width="115" height="46" rx="9" fill="#3b2f10" stroke="#f59e0b" stroke-width="2"/><text x="377" y="57" fill="#ffd166" text-anchor="middle">FACT_SHIPPING</text>
${[[175,20,"Dim_Time"],[175,90,"Dim_Product"],[175,160,"Dim_Customer"]].map(d=>`<rect x="${d[0]}" y="${d[1]}" width="110" height="38" rx="8" fill="#1a2348" stroke="#5b6aa8"/><text x="${d[0]+55}" y="${d[1]+24}" fill="#cdd5f4" text-anchor="middle">${d[2]}</text>`).join("")}
<g stroke="#5b6aa8" stroke-width="1.5"><line x1="140" y1="45" x2="175" y2="39"/><line x1="140" y1="60" x2="175" y2="105"/><line x1="140" y1="70" x2="175" y2="175"/><line x1="320" y1="45" x2="285" y2="39"/><line x1="320" y1="60" x2="285" y2="105"/><line x1="320" y1="70" x2="285" y2="175"/></g>
<text x="230" y="212" fill="#c4b5fd" text-anchor="middle" font-size="10">Shared (conformed) dimensions between MULTIPLE facts</text></g></svg>`;

function buildDiagram(key){
  switch(key){
  case "dw-flow": return chainDg({title:"Interactive · The warehouse pipeline",nodes:[
    {label:"🗂️ Sources",sub:"Sales · HR · Finance · CRM · Web",detail:"<b>Heterogeneous sources</b> — different formats, names, units. This scatter is exactly WHY a warehouse exists."},
    {label:"🔧 ETL",sub:"Extract → Transform → Load",detail:"Data is <b>extracted</b>, <b>cleaned/integrated</b> in staging, then <b>loaded</b>. 60–80% of project effort lives here."},
    {label:"🏭 DATA WAREHOUSE",sub:"single source of truth",hot:true,detail:"<b>Subject-oriented, Integrated, Time-variant, Non-volatile</b> (SITN). Historical, read-optimized, denormalized."},
    {label:"📊 BI Tools",sub:"Reports · Dashboards · OLAP · Mining",detail:"Power BI, Tableau, OLAP cubes and mining algorithms all <b>read from the DW</b> — never from scattered OLTP systems."},
    {label:"🧠 Decisions",sub:"evidence, not guesses",detail:"Faster, evidence-based decisions: forecasting, KPIs, segmentation, competitive advantage."}]});
  case "storage-family": return selectorDg({title:"Interactive · DW vs Mart vs ODS vs Lake vs Lakehouse",options:[
    {label:"🏭 Warehouse",panel:ms([["Scope","Whole organization"],["Data","Integrated, historical, curated"],["Schema","Schema-on-WRITE (ETL)"],["Updates","Non-volatile — read + append"],["Users","Analysts, managers"],["Examples","Teradata, Redshift, Snowflake"]])},
    {label:"🏪 Data Mart",panel:ms([["Scope","ONE department/subject"],["Data","Subset of the DW (or sources)"],["Build","Faster, cheaper"],["Types","Dependent / Independent / Hybrid"],["Risk","Independent marts → data silos"],["Users","One team (Sales, Finance…)"]])},
    {label:"⚡ ODS",panel:ms([["Scope","Current, near real-time"],["Data","Hours/days — NOT long history"],["Updates","CAN be updated (unlike DW!)"],["Role","Operational reporting + staging"],["Example","Call center sees latest transactions"],["Trap","ODS ≠ DW: volatility + time span"]])},
    {label:"🌊 Data Lake",panel:ms([["Data","RAW, native format — any type"],["Schema","Schema-on-READ (ELT)"],["Storage","Cheap: HDFS, S3, ADLS"],["Users","Data scientists, ML"],["Risk","Becomes a “data swamp” ungoverned"],["Flexibility","Maximum"]])},
    {label:"🏠 Lakehouse",panel:ms([["Idea","Lake storage + warehouse features"],["Adds","ACID transactions, structure, performance"],["One platform","BI + analytics + AI/ML"],["Examples","Databricks Delta Lake, Iceberg, Hudi"],["Benefit","No duplicate lake+DW systems"],["Era","2020s modern architecture"]])}]});
  case "tiers": return selectorDg({title:"Interactive · Architecture tiers (click through)",options:[
    {label:"1️⃣ Single-tier",panel:ms([["Design","Virtual layer over operational data"],["Goal","Minimize storage / redundancy"],["Separation","NONE — OLTP & OLAP mixed"],["Reality","Rarely used in practice"],["Verdict","Poor performance, no history"]])},
    {label:"2️⃣ Two-tier",panel:ms([["Tier 1","Sources + staging + warehouse"],["Tier 2","Users/tools connect directly"],["Gain","Separates analytical data"],["Problem","Scalability & connectivity with many users"],["Fit","Small organizations"]])},
    {label:"3️⃣ Three-tier ⭐",panel:`<div class="chain v">
      <button class="cnode">TOP TIER<small>Front-end: query, reports, analysis, mining, dashboards</small></button><span class="carrow">↑</span>
      <button class="cnode hot">MIDDLE TIER<small>OLAP server — ROLAP (relational) / MOLAP (cubes) / HOLAP (hybrid)</small></button><span class="carrow">↑</span>
      <button class="cnode">BOTTOM TIER<small>DW database server + data marts + metadata; loaded via ETL</small></button></div>
      <div class="dg-note">⭐ The enterprise standard — draw THIS in the exam. Bottom = storage, Middle = OLAP, Top = tools.</div>`}]});
  case "etl": return chainDg({title:"Interactive · ETL pipeline — click each phase",nodes:[
    {label:"📤 EXTRACT",sub:"read from sources",detail:"<b>Full</b> (everything) · <b>Incremental</b> (new/changed via timestamps/flags) · <b>CDC</b> (inserts/updates/deletes as they happen, via logs/triggers). Logical: full/incremental · Physical: online/offline."},
    {label:"🧺 STAGING",sub:"temporary workspace",detail:"Temporary area between sources and DW. <b>Not accessible to end users.</b> Cleaning + transformation happen here, off the source systems."},
    {label:"🔄 TRANSFORM",sub:"the complex step",hot:true,detail:"Clean · Filter · Validate · Standardize · Normalize · Aggregate · Dedupe · Format · Integrate · Enrich (+derive, split/merge, sort, joins, surrogate keys, pivot)."},
    {label:"📥 LOAD",sub:"into fact & dim tables",detail:"<b>Initial / Full / Incremental / Batch / Real-time.</b> Strategies: append, update, upsert, refresh. ⚠️ <b>Dimensions load BEFORE facts</b> (foreign keys must exist)."}],
    note:"ETL = 60–80% of DW project effort. ELT flips it: load raw FIRST, transform inside the cloud target."});
  case "schemas": return selectorDg({title:"Interactive · Star vs Snowflake vs Constellation",options:[
    {label:"⭐ Star",panel:SVG_STAR+ms([["Dimensions","Denormalized, single level"],["Joins","Fewer → faster queries"],["Redundancy","Higher"],["Best for","BI/reporting speed & simplicity"]])},
    {label:"❄️ Snowflake",panel:SVG_SNOW+ms([["Dimensions","Normalized (up to 3NF) sub-tables"],["Joins","More → slower queries"],["Storage","Less redundancy, saves space"],["Best for","Large dimensions, storage concern"]])},
    {label:"🌌 Constellation",panel:SVG_GAL+ms([["Facts","MULTIPLE fact tables"],["Sharing","Common conformed dimensions"],["Use","Complex multi-process warehouses"],["Complexity","Highest, most flexible"]])}]});
  case "facts-dims": return selectorDg({title:"Interactive · Fact vs Dimension anatomy + SCD types",options:[
    {label:"🔢 Fact table",panel:ms([["Shape","NARROW columns, BILLIONS of rows"],["Contains","Numeric measures + foreign keys"],["Defined by","Its GRAIN (level of detail)"],["Key","Composite of foreign keys"],["Types","Transaction · Periodic snapshot · Accumulating snapshot · Factless"],["Measures","Additive · Semi-additive (not time) · Non-additive"]])},
    {label:"🏷️ Dimension table",panel:ms([["Shape","WIDE (many columns), fewer rows"],["Contains","Descriptive attributes + hierarchies"],["Key","Surrogate key (artificial)"],["Design","Denormalized in star schema"],["Special","Conformed · Junk · Degenerate · Role-playing · Mini"],["Changes","Slowly → SCD handling"]])},
    {label:"🕰️ SCD 0 · freeze",panel:ms([["Rule","Attribute NEVER changes"],["History","Original value preserved forever"],["Example","Original signup date"]])},
    {label:"✏️ SCD 1 · overwrite",panel:ms([["Rule","Overwrite the old value"],["History","NONE — old value lost"],["Use","Fixing errors, unimportant changes"]])},
    {label:"➕ SCD 2 · new row",panel:ms([["Rule","Add a NEW ROW per change"],["History","FULL — versioning / effective dates"],["Use","Customer address history (the classic answer)"]])},
    {label:"📑 SCD 3 · new column",panel:ms([["Rule","Add a NEW COLUMN for previous value"],["History","LIMITED — current + previous only"],["Use","“Current region / previous region”"]])}]});
  case "oltp-olap": return selectorDg({title:"Interactive · Flip the workload",options:[
    {label:"🏧 OLTP — run the business",panel:ms([["Job","Day-to-day transactions"],["Data","Current, detailed, volatile"],["Schema","Normalized (3NF)"],["Ops","INSERT / UPDATE / DELETE"],["Users","Clerks, cashiers — MANY concurrent"],["Speed","Milliseconds · MB–GB"],["Examples","ATM, POS billing, MySQL/Oracle"]])},
    {label:"📈 OLAP — analyze the business",panel:ms([["Job","Analysis & decision support"],["Data","Historical, summarized, integrated"],["Schema","Denormalized star/snowflake"],["Ops","Mostly complex READS"],["Users","Managers, analysts — fewer"],["Speed","Seconds–minutes · GB–PB"],["Examples","Trend analysis, Snowflake, SSAS"]])}],
    note:"Every row of the original 2.10 comparison table follows from this one flip: transactions vs analysis."});
  case "kdd": return chainDg({title:"Interactive · KDD pipeline — mining is ONE step",nodes:[
    {label:"1 🧹 Cleaning",detail:"Remove noise and inconsistencies."},
    {label:"2 🔗 Integration",detail:"Combine multiple sources."},
    {label:"3 🎯 Selection",detail:"Choose the relevant data."},
    {label:"4 🔄 Transformation",detail:"Convert into suitable forms."},
    {label:"5 ⛏️ DATA MINING",hot:true,detail:"<b>Apply algorithms to extract patterns — THIS step alone is “data mining”.</b> KDD ⊃ Data Mining."},
    {label:"6 ✅ Evaluation",detail:"Identify truly interesting patterns."},
    {label:"7 📊 Presentation",detail:"Visualize and report the knowledge."}],
    note:"Raw Data → Target Data → Clean Data → Transformed Data → Patterns → KNOWLEDGE."});
  case "preprocess": return chainDg({layout:"v",title:"Interactive · Preprocessing workflow (60–80% of effort)",nodes:[
    {label:"1 🧹 CLEANING",sub:"missing · noise · outliers · duplicates",detail:"Missing: delete / constant / mean-mode-median / predict. Noise: binning, regression, clustering. Outliers: <b>Z-score, IQR (1.5×IQR rule)</b>."},
    {label:"2 🔗 INTEGRATION",sub:"merge sources, kill redundancy",detail:"Schema integration + entity identification (“Bill Clinton” = “William Clinton”). Redundancy: <b>correlation (numeric), chi-square (categorical)</b>."},
    {label:"3 🔄 TRANSFORMATION",sub:"normalize · aggregate · encode",detail:"<b>Min-Max (v−min)/(max−min)</b> → [0,1] · <b>Z-score (v−μ)/σ</b> · decimal scaling v/10^j. Generalization, attribute construction, one-hot encoding."},
    {label:"4 📉 REDUCTION",sub:"smaller but equivalent",detail:"PCA / wavelets (dimensionality), feature selection, numerosity reduction (sampling, histograms), compression. Fights the <b>curse of dimensionality</b>."},
    {label:"5 🪣 DISCRETIZATION",sub:"continuous → categories",detail:"Binning: equal-WIDTH vs equal-FREQUENCY. Histograms. Concept hierarchies: age 25 → “young”."}],
    note:"GIGO: Garbage In, Garbage Out — quality of results = quality of data."});
  case "clf-process": return chainDg({title:"Interactive · Classification = two steps",nodes:[
    {label:"🎓 STEP 1 · Model construction",sub:"learning",detail:"<b>Labeled training data (70–80%)</b> → classification algorithm → model (rules / tree / formula). The algorithm learns the input→label mapping."},
    {label:"🚀 STEP 2 · Model usage",sub:"classification",detail:"<b>Test data (20–30%, UNSEEN)</b> → estimate accuracy. New data → predicted class. Separate test set proves <b>generalization</b>, not memorization."}],
    note:"Supervised = trained on input–output pairs. Output is a DISCRETE class label (regression outputs numbers)."});
  case "kmeans": return buildKmeans();
  case "basket": return buildBasket();
  case "cmatrix": return buildCmatrix();
  case "axis-trick": return buildAxisTrick();
  case "chart-picker": return buildChartPicker();
  case "dash-layout": return buildDashLayout();
  case "journey": return chainDg({layout:"grid",title:"Interactive · The 10-stage BI journey (closed loop)",nodes:[
    {label:"1 🏧 OLTP",sub:"data is born",detail:"POS/ERP/CRM record transactions. <b>MySQL, PostgreSQL, Oracle, SQL Server, MongoDB, SAP, Salesforce.</b> ShopEasy: the Rs. 80,000 laptop sale becomes a row."},
    {label:"2 🚚 INGEST",sub:"ETL / ELT",detail:"Move data centrally. <b>Informatica, Talend, SSIS, Power Query, NiFi, ADF, Fivetran, Kafka.</b> ShopEasy: nightly 2 AM copy to staging."},
    {label:"3 🧹 CLEAN",sub:"prep & quality",detail:"Fix duplicates/formats. <b>OpenRefine, Power Query, Tableau Prep, Alteryx, pandas.</b> ShopEasy: “Biratngr” → “Biratnagar”."},
    {label:"4 🏭 STORE",sub:"DW / lake / lakehouse",detail:"<b>Snowflake, BigQuery, Redshift, Synapse, Teradata, S3, Databricks.</b> ShopEasy: Sales fact + Date/Product/Branch dimensions."},
    {label:"5 🧊 MODEL",sub:"OLAP / semantic",detail:"Facts, dimensions, hierarchies, cubes. <b>SSAS, Essbase, Kylin, Power BI model (VertiPaq), LookML, dbt.</b> ShopEasy: Time×Product×Branch cube."},
    {label:"6 🧮 ANALYZE",sub:"calc & ML",detail:"<b>SQL, Excel, DAX, Tableau calcs, Python, R, SAS, WEKA, RapidMiner.</b> 4 analytics: descriptive / diagnostic / predictive / prescriptive."},
    {label:"6b 📊 VISUALIZE",sub:"make · view · describe",hot:true,detail:"THREE jobs: <b>MAKE</b> (Power BI, Tableau, Matplotlib) · <b>VIEW</b> (Service, Mobile, Teams, PDF) · <b>DESCRIBE</b> (Smart Narrative, Copilot, Explain Data, Q&A, NLG)."},
    {label:"7 📬 DELIVER",sub:"share & distribute",detail:"<b>Power BI Service, Tableau Cloud, subscriptions, Teams/Slack, embedding, RLS.</b> Right people, right time."},
    {label:"8 🧠 DECIDE",sub:"humans choose",detail:"What-if & planning: <b>Excel Solver/Scenarios, Power BI What-If, Anaplan, scorecards.</b> ShopEasy: manager picks 10% discount + bundle."},
    {label:"9 ⚡ ACT",sub:"execute",detail:"<b>Power Automate, Power Apps, Zapier, UiPath, ERP/POS updates, alerts.</b> ShopEasy: discount pushed to POS, manager emailed."},
    {label:"10 🔁 MONITOR",sub:"feedback loop",detail:"<b>Grafana, Power BI alerts, A/B tests, before-vs-after dashboards.</b> ShopEasy: +12% recovery; new sales flow back to OLTP → loop restarts."}],
    note:"Closed-loop BI: monitoring feeds new data back to stage 1. “Which tool at which step?” = this map."});
  case "tableau-ui": return buildTableauUI();
  case "pills": return selectorDg({title:"Interactive · Blue vs Green pills",options:[
    {label:"🔵 Discrete (BLUE)",panel:ms([["Meaning","Distinct, individual values"],["Creates","HEADERS / labels"],["Example","Region: East | West | North"],["Date as discrete","Separate month labels: Jan | Feb | Mar"],["Memory aid","B = Box/header"]])},
    {label:"🟢 Continuous (GREEN)",panel:ms([["Meaning","Unbroken range"],["Creates","AXES"],["Example","Sales 0 → 100,000"],["Date as continuous","One smooth timeline"],["Memory aid","G = Graph axis"]])}],
    note:"Dimensions ≠ blue automatically! DATE can be either — the pill color tells you headers vs axes."});
  case "pbi-flow": return chainDg({title:"Interactive · Power BI architecture flow",nodes:[
    {label:"🗂️ Sources",sub:"Excel · SQL · Web · Cloud",detail:"Hundreds of connectors. Modes: <b>Import</b> (copy into model), <b>DirectQuery</b> (live SQL), <b>Live Connection</b> (published model/SSAS), Composite."},
    {label:"🧹 Power Query",sub:"ETL · M language",detail:"Clean/transform with GUI; every action recorded in <b>Applied Steps</b> (M code) and re-run on refresh. Merge = join (columns), Append = union (rows)."},
    {label:"🧊 Data Model",sub:"VertiPaq engine",detail:"Tables + relationships in the <b>VertiPaq in-memory columnar engine</b>. Star schema recommended; 1:* dimension→fact, single cross-filter direction."},
    {label:"🧮 DAX",sub:"measures & columns",hot:true,detail:"<b>Measures</b> = filter context, query-time, dynamic. <b>Calculated columns</b> = row context, refresh-time, stored. <b>CALCULATE</b> = modified filter context + context transition."},
    {label:"📊 Visuals",sub:"report canvas",detail:"Report view builds multi-page interactive reports (.pbix). Drill-down within hierarchies; drill-through to detail pages."},
    {label:"☁️ Service",sub:"publish · share · refresh",detail:"Cloud SaaS: workspaces, apps, <b>dashboards (tiles, Service-only)</b>, scheduled refresh (Pro 8/day, Premium 48/day), alerts, RLS, gateway for on-prem."}]});
  case "merge-append": return selectorDg({title:"Interactive · Merge vs Append (Power Query)",options:[
    {label:"🔗 MERGE = join",panel:`<div class="mini-stats">
      <div class="ms"><b>Direction</b>HORIZONTAL — adds COLUMNS</div>
      <div class="ms"><b>How</b>Match rows on key columns (Sales[ProductID] ↔ Product[ProductID])</div>
      <div class="ms"><b>Join types</b>Left Outer · Inner · Right Outer · Full Outer · Left Anti · Right Anti</div>
      <div class="ms"><b>ShopEasy</b>Product names/categories added onto each sale row</div></div>`},
    {label:"📚 APPEND = union",panel:`<div class="mini-stats">
      <div class="ms"><b>Direction</b>VERTICAL — adds ROWS</div>
      <div class="ms"><b>How</b>Stack tables with matching columns</div>
      <div class="ms"><b>Classic use</b>Jan.csv + Feb.csv + Mar.csv → one Sales table</div>
      <div class="ms"><b>Memory</b>Merge = Marriage (side by side) · Append = add to the pile</div></div>`}]});
  case "col-measure": return buildColMeasure();
  case "report-dashboard": return selectorDg({title:"Interactive · Report vs Dashboard (Power BI)",options:[
    {label:"📄 Report",panel:ms([["Pages","MULTIPLE pages"],["Created in","Desktop OR Service"],["Data","ONE dataset (semantic model)"],["Interactivity","HIGH — slicers, filters, drill"],["Purpose","Detailed exploration & analysis"],["Alerts","No"],["File",".pbix"]])},
    {label:"📌 Dashboard",panel:ms([["Pages","SINGLE canvas"],["Created in","SERVICE ONLY ⚠️"],["Data","Tiles pinned from MANY reports/datasets"],["Interactivity","Limited — click tile → open report"],["Purpose","Monitoring at a glance"],["Alerts","YES — on card/gauge/KPI tiles"],["Extras","Q&A box, Pin live page"]])}],
    note:"Exam trap: “Where do you create a dashboard?” → Power BI Service only, never Desktop."});
  case "olap-ops": return buildOlapOps();
  case "olap-types": return selectorDg({title:"Interactive · MOLAP / ROLAP / HOLAP / DOLAP",options:[
    {label:"🧊 MOLAP",panel:ms([["Storage","Proprietary multidimensional CUBE"],["Speed","FASTEST (pre-aggregated)"],["Volume","Limited (cube explosion)"],["Latency","Cube must be processed/refreshed"],["Examples","SSAS Multidimensional, Essbase, TM1"],["Trade","Extra storage copy for speed"]])},
    {label:"🗄️ ROLAP",panel:ms([["Storage","RELATIONAL tables (star/snowflake)"],["Speed","Slowest — SQL generated at run time"],["Volume","VERY LARGE — scalable"],["Latency","Near real-time, no duplication"],["Examples","MicroStrategy, Mondrian, DirectQuery-like"],["Trade","Scale over speed"]])},
    {label:"🔀 HOLAP",panel:ms([["Storage","Aggregates in CUBE + detail in RDBMS"],["Speed","Fast summaries, slower detail"],["Volume","Large"],["Complexity","HIGH — two systems"],["Examples","SSAS HOLAP, Oracle OLAP, SAP BW"],["Trade","Balance of both"]])},
    {label:"💻 DOLAP",panel:ms([["Storage","LOCAL file on the desktop (.cub)"],["Speed","Fast for small data"],["Volume","Very small"],["Mode","Offline, personal, portable"],["Examples","Excel offline cubes, Power Pivot local"],["Trade","Stale data, limited sharing"]])}]});
  }
  return null;
}

/* ---- custom interactive diagrams ---- */
function buildKmeans(){
  const g=el(`<div class="dg"><div class="dg-title">🔧 Interactive · K-Means on the notes' own example {2, 4, 10, 12, 3, 11}</div></div>`);
  const pts=[2,4,10,12,3,11];
  const steps=[
    {c:[2,12],assign:null,text:"<b>Step 0 — Initialize:</b> k=2, random centroids at <b>2</b> and <b>12</b> (stars). Points are unassigned."},
    {c:[2,12],assign:[0,0,1,1,0,1],text:"<b>Step 1 — Assign:</b> each point joins its nearest centroid → A={2,4,3} (blue), B={10,12,11} (orange)."},
    {c:[3,11],assign:[0,0,1,1,0,1],text:"<b>Step 2 — Recompute:</b> centroid A = mean(2,4,3) = <b>3</b>; centroid B = mean(10,12,11) = <b>11</b>. Stars move."},
    {c:[3,11],assign:[0,0,1,1,0,1],text:"<b>Step 3 — Reassign:</b> nothing changes → <b>CONVERGED ✅</b>. (Real k-means repeats assign→recompute until stable.)"}];
  let si=0;
  const svgWrap=el(`<div></div>`), txt=el(`<div class="dg-detail"></div>`), ctr=el(`<div></div>`);
  const prev=el(`<button class="dg-btn ghost">← Back</button>`), next=el(`<button class="dg-btn">Next step →</button>`), reset=el(`<button class="dg-btn ghost">↺ Restart</button>`);
  function draw(){
    const st=steps[si], X=v=>40+v*36;
    let s=`<svg viewBox="0 0 560 130" width="560"><line x1="30" y1="80" x2="530" y2="80" stroke="#3b4a8f" stroke-width="2"/>`;
    for(let v=0;v<=14;v+=2) s+=`<line x1="${X(v)}" y1="76" x2="${X(v)}" y2="84" stroke="#3b4a8f"/><text x="${X(v)}" y="102" fill="#6b76a8" font-size="10" text-anchor="middle">${v}</text>`;
    pts.forEach((p,i)=>{
      const col=st.assign? (st.assign[i]===0?"#38bdf8":"#fb923c") : "#6b76a8";
      s+=`<circle cx="${X(p)}" cy="80" r="9" fill="${col}" stroke="#0b1020" stroke-width="2"/><text x="${X(p)}" y="62" fill="${col}" font-size="11" font-weight="800" text-anchor="middle">${p}</text>`;
    });
    st.c.forEach((c,i)=>{
      const col=i===0?"#38bdf8":"#fb923c";
      s+=`<path d="M ${X(c)} 22 l 5 10 11 1 -8 8 2 11 -10 -5 -10 5 2 -11 -8 -8 11 -1 z" fill="${col}" stroke="#0b1020"/><text x="${X(c)}" y="16" fill="${col}" font-size="10" font-weight="800" text-anchor="middle">c${i+1}=${c}</text>`;
    });
    if(si===3) s+=`<text x="470" y="35" fill="#8fd6a8" font-size="13" font-weight="900">CONVERGED ✅</text>`;
    s+=`</svg>`;
    svgWrap.innerHTML=s; txt.innerHTML=st.text;
    prev.disabled=si===0; next.disabled=si===steps.length-1;
  }
  prev.addEventListener("click",()=>{si--;draw();}); next.addEventListener("click",()=>{si++;draw();}); reset.addEventListener("click",()=>{si=0;draw();});
  ctr.appendChild(prev); ctr.appendChild(next); ctr.appendChild(reset);
  g.appendChild(svgWrap); g.appendChild(txt); g.appendChild(ctr);
  g.appendChild(el(`<div class="dg-note">Weaknesses to remember: must pick k · outlier-sensitive · random init matters · spherical clusters.</div>`));
  draw(); return g;
}
function buildBasket(){
  const g=el(`<div class="dg"><div class="dg-title">🔧 Interactive · Market basket — the notes' 5 transactions, live formulas</div></div>`);
  const TX=[["Bread","Milk"],["Bread","Butter","Milk"],["Bread","Butter"],["Milk","Butter"],["Bread","Milk","Butter"]];
  const on=[true,true,true,true,true];
  const rows=el(`<div></div>`), out=el(`<div></div>`);
  TX.forEach((t,i)=>{
    const r=el(`<label class="tx-row"><input type="checkbox" checked><b>T${i+1}:</b> ${t.join(", ")}</label>`);
    r.querySelector("input").addEventListener("change",e=>{on[i]=e.target.checked; r.classList.toggle("off",!on[i]); calc();});
    rows.appendChild(r);
  });
  function calc(){
    const act=TX.filter((_,i)=>on[i]), N=act.length||1;
    const has=(t,...items)=>items.every(x=>t.includes(x));
    const nAB=act.filter(t=>has(t,"Bread","Butter")).length;
    const nA=act.filter(t=>has(t,"Bread")).length;
    const nB=act.filter(t=>has(t,"Butter")).length;
    const sup=nAB/N, conf=nA?sup/(nA/N):0, lift=nB?conf/(nB/N):0;
    const verdict=lift>1?["#8fd6a8","#12291b","Lift > 1 → positive association ✅"]:lift===1?["#ffd166","#2a2313","Lift = 1 → independent"]:["#fca5a5","#3a1d1d","Lift < 1 → no real association (substitutes)"];
    out.innerHTML=`
      <div class="formula-line">Support(Bread⇒Butter) = ${nAB}/${N} = <b>${sup.toFixed(2)}</b></div>
      <div class="formula-line">Confidence = Support(B∪Bu)/Support(B) = ${sup.toFixed(2)} / ${(nA/N).toFixed(2)} = <b>${nA?conf.toFixed(2):"—"}</b></div>
      <div class="formula-line">Lift = Confidence / Support(Butter) = ${nA?conf.toFixed(2):"—"} / ${(nB/N).toFixed(2)} = <b>${nB&&nA?lift.toFixed(2):"—"}</b></div>
      <span class="verdict" style="color:${verdict[0]};background:${verdict[1]};border:1px solid ${verdict[0]}">${verdict[2]}</span>
      <div class="dg-note">All 5 checked = the notes' worked example: <b>0.60 / 0.75 / 0.94</b> — high confidence, yet lift &lt; 1!</div>`;
  }
  g.appendChild(rows); g.appendChild(out); calc(); return g;
}
function buildCmatrix(){
  const g=el(`<div class="dg"><div class="dg-title">🔧 Interactive · Confusion matrix — TP=40, FN=10, FP=5, TN=45 (the notes' example)</div></div>`);
  const cells=[
    {k:"TP",v:40,bg:"#12291b",fg:"#8fd6a8",t:"TRUE POSITIVE",d:"<b>TP = 40.</b> Correctly predicted positive (predicted spam, IS spam). Used by Accuracy, Precision, Recall, F1."},
    {k:"FN",v:10,bg:"#3a1d1d",fg:"#fca5a5",t:"FALSE NEGATIVE",d:"<b>FN = 10 — Type II error.</b> Missed positive (spam slipped through). Hurts <b>RECALL = TP/(TP+FN)</b>. Costly when missing disease/fraud."},
    {k:"FP",v:5,bg:"#3a2a12",fg:"#ffd166",t:"FALSE POSITIVE",d:"<b>FP = 5 — Type I error.</b> Wrongly predicted positive (normal email marked spam). Hurts <b>PRECISION = TP/(TP+FP)</b>."},
    {k:"TN",v:45,bg:"#12291b",fg:"#8fd6a8",t:"TRUE NEGATIVE",d:"<b>TN = 45.</b> Correctly predicted negative. Used by Accuracy and Specificity = TN/(TN+FP) = 0.90."}];
  const grid=el(`<div class="cm-grid">
    <div class="cm-head"></div><div class="cm-head">PREDICTED +</div><div class="cm-head">PREDICTED −</div>
    <div class="cm-head">ACTUAL +</div></div>`);
  const detail=el(`<div class="dg-detail">👆 Click a cell — see its meaning, error type, and which metric it feeds.</div>`);
  const order=[0,1,2,3];
  // layout: row1 TP FN ; row2 FP TN  → insert heads appropriately
  const cEls=cells.map((c,i)=>{
    const b=el(`<div class="cm-cell" style="background:${c.bg};color:${c.fg}">${c.k} = ${c.v}<small>${c.t}</small></div>`);
    b.addEventListener("click",()=>{ grid.querySelectorAll(".cm-cell").forEach(x=>x.classList.remove("on")); b.classList.add("on"); detail.innerHTML=c.d; });
    return b;
  });
  grid.appendChild(cEls[0]); grid.appendChild(cEls[1]);
  grid.appendChild(el(`<div class="cm-head">ACTUAL −</div>`));
  grid.appendChild(cEls[2]); grid.appendChild(cEls[3]);
  const metrics=el(`<div class="mini-stats" style="margin-top:11px">
    <div class="ms"><b>Accuracy</b>(40+45)/100 = <span class="kpi-num" style="font-size:16px">0.85</span></div>
    <div class="ms"><b>Precision</b>40/(40+5) = <span class="kpi-num" style="font-size:16px">0.89</span></div>
    <div class="ms"><b>Recall</b>40/(40+10) = <span class="kpi-num" style="font-size:16px">0.80</span></div>
    <div class="ms"><b>F1</b>2PR/(P+R) ≈ <span class="kpi-num" style="font-size:16px">0.84</span></div></div>`);
  g.appendChild(grid); g.appendChild(detail); g.appendChild(metrics);
  g.appendChild(el(`<div class="dg-note">Precision = exactness (of predicted +) · Recall = completeness (of actual +) · F1 = harmonic balance · Accuracy lies on imbalanced data.</div>`));
  return g;
}
function buildAxisTrick(){
  const g=el(`<div class="dg"><div class="dg-title">🔧 Interactive · Why bars must start at zero (lie factor)</div></div>`);
  const data=[95,100,103,98], labels=["Q1","Q2","Q3","Q4"];
  let trunc=false;
  const wrap=el(`<div></div>`), ctr=el(`<div></div>`);
  const btn=el(`<button class="dg-btn">😈 Truncate axis at 90</button>`);
  const cap=el(`<div class="dg-detail"></div>`);
  function draw(){
    const base=trunc?90:0, max=110;
    let s=`<svg viewBox="0 0 460 210" width="460"><line x1="50" y1="170" x2="430" y2="170" stroke="#3b4a8f" stroke-width="2"/>`;
    [base,Math.round((base+max)/2),max].forEach(v=>{
      const y=170-(v-base)/(max-base)*140;
      s+=`<text x="42" y="${y+4}" fill="#6b76a8" font-size="10" text-anchor="end">${v}</text><line x1="46" y1="${y}" x2="430" y2="${y}" stroke="#26305c" stroke-dasharray="3 4"/>`;
    });
    data.forEach((v,i)=>{
      const h=(v-base)/(max-base)*140, x=80+i*90;
      s+=`<rect x="${x}" y="${170-h}" width="52" height="${h}" rx="4" fill="${trunc?"#ef4444":"#22c55e"}" opacity=".85"/>
           <text x="${x+26}" y="${165-h}" fill="#e8ecff" font-size="11" font-weight="800" text-anchor="middle">${v}</text>
           <text x="${x+26}" y="188" fill="#9aa5d1" font-size="11" text-anchor="middle">${labels[i]}</text>`;
    });
    s+=`</svg>`;
    wrap.innerHTML=s;
    cap.innerHTML=trunc
      ?"😈 <b>Same data, axis starts at 90:</b> Q3 looks ~3× taller than Q1 — a visual LIE. Lie factor = shown effect ÷ real effect ≫ 1. This is the #1 misleading-visual trick in the exam."
      :"🙂 <b>Honest axis (starts at 0):</b> 95 vs 103 looks like what it is — a tiny difference. Lie factor ≈ 1. Tufte approves.";
    btn.textContent=trunc?"🙂 Back to honest axis (0)":"😈 Truncate axis at 90";
  }
  btn.addEventListener("click",()=>{trunc=!trunc;draw();});
  ctr.appendChild(btn); g.appendChild(wrap); g.appendChild(cap); g.appendChild(ctr); draw(); return g;
}
function buildChartPicker(){
  const g=el(`<div class="dg"><div class="dg-title">🔧 Interactive · “Which chart?” — pick the question, get the chart</div></div>`);
  const minis={
    bar:`<svg viewBox="0 0 120 70" width="120"><rect x="10" y="10" width="80" height="12" rx="3" fill="#38bdf8"/><rect x="10" y="28" width="55" height="12" rx="3" fill="#38bdf8"/><rect x="10" y="46" width="35" height="12" rx="3" fill="#38bdf8"/></svg>`,
    line:`<svg viewBox="0 0 120 70" width="120"><polyline points="10,55 35,40 60,45 85,20 110,25" fill="none" stroke="#22c55e" stroke-width="3"/><g fill="#22c55e">${[["10","55"],["35","40"],["60","45"],["85","20"],["110","25"]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="3.5"/>`).join("")}</g></svg>`,
    hist:`<svg viewBox="0 0 120 70" width="120"><g fill="#a78bfa"><rect x="15" y="45" width="18" height="20"/><rect x="33" y="25" width="18" height="40"/><rect x="51" y="10" width="18" height="55"/><rect x="69" y="30" width="18" height="35"/><rect x="87" y="50" width="18" height="15"/></g></svg>`,
    scatter:`<svg viewBox="0 0 120 70" width="120"><g fill="#f472b6">${[[20,50],[35,42],[45,45],[60,30],[75,25],[90,18],[55,38],[80,32]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="4"/>`).join("")}</g><line x1="15" y1="55" x2="100" y2="15" stroke="#f472b6" stroke-dasharray="4 3" opacity=".6"/></svg>`,
    pie:`<svg viewBox="0 0 120 70" width="120"><circle cx="60" cy="35" r="26" fill="#f59e0b"/><path d="M60 35 L60 9 A26 26 0 0 1 83 47 Z" fill="#ec4899"/><path d="M60 35 L83 47 A26 26 0 0 1 47 58 Z" fill="#38bdf8"/></svg>`,
    map:`<svg viewBox="0 0 120 70" width="120"><g stroke="#0b1020" stroke-width="1.5"><rect x="15" y="10" width="30" height="24" fill="#1d4ed8"/><rect x="45" y="10" width="30" height="24" fill="#60a5fa"/><rect x="75" y="10" width="30" height="24" fill="#bfdbfe"/><rect x="15" y="34" width="30" height="24" fill="#93c5fd"/><rect x="45" y="34" width="30" height="24" fill="#3b82f6"/><rect x="75" y="34" width="30" height="24" fill="#dbeafe"/></g></svg>`,
    tree:`<svg viewBox="0 0 120 70" width="120"><rect x="10" y="8" width="100" height="54" fill="#14532d" stroke="#0b1020"/><rect x="12" y="10" width="55" height="50" fill="#16a34a" stroke="#0b1020"/><rect x="69" y="10" width="39" height="28" fill="#4ade80" stroke="#0b1020"/><rect x="69" y="40" width="39" height="20" fill="#86efac" stroke="#0b1020"/><rect x="14" y="12" width="30" height="46" fill="#22c55e" stroke="#0b1020"/></svg>`};
  const goals=[
    {q:"Which is bigger?",a:"Bar / Column / Bullet",svg:"bar",d:"<b>Comparison.</b> Bar = horizontal (long labels, rankings). Column = vertical (few categories, discrete time). Bullet = value vs target (Stephen Few)."},
    {q:"How has it changed?",a:"Line / Area / Sparkline",svg:"line",d:"<b>Trend over time.</b> Line = precise trends, many series. Area = magnitude/volume (stacked = parts of total). Sparkline = tiny word-sized trend (Tufte)."},
    {q:"How is it spread out?",a:"Histogram / Box / Violin / Density",svg:"hist",d:"<b>Distribution.</b> Histogram = continuous bins, TOUCHING bars. Box = 5-number summary + outliers. Violin = box + mirrored density (shows multiple peaks)."},
    {q:"Are they related?",a:"Scatter / Bubble / Heatmap",svg:"scatter",d:"<b>Relationship.</b> Scatter = 2 numeric vars + correlation. Bubble = 3rd var by AREA (4th by color). Heatmap = value as color intensity in a matrix."},
    {q:"Parts of a whole?",a:"Pie / Donut / Stacked / Treemap",svg:"pie",d:"<b>Composition.</b> Pie = 2–5 slices summing to 100%. Donut = pie + center number. Stacked bar = composition across categories. Treemap = many categories, area-proportional."},
    {q:"Where?",a:"Choropleth / Symbol / Geo heatmap",svg:"map",d:"<b>Geography.</b> Choropleth = regions shaded by NORMALIZED rates. Symbol map = sized pins at locations. Geo heatmap = smooth concentration overlay."},
    {q:"What's the structure?",a:"Tree / Treemap / Sunburst",svg:"tree",d:"<b>Hierarchy.</b> Tree diagram = nodes & branches. Treemap = nested rectangles. Sunburst = concentric rings, root at center, arc size = value."}];
  const seg=el(`<div class="seg"></div>`), panel=el(`<div class="dg-panel"></div>`);
  goals.forEach((gl,i)=>{
    const b=el(`<button${i===0?' class="on"':""}>${gl.q}</button>`);
    b.addEventListener("click",()=>{
      seg.querySelectorAll("button").forEach(x=>x.classList.remove("on")); b.classList.add("on");
      panel.innerHTML=`<div class="dg-panel" style="display:flex;gap:16px;align-items:center;flex-wrap:wrap">${minis[gl.svg]}<div style="flex:1;min-width:220px"><div class="kpi-num" style="font-size:16px">${gl.a}</div><div class="dg-detail" style="margin-top:6px">${gl.d}</div></div></div>`;
    });
    seg.appendChild(b);
  });
  panel.innerHTML=`<div class="dg-panel" style="display:flex;gap:16px;align-items:center;flex-wrap:wrap">${minis.bar}<div style="flex:1;min-width:220px"><div class="kpi-num" style="font-size:16px">${goals[0].a}</div><div class="dg-detail" style="margin-top:6px">${goals[0].d}</div></div></div>`;
  g.appendChild(seg); g.appendChild(panel); return g;
}
function buildDashLayout(){
  const g=el(`<div class="dg"><div class="dg-title">🔧 Interactive · Dashboard layout — the eye lands top-left (Z/F pattern)</div></div>`);
  const zones=[
    {c:"wide",t:"TITLE + FILTERS (date, region)",d:"<b>Top strip:</b> context first — what is this, what period, what scope. Filters/slicers live here or in a side rail."},
    {c:"",t:"KPI CARD 1",d:"<b>Top-left = most important number.</b> The eye starts here (Z/F reading pattern). Cards show ONE key figure + trend/variance."},
    {c:"",t:"KPI CARD 2",d:"Summary KPIs across the top row — 3–5 cards max. Each: value, target comparison, sparkline."},
    {c:"",t:"KPI CARD 3",d:"Consistent card design: same size, same layout, semantic color (green good / red bad / amber warning + icons for color-blind users)."},
    {c:"",t:"KPI CARD 4",d:"Keep the whole dashboard on ONE screen — no scrolling for the headline story."},
    {c:"half",t:"MAIN TREND (line)",d:"<b>Middle = the key visual.</b> The main trend chart gets the biggest canvas — it answers “how are we doing over time?”"},
    {c:"half",t:"COMPOSITION (donut)",d:"Middle-right: supporting composition visual. 5–9 visuals TOTAL on the dashboard — more is clutter."},
    {c:"half",t:"COMPARISON (bar)",d:"<b>Bottom = details.</b> Comparisons and breakdowns for those who look deeper."},
    {c:"half",t:"MAP / TABLE",d:"Bottom-right: precise lookup values. Tables are for precision, charts are for pattern — both have a place."}];
  const grid=el(`<div class="layout-grid"></div>`), detail=el(`<div class="dg-detail">👆 Click a zone — why it sits exactly there.</div>`);
  zones.forEach(z=>{
    const b=el(`<div class="lz ${z.c}">${z.t}</div>`);
    b.addEventListener("click",()=>{ grid.querySelectorAll(".lz").forEach(x=>x.classList.remove("on")); b.classList.add("on"); detail.innerHTML=z.d; });
    grid.appendChild(b);
  });
  g.appendChild(grid); g.appendChild(detail);
  g.appendChild(el(`<div class="dg-note">Grid alignment · consistent spacing · group related items · whitespace is a design element.</div>`));
  return g;
}
function buildTableauUI(){
  const g=el(`<div class="dg"><div class="dg-title">🔧 Interactive · Tableau interface map — click a region</div></div>`);
  const zones=[
    {c:"wide",t:"MENU + TOOLBAR (Show Me!)",d:"<b>Show Me</b> suggests chart types from your fields. Toolbar: undo/redo, save, add data source, sort, fit, presentation mode."},
    {c:"",t:"DATA PANE<br>Dimensions · Measures",d:"Fields to drag: <b>dimensions</b> (qualitative, usually blue) and <b>measures</b> (numeric, usually green), plus sets & parameters. <b>Analytics pane</b> lives here too: drag in trend lines, forecasts, clusters, box plots."},
    {c:"",t:"COLUMNS SHELF → X<br>ROWS SHELF → Y<br>FILTERS · PAGES",d:"<b>Columns = X-axis, Rows = Y-axis.</b> Filters shelf restricts data. <b>Pages shelf</b> animates the view field-by-field (play sales month by month)."},
    {c:"",t:"MARKS CARD<br>Color · Size · Label<br>Detail · Tooltip · Shape",d:"Controls <b>how marks look</b>: mark type (bar/line/circle/square/pie) + Color, Size, Label, Detail, Tooltip, Shape, Path/Angle. Pie = dimension on Color + measure on Angle."},
    {c:"wide",t:"VIEW / CANVAS — the chart appears here",d:"The visualization builds live as you drop fields. Bottom tabs: Data Source | Sheet | Dashboard | Story."}];
  const grid=el(`<div class="tui"></div>`), detail=el(`<div class="dg-detail">👆 Click a region of the interface.</div>`);
  zones.forEach(z=>{
    const b=el(`<div class="lz ${z.c}">${z.t}</div>`);
    b.addEventListener("click",()=>{ grid.querySelectorAll(".lz").forEach(x=>x.classList.remove("on")); b.classList.add("on"); detail.innerHTML=z.d; });
    grid.appendChild(b);
  });
  g.appendChild(grid); g.appendChild(detail); return g;
}
function buildColMeasure(){
  const g=el(`<div class="dg"><div class="dg-title">🔧 Interactive · Calculated Column vs Measure — apply a slicer and watch</div></div>`);
  let sliced=false;
  const wrap=el(`<div class="mini-stats"></div>`), ctr=el(`<div></div>`), note=el(`<div class="dg-detail"></div>`);
  const btn=el(`<button class="dg-btn">🔪 Apply slicer: Region = East</button>`);
  function draw(){
    wrap.innerHTML=`
      <div class="ms"><b>Calculated column · Profit = Amount − Cost</b>Row 1: 500 · Row 2: 300 · Row 3: 900<br><span style="color:#8fd6a8;font-weight:800">UNCHANGED ${sliced?"🧊":"🧊"}</span> — stored per row at refresh; slicers can't touch it.</div>
      <div class="ms"><b>Measure · Total Sales = SUM(Sales[Amount])</b><span class="kpi-num">${sliced?"Rs. 4,20,000":"Rs. 12,50,000"}</span><br><span style="color:#ffd166;font-weight:800">${sliced?"RECOMPUTED for East only ⚡":"all regions"}</span> — filter context at query time.</div>`;
    note.innerHTML=sliced
      ?"⚡ The <b>measure</b> re-aggregated instantly for Region=East (filter context). The <b>column</b> values are frozen in the model — computed row-by-row at refresh, stored, static."
      :"Both show full-data values. Now apply the slicer and watch which one reacts…";
    btn.textContent=sliced?"↺ Remove slicer (All regions)":"🔪 Apply slicer: Region = East";
  }
  btn.addEventListener("click",()=>{sliced=!sliced;draw();});
  ctr.appendChild(btn); g.appendChild(wrap); g.appendChild(note); g.appendChild(ctr);
  g.appendChild(el(`<div class="dg-note">Columns → slicers/axes/row attributes. Measures → totals, ratios, KPIs, YTD, %. CALCULATE performs context transition (row → filter).</div>`));
  draw(); return g;
}
function buildOlapOps(){
  const g=el(`<div class="dg"><div class="dg-title">🔧 Interactive · OLAP cube operations — slice, dice, drill, roll, pivot</div></div>`);
  let mode="full", timeLevel="Month", swap=false;
  const wrap=el(`<div></div>`), detail=el(`<div class="dg-detail">👆 Pick an operation — watch the cube change.</div>`);
  const seg=el(`<div class="seg"></div>`);
  const ops=[
    {k:"full",l:"🧊 Full cube",d:"The full cube: <b>Time × Product × Branch</b>, every cell holds a measure (e.g., Laptop × Biratnagar × Q2 = Rs. 4.2M). Apex cuboid = grand total; base cuboid = finest detail."},
    {k:"slice",l:"🍞 Slice (1 dim)",d:"<b>SLICE = ONE value on ONE dimension:</b> Time = Q1 → a 2D sub-cube (Product × Branch for Q1 only). One fewer dimension. Like cutting one piece of bread."},
    {k:"dice",l:"🎲 Dice (2+ dims)",d:"<b>DICE = values on TWO OR MORE dimensions:</b> Time∈{Q1,Q2} AND Branch∈{KTM,PKR} AND Product∈{Laptop,Mobile} → a smaller sub-cube. Like cutting a small cube out of the loaf."},
    {k:"rollup",l:"⬆️ Roll-up",d:"<b>ROLL-UP = climb the hierarchy → LESS detail:</b> Month → Quarter → Year (or remove a dimension entirely). Aggregation upward."},
    {k:"drill",l:"⬇️ Drill-down",d:"<b>DRILL-DOWN = descend → MORE detail:</b> Year → Quarter → Month → Day. The reverse of roll-up."},
    {k:"pivot",l:"🔄 Pivot (rotate)",d:"<b>PIVOT = rotate the axes</b> — swap Product and Branch to view the same numbers from a different perspective (rows ↔ columns)."}];
  function draw(){
    const tAxis=swap?"Branch":"Product", bAxis=swap?"Product":"Branch";
    const gridN=mode==="rollup"?1:mode==="drill"?4:3;
    let s=`<svg viewBox="0 0 480 260" width="480">
      <g stroke="#5b6aa8" stroke-width="1.6" fill="none">
      <path d="M120 70 L320 70 L380 120 L180 120 Z" fill="#1a2348"/>
      <path d="M120 70 L180 120 L180 210 L120 160 Z" fill="#141b38"/>
      <path d="M180 120 L380 120 L380 210 L180 210 Z" fill="#101736"/>`;
    for(let i=1;i<gridN;i++){
      const f=i/gridN;
      s+=`<line x1="${120+200*f}" y1="70" x2="${180+200*f}" y2="120"/><line x1="${120+60*f}" y1="${70+50*f}" x2="${320+60*f}" y2="${70+50*f}"/>`;
      s+=`<line x1="${180+200*f}" y1="120" x2="${180+200*f}" y2="210"/><line x1="180" y1="${120+90*f}" x2="380" y2="${120+90*f}"/>`;
    }
    s+=`</g>`;
    if(mode==="slice") s+=`<path d="M120 70 L320 70 L380 120 L180 120 Z" fill="#f59e0b" opacity=".45" stroke="#ffd166" stroke-width="2"/><text x="250" y="55" fill="#ffd166" font-size="12" font-weight="900" text-anchor="middle">Time = Q1 (one plane)</text>`;
    if(mode==="dice") s+=`<path d="M180 120 L280 120 L280 165 L180 165 Z" fill="#ec4899" opacity=".5" stroke="#f472b6" stroke-width="2"/><path d="M120 70 L220 70 L250 95 L150 95 Z" fill="#ec4899" opacity=".3"/><text x="250" y="55" fill="#f472b6" font-size="12" font-weight="900" text-anchor="middle">Q1–Q2 × KTM/PKR × Laptop/Mobile</text>`;
    s+=`<text x="90" y="115" fill="#7dd3fc" font-size="12" font-weight="800" text-anchor="end">Time</text>
      <text x="90" y="132" fill="#9aa5d1" font-size="10" text-anchor="end">(${timeLevel})</text>
      <text x="250" y="240" fill="#7dd3fc" font-size="12" font-weight="800" text-anchor="middle">${tAxis}</text>
      <text x="400" y="170" fill="#7dd3fc" font-size="12" font-weight="800">${bAxis}</text>
      <text x="285" y="170" fill="#ffd166" font-size="11" font-weight="800" text-anchor="middle">cell = measure</text></svg>`;
    wrap.innerHTML=s;
  }
  ops.forEach((op,i)=>{
    const b=el(`<button${i===0?' class="on"':""}>${op.l}</button>`);
    b.addEventListener("click",()=>{
      seg.querySelectorAll("button").forEach(x=>x.classList.remove("on")); b.classList.add("on");
      mode=op.k;
      if(op.k==="rollup") timeLevel="Year"; else if(op.k==="drill") timeLevel="Day"; else timeLevel="Month";
      swap=op.k==="pivot";
      detail.innerHTML=op.d; draw();
    });
    seg.appendChild(b);
  });
  g.appendChild(seg); g.appendChild(wrap); g.appendChild(detail);
  g.appendChild(el(`<div class="dg-note">Memory: Roll-UP = less detail · Drill-DOWN = more · Slice = 1 dimension · Dice = 2+ · Pivot = rotate.</div>`));
  draw(); return g;
}

/* ---------------- recall drawer ---------------- */
let drawerUnit="u2";
function renderDrawer(){
  const tabs=$("#drawerTabs"); tabs.innerHTML="";
  UNITS.forEach(u=>{
    const b=el(`<button${u.id===drawerUnit?' class="on"':""} style="--dacc:${u.acc}">${u.emoji} ${u.id.toUpperCase()}</button>`);
    b.addEventListener("click",()=>{drawerUnit=u.id;renderDrawer();});
    tabs.appendChild(b);
  });
  const u=UNITS.find(x=>x.id===drawerUnit);
  const body=$("#drawerBody");
  body.innerHTML=`<span class="aid-badge">ADDED AID — condensed triggers, not the original notes. The full original Quick Revision Sheets are sections in the mission list.</span>`;
  body.style.setProperty("--dacc",u.acc);
  (AIDS.recall[u.id]||[]).forEach(r=>body.appendChild(el(`<div class="recall-item" style="--dacc:${u.acc}">${miniMd(r)}</div>`)));
  const qs=u.sections.find(s=>s.title==="Quick Revision Sheet");
  if(qs){
    const b=el(`<button class="dg-btn" style="width:100%">📜 Open the ORIGINAL ${esc(u.title)} Quick Revision Sheet</button>`);
    b.addEventListener("click",()=>{ $("#drawer").classList.remove("open"); openSection(qs.id); });
    body.appendChild(b);
  }
}
$("#recallBtn").addEventListener("click",()=>{renderDrawer();$("#drawer").classList.add("open");});
$("#drawerClose").addEventListener("click",()=>$("#drawer").classList.remove("open"));

/* ---------------- exam time ---------------- */
$("#countdown").addEventListener("click",e=>{
  const pop=$("#examPop");
  const d=new Date(state.exam);
  const pad=n=>String(n).padStart(2,"0");
  $("#examInput").value=`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  pop.style.display="block";
  pop.style.left=Math.min(e.clientX,window.innerWidth-320)+"px";
  pop.style.top=(e.clientY+14)+"px";
});
$("#examSave").addEventListener("click",()=>{
  const v=$("#examInput").value;
  if(v){ state.exam=new Date(v).getTime(); persist(); tick(); updateProgress(); toast("⏰ Exam time updated — countdown recalibrated."); }
  $("#examPop").style.display="none";
});
document.addEventListener("click",e=>{
  if(!$("#examPop").contains(e.target) && e.target.id!=="countdown") $("#examPop").style.display="none";
});

/* ---------------- save / restore / reset ---------------- */
$("#exportBtn").addEventListener("click",()=>{
  const blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"});
  const a=document.createElement("a");
  a.href=URL.createObjectURL(blob); a.download="study-progress.json"; a.click();
  toast("⬇ Progress saved to study-progress.json — keep it safe!");
});
$("#importBtn").addEventListener("click",()=>$("#importFile").click());
$("#importFile").addEventListener("change",e=>{
  const f=e.target.files[0]; if(!f) return;
  const rd=new FileReader();
  rd.onload=()=>{
    try{
      const v=JSON.parse(rd.result);
      if(!Array.isArray(v.done)) throw 0;
      state=v; doneSet.clear(); state.done.forEach(x=>doneSet.add(x));
      persist(); updateProgress();
      const cur=currentSection(); openSection(cur?cur.id:ALL[0].id);
      toast("⬆ Progress restored — welcome back, keep going!");
    }catch(err){ toast("❌ That file isn't a valid progress save."); }
  };
  rd.readAsText(f);
});
$("#resetBtn").addEventListener("click",()=>{
  if(!confirm("Reset ALL progress and start the mission from section 1?")) return;
  state={done:[],exam:state.exam,streak:0,boxes:{},started:Date.now(),milestones:[]};
  doneSet.clear(); persist(); updateProgress(); openSection(ALL[0].id);
  toast("↺ Fresh start. Section 1 is waiting.");
});
$("#menuBtn").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
document.addEventListener("keydown",e=>{
  if(e.key==="n"||e.key==="N"){
    const nb=$("#nextBtn"); if(nb) nb.click();
  }
});

/* ---------------- boot ---------------- */
updateProgress(); tick();
const cur=currentSection();
openSection(cur?cur.id:ALL[0].id);
if(doneSet.size===0){
  setTimeout(()=>toast(`🚨 Mission loaded: <b>${TOTAL} sections · ${TOTAL_WORDS.toLocaleString()} words · 4 units</b>. One rule: finish the chain. Section 1 is open — scroll it, mark it, move.`,true),600);
}
// === labs_core.js ===
// Core registry & UI helpers for interactive unit labs
window.LAB_REGISTRY = window.LAB_REGISTRY || {};
window.regLab = function(secId, fn){
  if(!window.LAB_REGISTRY[secId]) window.LAB_REGISTRY[secId] = [];
  window.LAB_REGISTRY[secId].push(fn);
};
window.renderUnitLabs = function(s, mount){
  const fns = window.LAB_REGISTRY[s.id];
  if(!fns || !fns.length) return;
  fns.forEach(fn => {
    try { fn(mount, s); } catch(e) { console.error("Lab error in", s.id, e); }
  });
};

window.labCard = function(mount, title, badge, analogy, buildFn){
  const wrap = document.createElement("div");
  wrap.className = "ml-lab";
  wrap.style.marginTop = "16px";
  wrap.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px">
      <div style="font-weight:700;font-size:15px;color:var(--ink)">${title}<\/div>
      <span class="chip" style="font-size:11px;padding:2px 8px;border-radius:999px;background:var(--acc);color:#fff">${badge}<\/span>
    <\/div>
    ${analogy ? `<div style="font-size:13px;padding:8px 12px;border-radius:8px;background:var(--bg2);border-left:3px solid var(--acc);margin-bottom:12px;color:var(--ink)"><b>💡 Analogy:<\/b> ${analogy}<\/div>` : ""}
    <div class="lab-body"><\/div>
  `;
  mount.appendChild(wrap);
  const body = wrap.querySelector(".lab-body");
  buildFn(body, wrap);
  return body;
};

window.labBtns = function(parent, items, onPick, initialIdx=0){
  const row = document.createElement("div");
  row.style.cssText = "display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px";
  const btns = [];
  items.forEach((it, idx)=>{
    const b = document.createElement("button");
    b.type = "button";
    b.className = "btn";
    b.textContent = typeof it === "string" ? it : it.label;
    b.style.cssText = "font-size:12px;padding:5px 10px;border-radius:6px;cursor:pointer;border:1px solid var(--line);background:var(--bg2);color:var(--ink);transition:all .15s";
    b.addEventListener("click", ()=>{
      btns.forEach((x,j)=>{
        x.style.background = j===idx ? "var(--acc)" : "var(--bg2)";
        x.style.color = j===idx ? "#fff" : "var(--ink)";
        x.style.borderColor = j===idx ? "var(--acc)" : "var(--line)";
      });
      onPick(it, idx);
    });
    btns.push(b);
    row.appendChild(b);
  });
  parent.appendChild(row);
  if(btns[initialIdx]) btns[initialIdx].click();
  return row;
};

window.labSlider = function(parent, label, min, max, step, val, fmt, onChange){
  const row = document.createElement("div");
  row.style.cssText = "display:flex;align-items:center;gap:10px;margin:8px 0;font-size:13px;flex-wrap:wrap";
  const lbl = document.createElement("span");
  lbl.style.cssText = "min-width:140px;font-weight:600;color:var(--ink)";
  lbl.textContent = label;
  const inp = document.createElement("input");
  inp.type = "range"; inp.min = min; inp.max = max; inp.step = step; inp.value = val;
  inp.style.cssText = "flex:1;min-width:120px;accent-color:var(--acc)";
  const out = document.createElement("span");
  out.style.cssText = "min-width:70px;text-align:right;font-family:monospace;color:var(--acc);font-weight:700";
  const update = ()=>{ const v = parseFloat(inp.value); out.textContent = fmt ? fmt(v) : v; onChange(v); };
  inp.addEventListener("input", update);
  row.append(lbl, inp, out);
  parent.appendChild(row);
  update();
  return inp;
};

window.labBox = function(parent, html=""){
  const d = document.createElement("div");
  d.style.cssText = "padding:12px;border-radius:8px;border:1px solid var(--line);background:var(--card);font-size:13px;line-height:1.5;color:var(--ink)";
  if(html) d.innerHTML = html;
  parent.appendChild(d);
  return d;
};

window.labCanvas = function(parent, w=520, h=240){
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  c.style.cssText = "width:100%;max-width:"+w+"px;height:auto;border-radius:8px;border:1px solid var(--line);background:var(--bg2);display:block;margin:8px 0;cursor:crosshair";
  parent.appendChild(c);
  return c;
};

// === labs_u1.js ===
// Unit 1: Introduction to BI (12 interactive visuals & analogies)

// 1.1 Data -> Information -> Knowledge -> Decision (u1-02)
regLab("u1-02", mount => {
  labCard(mount, "1.1 Data → Information → Knowledge → Decision", "Interactive Ladder",
    "Raw ingredients (data) → a written recipe (information) → tasting & knowing why it works (knowledge) → deciding what to cook tonight (decision).",
    body => {
      let step = 0;
      const stages = [
        {name:"1. Data (Raw)", val:"<code>[120, 135, 90, 45, 210]<\/code> · <code>\"Kathmandu\"<\/code> · <code>\"2026-03-14\"<\/code>", desc:"Unprocessed raw facts with no context. You can't act on this alone."},
        {name:"2. Information (Context)", val:"<b>ShopEasy Kathmandu Sales<\/b>: Mon Rs.120k, Tue Rs.135k, Wed Rs.90k, Thu Rs.45k, Fri Rs.210k", desc:"Data organized with labels, units, and context — answers <i>who, what, when<\/i>."},
        {name:"3. Knowledge (Pattern)", val:"<b>Insight:<\/b> Thursday sales drop 60% every week (power/supply dip), while Friday spikes 2×.", desc:"Patterns and relationships extracted across time — answers <i>how & why<\/i>."},
        {name:"4. Decision (Action)", val:"<b>Action:<\/b> Run a 15% Thursday Flash Sale & shift 2 staff from Thu morning to Fri peak.", desc:"Informed business action that creates measurable value."}
      ];
      const box = labBox(body);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn";
      btn.style.cssText = "margin-top:8px;padding:6px 12px;border-radius:6px;background:var(--acc);color:#fff;border:none;cursor:pointer;font-size:12px;font-weight:600";
      const render = ()=>{
        const st = stages[step];
        box.innerHTML = `<div style="display:flex;gap:6px;margin-bottom:8px;flex-wrap:wrap">${stages.map((x,i)=>`<span style="padding:3px 8px;border-radius:6px;font-size:11px;font-weight:700;background:${i===step?"var(--acc)":"var(--bg2)"};color:${i===step?"#fff":"var(--muted)"}">${x.name}<\/span>`).join(" → ")}<\/div>
        <div style="padding:10px;border-radius:6px;background:var(--bg2);margin-bottom:6px">${st.val}<\/div>
        <div style="color:var(--muted)">${st.desc}<\/div>`;
        btn.textContent = step < 3 ? "Lift to Next Level ↑" : "Reset to Raw Data ↺";
      };
      btn.addEventListener("click", ()=>{ step = (step + 1) % 4; render(); });
      body.appendChild(btn);
      render();
    });

  // 1.2 BI Evolution Timeline (u1-02)
  labCard(mount, "1.2 BI Evolution Timeline (MIS → DSS → EIS → DW → BI → AI)", "Timeline",
    "A family tree of software: each generation didn't kill the previous one — it added a smarter layer on top.",
    body => {
      const eras = [
        {label:"1960s · MIS", text:"<b>Management Information Systems:<\/b> Fixed, scheduled paper/green-screen reports for routine operations."},
        {label:"1970s · DSS", text:"<b>Decision Support Systems:<\/b> Interactive what-if models for semi-structured middle-management decisions."},
        {label:"1980s · EIS", text:"<b>Executive Information Systems:<\/b> High-level, colour-coded KPIs tailored for C-suite executives."},
        {label:"1990s · DW & OLAP", text:"<b>Data Warehousing (Inmon/Kimball):<\/b> Centralized historical storage + multidimensional OLAP cubes."},
        {label:"2000s–10s · Modern BI", text:"<b>Self-Service & Cloud BI:<\/b> Tableau, Power BI, drag-and-drop dashboards for everyone."},
        {label:"2020s+ · AI-Augmented BI", text:"<b>Augmented Analytics:<\/b> Natural-language Q&A, automated anomaly detection, and predictive/prescriptive AI."}
      ];
      const out = labBox(body);
      labBtns(body, eras, it => { out.innerHTML = it.text; });
    });
});

// 1.11 Balanced Scorecard (u1-04)
regLab("u1-04", mount => {
  labCard(mount, "1.11 Balanced Scorecard (4 Perspectives)", "Interactive Scorecard",
    "A car dashboard with four dials (speed, fuel, engine temp, tire pressure) — watching only money is like watching only the speedometer.",
    body => {
      const boxes = [
        {label:"💰 Financial", kpi:"Net Profit Margin, ROE, Revenue Growth", q:"How do we look to shareholders?"},
        {label:"😊 Customer", kpi:"NPS, Churn Rate, On-Time Delivery %", q:"How do customers see us?"},
        {label:"⚙️ Internal Process", kpi:"Order Cycle Time, Defect Rate, ETL SLA", q:"What must we excel at?"},
        {label:"📚 Learning & Growth", kpi:"Staff Training Hours, BI Adoption %, Tech Debt", q:"How can we continue to improve?"}
      ];
      const out = labBox(body);
      labBtns(body, boxes, b => {
        out.innerHTML = `<b>${b.label}<\/b><br><i>Question:<\/i> ${b.q}<br><i>Example KPIs:<\/i> ${b.kpi}`;
      });
    });
});

// 1.3 Four Analytics Types (u1-06)
regLab("u1-06", mount => {
  labCard(mount, "1.3 Descriptive / Diagnostic / Predictive / Prescriptive Analytics", "4-Layer Story",
    "A doctor visit: <b>Descriptive<\/b> = 'Your fever is 102°F' (symptoms) → <b>Diagnostic<\/b> = 'It's strep throat' (cause) → <b>Predictive<\/b> = 'It'll worsen in 2 days without meds' (prognosis) → <b>Prescriptive<\/b> = 'Take Amoxicillin 500mg' (treatment).",
    body => {
      const layers = [
        {label:"1. Descriptive (What happened?)", html:"<b>ShopEasy Q3:<\/b> Total sales dropped <b>18%<\/b> in Pokhara branch in August."},
        {label:"2. Diagnostic (Why did it happen?)", html:"<b>Root Cause:<\/b> Stockouts of top-5 electronics SKUs + a 4-day roadblock delayed warehouse replenishment."},
        {label:"3. Predictive (What will happen?)", html:"<b>Forecast:<\/b> If stockouts continue, Q4 Pokhara revenue will fall another <b>22%<\/b> and 340 loyal customers will churn."},
        {label:"4. Prescriptive (What should we do?)", html:"<b>Recommendation:<\/b> Pre-position 2 weeks of safety stock in Pokhara before Dashain & auto-trigger reorder at 20% buffer."}
      ];
      const out = labBox(body);
      labBtns(body, layers, l => { out.innerHTML = l.html; });
    });

  // 1.8 Real-time vs Near Real-time vs Batch (u1-06)
  labCard(mount, "1.8 Real-Time vs Near Real-Time vs Batch BI", "Latency Simulator",
    "Live TV (real-time) vs hourly news bulletin (near real-time) vs morning newspaper (batch).",
    body => {
      const out = labBox(body);
      labSlider(body, "Refresh Delay", 0, 1440, 15, 60, v => v===0?"0s (Live)":v<60?`${v}m`:`${(v/60).toFixed(1)}h`, v => {
        let mode, color, fraud;
        if(v === 0){ mode="Real-Time (Streaming)"; color="#22c55e"; fraud="✅ Card blocked in 200ms — Rs. 85,000 fraud prevented!"; }
        else if(v <= 60){ mode="Near Real-Time (Micro-batch)"; color="#f59e0b"; fraud="⚠️ Alert fires after "+v+"m — thief already left the store, but account frozen."; }
        else { mode="Batch BI (Nightly/Scheduled)"; color="#ef4444"; fraud="❌ Discovered next morning ("+(v/60).toFixed(1)+"h later) — money already withdrawn."; }
        out.innerHTML = `<b style="color:${color}">${mode}<\/b><br>${fraud}`;
      });
    });

  // 1.9 Self-Service BI & Governance Trade-off (u1-06)
  labCard(mount, "1.9 Self-Service BI vs Governance Trade-Off", "Conflict Demo",
    "A shared kitchen with no recipe book: everyone cooks fast, but 'house curry' tastes completely different depending on who made it.",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"🔓 Uncontrolled Self-Service", html:"<b>Sales Team:<\/b> 'Q3 Sales = Rs. 50M' (includes cancelled orders & tax).<br><b>Finance Team:<\/b> 'Q3 Sales = Rs. 41M' (net of returns & tax).<br><span style='color:#ef4444'>Result:<\/span> Board meeting derails arguing whose number is right."},
        {label:"🛡️ Governed Self-Service (Semantic Layer)", html:"<b>Single Certified Definition:<\/b> <code>Net_Sales = Gross - Returns - Tax<\/code> locked in the BI semantic model.<br><span style='color:#22c55e'>Result:<\/span> Both teams build their own charts freely, and every number matches."}
      ], it => { out.innerHTML = it.html; });
    });
});

// 1.4 Strategic / Tactical / Operational BI (u1-07)
regLab("u1-07", mount => {
  labCard(mount, "1.4 Strategic / Tactical / Operational BI Pyramid", "Interactive Pyramid",
    "An army: the <b>General<\/b> plans the 5-year war (Strategic), the <b>Captain<\/b> plans this month's battle (Tactical), the <b>Soldier<\/b> reacts minute-by-minute (Operational).",
    body => {
      const levels = [
        {label:"🔺 Strategic (Top)", html:"<b>Users:<\/b> CEO, Board · <b>Horizon:<\/b> 1–5 years · <b>Data:<\/b> Summarized, external + internal · <b>Dashboard:<\/b> Market share, 5-yr ROI, expansion."},
        {label:"🔶 Tactical (Middle)", html:"<b>Users:<\/b> Dept/Regional Managers · <b>Horizon:<\/b> Weeks–Months · <b>Data:<\/b> Aggregated by region/product · <b>Dashboard:<\/b> Campaign conversion, branch targets."},
        {label:"🟩 Operational (Base)", html:"<b>Users:<\/b> Frontline staff, Supervisors · <b>Horizon:<\/b> Real-time / Daily · <b>Data:<\/b> Granular transactions · <b>Dashboard:<\/b> Live stockouts, open support tickets."}
      ];
      const out = labBox(body);
      labBtns(body, levels, l => { out.innerHTML = l.html; });
    });
});

// 1.5 BI Architecture Layers, 1.6 Types of Architecture, 1.7 Inmon vs Kimball (u1-08)
regLab("u1-08", mount => {
  labCard(mount, "1.5 BI Architecture Layers & Data Flow", "Animated Pipeline",
    "Water supply: River (Data Sources) → Treatment Plant (ETL) → Storage Tank (Data Warehouse) → Tap & Glass (BI Dashboard).",
    body => {
      const steps = [
        {label:"1. Data Sources", html:"POS terminals, ERP, CRM, Excel sheets, Web logs generate raw transactions."},
        {label:"2. ETL / Staging", html:"Extract raw rows → Clean nulls, standardize dates, deduplicate → Load."},
        {label:"3. Data Warehouse", html:"Centralized, historical, subject-oriented repository (Fact & Dimension tables)."},
        {label:"4. OLAP / Semantic", html:"Pre-aggregated cubes & business metrics (<code>Net_Sales<\/code>, <code>Margin%<\/code>)."},
        {label:"5. Presentation (BI)", html:"Interactive dashboards, scheduled reports, and alerts for decision makers."}
      ];
      const out = labBox(body);
      labBtns(body, steps, s => { out.innerHTML = s.html; });
    });

  labCard(mount, "1.6 On-Premise vs Cloud vs Hybrid vs Lakehouse", "Architecture Switcher",
    "Owning a house (On-Prem) vs renting an apartment with utilities included (Cloud) vs keeping valuables at home & hosting parties in a rented hall (Hybrid).",
    body => {
      const archs = [
        {label:"🏢 On-Premise", html:"<b>Upfront Cost:<\/b> High (servers) · <b>Control:<\/b> 100% · <b>Scale:<\/b> Slow (buy hardware) · <b>Best for:<\/b> Strict banking/govt compliance."},
        {label:"☁️ Cloud BI", html:"<b>Upfront Cost:<\/b> Low (pay-as-you-go) · <b>Control:<\/b> Shared · <b>Scale:<\/b> Instant elastic · <b>Best for:<\/b> Fast-growing teams."},
        {label:"🔀 Hybrid", html:"<b>Upfront Cost:<\/b> Medium · <b>Control:<\/b> Sensitive data on-prem, analytics in cloud · <b>Best for:<\/b> Legacy + modern mix."},
        {label:"🌊 Lakehouse", html:"<b>Upfront Cost:<\/b> Low–Med · <b>Control:<\/b> High · <b>Scale:<\/b> Massive (raw + structured in one) · <b>Best for:<\/b> BI + ML/AI together."}
      ];
      const out = labBox(body);
      labBtns(body, archs, a => { out.innerHTML = a.html; });
    });

  labCard(mount, "1.7 Inmon (Top-Down) vs Kimball (Bottom-Up)", "Build-Order Comparison",
    "<b>Inmon:<\/b> Plan & build the entire city's roads and water pipes before anyone moves in. <b>Kimball:<\/b> Build one working neighbourhood first, then connect more neighbourhoods.",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"🏛️ Inmon (Top-Down)", html:"<b>Order:<\/b> Sources → 3NF Enterprise DW → Dependent Data Marts.<br><b>Pros:<\/b> Single source of truth, low redundancy. <b>Cons:<\/b> Takes months/years before first dashboard."},
        {label:"🧱 Kimball (Bottom-Up)", html:"<b>Order:<\/b> Sources → Star-Schema Data Marts (conformed dimensions) → Enterprise Bus.<br><b>Pros:<\/b> Fast business value in weeks. <b>Cons:<\/b> Needs discipline to keep dimensions conformed."}
      ], it => { out.innerHTML = it.html; });
    });
});

// 1.12 The 9-Step BI Process (u1-10)
regLab("u1-10", mount => {
  labCard(mount, "1.12 The 9-Step BI Process (ShopEasy Sale)", "Step-by-Step Walkthrough",
    "An assembly line: raw metal enters at step 1, and a finished car rolls out at step 9.",
    body => {
      const steps = [
        "1. Business Goal: Reduce Q4 stockouts in Pokhara.",
        "2. Data Collection: Pull POS sales + supplier lead times.",
        "3. Data Cleaning: Fix missing SKUs & standardize date formats.",
        "4. Data Integration: Merge POS, Inventory, and Supplier tables.",
        "5. Data Storage: Load into Star Schema Data Warehouse.",
        "6. Data Analysis: Run OLAP slice/dice & stockout trend query.",
        "7. Visualization: Plot branch stockout heatmap in Power BI.",
        "8. Decision Making: Manager approves 2-week safety stock.",
        "9. Action & Feedback: Reorder triggered; monitor next month's KPI."
      ];
      const out = labBox(body);
      labSlider(body, "BI Process Step", 1, 9, 1, 1, v => `Step ${v}/9`, v => {
        out.innerHTML = `<div style="font-weight:700;color:var(--acc);margin-bottom:4px">${steps[v-1]}<\/div>
        <div style="height:6px;background:var(--bg2);border-radius:4px;overflow:hidden"><div style="width:${(v/9)*100}%;height:100%;background:var(--acc);transition:width .2s"><\/div><\/div>`;
      });
    });
});

// 1.10 BI vs BA vs DA vs DS vs AI vs DSS (u1-13)
regLab("u1-13", mount => {
  labCard(mount, "1.10 BI vs BA vs Data Analytics vs Data Science vs AI vs DSS", "Concept Differentiator",
    "<b>BI<\/b> is the rear-view mirror (what happened); <b>BA/DS<\/b> is the GPS predicting traffic ahead; <b>AI<\/b> is the self-driving autopilot.",
    body => {
      const items = [
        {label:"BI", html:"<b>Business Intelligence:<\/b> Past & present reporting, dashboards, KPIs (<i>What happened?<\/i>)."},
        {label:"BA", html:"<b>Business Analytics:<\/b> Statistical & predictive analysis for business decisions (<i>Why & what next?<\/i>)."},
        {label:"Data Analytics", html:"<b>Data Analytics:<\/b> Broad umbrella of inspecting, cleaning, and modeling data to find insights."},
        {label:"Data Science", html:"<b>Data Science:<\/b> ML, programming, and math on big/unstructured data to build predictive models."},
        {label:"AI", html:"<b>Artificial Intelligence:<\/b> Systems that mimic human intelligence — vision, NLP, autonomous decisions."},
        {label:"DSS", html:"<b>Decision Support System:<\/b> Interactive software helping managers solve semi-structured problems."}
      ];
      const out = labBox(body);
      labBtns(body, items, it => { out.innerHTML = it.html; });
    });
});

// === labs_u2.js ===
// Unit 2: Data Warehousing (22 interactive visuals & analogies)

// 2.1 & 2.2 (u2-02)
regLab("u2-02", mount => {
  labCard(mount, "2.1 Data vs Database vs Data Warehouse", "Query Comparison",
    "A loose sticky note (Data) vs a shop's daily cash register (Database) vs the company's 10-year central archive (Data Warehouse).",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"📝 Raw Data", html:"<b>Question:<\/b> 'What did we sell?'<br><b>Answer:<\/b> Unorganized <code>120, 'Tea', 2026-01-05<\/code> — no structure or query engine."},
        {label:"🗄️ Database (OLTP)", html:"<b>Question:<\/b> 'What is Order #4012's status right now?'<br><b>Answer:<\/b> Instant lookup of current operational state. Slow if asked for 5-year trends."},
        {label:"🏛️ Data Warehouse (OLAP)", html:"<b>Question:<\/b> 'Compare Q4 tea sales across 50 branches over 5 years.'<br><b>Answer:<\/b> Fast analytical answer from integrated historical data."}
      ], it => { out.innerHTML = it.html; });
    });

  labCard(mount, "2.2 Four DW Characteristics (Inmon)", "Interactive Demo",
    "A library: sorted by <b>Subject<\/b> (not author's birth date), one <b>Integrated<\/b> catalogue, old editions kept (<b>Time-variant<\/b>), and books aren't scribbled in (<b>Non-volatile<\/b>).",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"1. Subject-Oriented", html:"Organized around <b>Customers, Products, Sales<\/b> — not around app screens like 'Checkout_App_v2'."},
        {label:"2. Integrated", html:"POS uses <code>M/F<\/code>, HR uses <code>1/0<\/code>, CRM uses <code>Male/Female<\/code> → DW merges all into <b><code>Male / Female<\/code><\/b>."},
        {label:"3. Time-Variant", html:"Every row has a timestamp (5–10 years of history). You can compare 2022 vs 2026."},
        {label:"4. Non-Volatile", html:"Data is loaded once and read many times — <b>no in-place UPDATE/DELETE<\/b> of historical facts."}
      ], it => { out.innerHTML = it.html; });
    });
});

// 2.3, 2.5, 2.6 (u2-04)
regLab("u2-04", mount => {
  labCard(mount, "2.3 OLTP vs OLAP Workload", "Lane Simulator",
    "Cashier lane (OLTP: fast, small, frequent) vs Accountant's office (OLAP: slow, huge, complex). Putting the accountant in the cashier lane blocks every customer!",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"🛒 OLTP (Billing Counter)", html:"<b>Query:<\/b> <code>INSERT INTO orders VALUES (...)<\/code><br><b>Rows:<\/b> 1–10 · <b>Speed:<\/b> 5ms · <b>Normalized:<\/b> 3NF."},
        {label:"📊 OLAP (Analytics)", html:"<b>Query:<\/b> <code>SELECT region, SUM(sales) FROM fact_sales GROUP BY region<\/code><br><b>Rows:<\/b> 50M · <b>Speed:<\/b> 2s · <b>Denormalized:<\/b> Star Schema."},
        {label:"💥 Mixing Both", html:"<span style='color:#ef4444'><b>Lock Contention!<\/b><\/span> Heavy <code>GROUP BY<\/code> locks tables → POS checkout freezes for customers."}
      ], it => { out.innerHTML = it.html; });
    });

  labCard(mount, "2.5 Operational Data Store (ODS)", "Pipeline Highlight",
    "A hospital waiting room: patients arrive fresh from the ambulance (OLTP) before being filed into long-term medical archives (DW).",
    body => {
      const out = labBox(body);
      out.innerHTML = `<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:12px">
        <span style="padding:6px 10px;border-radius:6px;background:var(--bg2)">OLTP Sources<\/span> →
        <span style="padding:6px 10px;border-radius:6px;background:var(--acc);color:#fff;font-weight:700">ODS (Current / Near-Real-Time, Integrated)<\/span> →
        <span style="padding:6px 10px;border-radius:6px;background:var(--bg2)">Data Warehouse (Historical)<\/span>
      <\/div><div style="margin-top:8px;color:var(--muted)">Use ODS when you need <b>today's<\/b> integrated operational view without waiting for nightly DW batch loads.<\/div>`;
    });

  labCard(mount, "2.6 Metadata: Technical / Business / Operational", "Column Inspector",
    "A library catalogue card: it isn't the book itself, it tells you who wrote it, where it sits, and when it was added.",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"🔧 Technical Metadata", html:"<code>net_amt DECIMAL(12,2)<\/code>, PK/FK constraints, source table <code>pos.dbo.sales<\/code>."},
        {label:"💼 Business Metadata", html:"'Net Sales = Gross Revenue minus Discounts and Returns, excluding VAT.' Owner: Finance."},
        {label:"⏱️ Operational Metadata", html:"Last ETL run: <code>2026-12-06 02:00 AM<\/code> · Rows loaded: <code>142,810<\/code> · Status: <b>Success<\/b>."}
      ], it => { out.innerHTML = it.html; });
    });
});

// 2.4 & 2.7 (u2-05)
regLab("u2-05", mount => {
  labCard(mount, "2.4 Data Mart vs EDW vs Virtual DW", "Scope Switcher",
    "Supermarket (EDW) vs Produce/Bakery departments (Data Marts) vs a glass window looking into suppliers' stock (Virtual DW).",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"🏢 Enterprise DW (EDW)", html:"Organization-wide, all departments, single source of truth. High cost, long build."},
        {label:"🏬 Data Mart", html:"Department-specific subset (e.g., Sales Mart, HR Mart). Fast to build, focused."},
        {label:"🪟 Virtual DW", html:"No physical copy — just SQL views querying operational DBs live. Cheap, but can slow OLTP."}
      ], it => { out.innerHTML = it.html; });
    });

  labCard(mount, "2.7 Data Lake vs Data Warehouse vs Lakehouse", "Drop-a-File Test",
    "<b>Lake:<\/b> Reservoir storing raw rainwater. <b>Warehouse:<\/b> Bottled, filtered drinking water. <b>Lakehouse:<\/b> A lake with a built-in filtration plant.",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"🌊 Data Lake (Schema-on-Read)", html:"Drop in JSON, images, CSV, logs → <b>Accepted immediately!<\/b> Cheap storage, but risk of becoming a 'data swamp'."},
        {label:"🏛️ Data Warehouse (Schema-on-Write)", html:"Drop in messy JSON → <b>Rejected!<\/b> Must be cleaned & fitted to strict tables first. Fast SQL BI."},
        {label:"🏡 Lakehouse (Best of Both)", html:"Stores raw + structured in open Parquet/Delta tables with ACID transactions & BI speed."}
      ], it => { out.innerHTML = it.html; });
    });
});

// 2.8 (u2-06)
regLab("u2-06", mount => {
  labCard(mount, "2.8 Three-Tier DW Architecture", "Tier Explorer",
    "A restaurant: <b>Bottom Tier<\/b> = Kitchen (prep & storage), <b>Middle Tier<\/b> = Waiter (OLAP server), <b>Top Tier<\/b> = Diner's table (BI dashboards).",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"Bottom Tier (Storage + ETL)", html:"RDBMS / Cloud DW + ETL tools extracting, cleaning, and storing historical data."},
        {label:"Middle Tier (OLAP Engine)", html:"ROLAP/MOLAP server translating user clicks into fast multidimensional aggregations."},
        {label:"Top Tier (Front-End BI)", html:"Dashboards, ad-hoc query tools, and data mining clients."}
      ], it => { out.innerHTML = it.html; });
    });
});

// 2.9, 2.10, 2.11, 2.12 (u2-08)
regLab("u2-08", mount => {
  labCard(mount, "2.9 Extract: Full vs Incremental vs CDC", "Row-Movement Demo",
    "Photocopying an entire 500-page book every night (Full) vs only the pages edited today (Incremental / CDC).",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"Full Extract", html:"Copies all <b>1,000,000 rows<\/b> every night. Simple, but slow & heavy on network."},
        {label:"Incremental (Timestamp)", html:"Copies only rows where <code>updated_at > last_run<\/code> (<b>3,200 rows<\/b>). Misses hard deletes."},
        {label:"CDC (Change Data Capture)", html:"Reads DB transaction log — captures every <b>INSERT, UPDATE, DELETE<\/b> in near real-time."}
      ], it => { out.innerHTML = it.html; });
    });

  labCard(mount, "2.10 Transform Steps (7-Step Cleaning)", "Before / After Toggle",
    "Washing, peeling, chopping, and seasoning raw vegetables before cooking.",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"😬 Dirty Raw Data", html:"<code>{name:'ram', age:-5, city:'ktm', phone:null}<\/code> + duplicate row"},
        {label:"✨ After 7 Transform Steps", html:"<b>Clean/Filter:<\/b> drop <code>age&lt;0<\/code> · <b>Standardize:<\/b> <code>'ktm'→'Kathmandu'<\/code> · <b>Dedupe:<\/b> 1 row · <b>Enrich:<\/b> add <code>region='Bagmati'<\/code>."}
      ], it => { out.innerHTML = it.html; });
    });

  labCard(mount, "2.11 Load Types: Initial, Full, Incremental, Batch, Real-Time", "Load Timeline",
    "Filling a water tank once (Initial), draining & refilling nightly (Full), topping up hourly (Incremental/Batch), or a live tap (Real-time).",
    body => {
      const out = labBox(body);
      labSlider(body, "Batch Interval", 0, 24, 6, 12, v => v===0?"Streaming":`Every ${v}h`, v => {
        out.innerHTML = v===0
          ? "<b>Real-Time Streaming Load:<\/b> Rows appear in DW within seconds via Kafka/Snowpipe."
          : `<b>Scheduled Batch Load (every ${v}h):<\/b> Efficient bulk inserts during off-peak hours.`;
      });
    });

  labCard(mount, "2.12 ETL vs ELT", "Order Comparison",
    "<b>ETL:<\/b> Cook at home, then deliver hot food. <b>ELT:<\/b> Deliver raw groceries to a giant restaurant kitchen and cook them there.",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"ETL (Extract → Transform → Load)", html:"Transforms on a separate ETL server <b>before<\/b> loading into DW. Best for legacy/on-prem & strict PII masking."},
        {label:"ELT (Extract → Load → Transform)", html:"Loads raw data straight into Cloud DW (Snowflake/BigQuery), then transforms using SQL/dbt."}
      ], it => { out.innerHTML = it.html; });
    });
});

// 2.13, 2.14, 2.15, 2.16 (u2-10)
regLab("u2-10", mount => {
  labCard(mount, "2.13 Conceptual → Logical → Physical Model", "Zoom Slider",
    "Pencil sketch (Conceptual) → Architect's blueprint (Logical) → Built house with bricks & pipes (Physical).",
    body => {
      const out = labBox(body);
      const lvls = [
        "<b>1. Conceptual:<\/b> Business entities only — <code>Customer<\/code> buys <code>Product<\/code> at <code>Store<\/code>.",
        "<b>2. Logical:<\/b> Attributes, PKs, FKs, cardinality — <code>cust_id (PK)<\/code>, <code>store_id (FK)<\/code>.",
        "<b>3. Physical:<\/b> Actual SQL types, indexes, partitions — <code>INT8, VARCHAR(64), PARTITION BY DATE<\/code>."
      ];
      labSlider(body, "Detail Level", 1, 3, 1, 1, v => ["Conceptual","Logical","Physical"][v-1], v => { out.innerHTML = lvls[v-1]; });
    });

  labCard(mount, "2.14 Fact vs Dimension Tables", "Receipt Splitter",
    "A store receipt: the <b>numbers you add up<\/b> (Qty=2, Total=Rs.500) are the <b>Fact<\/b>; the <b>who/what/where/when<\/b> labels are <b>Dimensions<\/b>.",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"📊 Fact Table (fact_sales)", html:"Stores measurable numbers + foreign keys: <code>date_key, prod_key, store_key, qty_sold, net_amount<\/code>. Narrow & very tall (millions of rows)."},
        {label:"🏷️ Dimension Tables (dim_product, dim_store...)", html:"Stores descriptive text for filtering/grouping: <code>product_name, category, brand, city<\/code>. Wide & shorter."}
      ], it => { out.innerHTML = it.html; });
    });

  labCard(mount, "2.15 Grain (Granularity)", "Resolution Slider",
    "Photo resolution: 4K (line-item) lets you zoom into every detail; thumbnail (monthly) is tiny but you can't zoom in.",
    body => {
      const out = labBox(body);
      const grains = [
        {name:"Line-Item Grain", rows:"10,000,000 rows/yr", flex:"✅ Can answer ANY question (by SKU, hour, receipt)."},
        {name:"Daily Summary Grain", rows:"365,000 rows/yr", flex:"⚠️ Fast, but lost individual receipt & hour detail."},
        {name:"Monthly Summary Grain", rows:"12,000 rows/yr", flex:"❌ Tiny table, but cannot drill down to day or product."}
      ];
      labSlider(body, "Grain Level", 1, 3, 1, 1, v => grains[v-1].name, v => {
        const g = grains[v-1];
        out.innerHTML = `<b>${g.name}<\/b> · <code>${g.rows}<\/code><br>${g.flex}`;
      });
    });

  labCard(mount, "2.16 Star vs Snowflake vs Fact Constellation", "Schema Switcher",
    "<b>Star:<\/b> Sun with planets (1 join). <b>Snowflake:<\/b> Planets with moons (extra joins). <b>Constellation:<\/b> Two suns sharing planets.",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"⭐ Star Schema", html:"Denormalized dimensions. <b>1 join<\/b> per dimension → fastest BI queries."},
        {label:"❄️ Snowflake Schema", html:"Normalized dimensions (e.g. <code>dim_prod → dim_cat<\/code>). Saves space, but <b>more joins<\/b> = slower."},
        {label:"🌌 Galaxy / Constellation", html:"Multiple fact tables (<code>fact_sales<\/code> & <code>fact_inventory<\/code>) sharing conformed dimensions."}
      ], it => { out.innerHTML = it.html; });
    });
});

// 2.17, 2.18, 2.19, 2.20, 2.21 (u2-11)
regLab("u2-11", mount => {
  labCard(mount, "2.17 Additive / Semi-Additive / Non-Additive Facts", "Sum Tester",
    "Adding daily sales across a week makes sense (Additive). Adding your bank balance on Mon + Tue + Wed does NOT (Semi-additive)!",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"✅ Additive (Sales_Amt)", html:"Can be summed across <b>all<\/b> dimensions (Time, Store, Product)."},
        {label:"⚠️ Semi-Additive (Account_Balance)", html:"Can sum across Customers/Branches, but <b>NOT across Time<\/b> (use AVG or LAST instead)."},
        {label:"🚫 Non-Additive (Profit_Margin %)", html:"Cannot be summed across <b>any<\/b> dimension — must recompute <code>SUM(Profit)/SUM(Sales)<\/code>."}
      ], it => { out.innerHTML = it.html; });
    });

  labCard(mount, "2.18 Fact Table Types", "4-Type Selector",
    "<b>Transaction<\/b> = receipt · <b>Periodic Snapshot<\/b> = monthly bank statement · <b>Accumulating<\/b> = parcel tracking row · <b>Factless<\/b> = attendance sheet.",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"Transaction", html:"One row per event (e.g., each POS scan)."},
        {label:"Periodic Snapshot", html:"One row per fixed interval (e.g., end-of-month inventory)."},
        {label:"Accumulating Snapshot", html:"One row per lifecycle, updated as milestones happen (Ordered → Packed → Shipped → Delivered)."},
        {label:"Factless Fact", html:"No numeric measure — records that an event happened (e.g., Student attended Class)."}
      ], it => { out.innerHTML = it.html; });
    });

  labCard(mount, "2.19 Slowly Changing Dimensions (SCD Types 0–3)", "City-Change Simulator",
    "Customer Sita moves from <b>Pokhara<\/b> to <b>Kathmandu<\/b>. How does your contact book store it?",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"Type 0 (Retain Original)", html:"Keep <code>Pokhara<\/code> forever. Never update."},
        {label:"Type 1 (Overwrite)", html:"Overwrite with <code>Kathmandu<\/code>. <b>Old history lost!<\/b>"},
        {label:"Type 2 (Add New Row)", html:"Keep old row (<code>valid_to: 2026-11-30, current: N<\/code>) + insert new row (<code>Kathmandu, current: Y<\/code>). <b>Full history preserved!<\/b>"},
        {label:"Type 3 (Add Column)", html:"<code>prev_city: Pokhara<\/code>, <code>curr_city: Kathmandu<\/code>. Keeps only 1 prior value."}
      ], it => { out.innerHTML = it.html; });
    });

  labCard(mount, "2.20 Special Dimensions (Surrogate, Degenerate, Junk, Role-Playing, Conformed)", "Mini Glossary",
    "Roll numbers replacing student names (Surrogate); one ID card used at library, hostel & exam hall (Conformed).",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"Surrogate Key", html:"Meaningless integer PK (1, 2, 3...) generated by DW — isolates DW from source ID changes."},
        {label:"Degenerate Dim", html:"An ID like <code>invoice_no<\/code> stored directly in the Fact table with no separate Dim table."},
        {label:"Junk Dim", html:"Groups stray low-cardinality flags (<code>is_gift, pay_mode<\/code>) into one tidy table."},
        {label:"Role-Playing Dim", html:"One <code>dim_date<\/code> linked multiple times as <code>order_date<\/code>, <code>ship_date<\/code>, <code>due_date<\/code>."},
        {label:"Conformed Dim", html:"Shared dimension (e.g. <code>dim_customer<\/code>) identical across multiple Fact tables."}
      ], it => { out.innerHTML = it.html; });
    });

  labCard(mount, "2.21 Hierarchies, Drill-Down & Roll-Up", "Zoom Demo",
    "Zooming on Google Maps: Country → Province → District → Street (Drill-down) or zooming back out (Roll-up).",
    body => {
      const out = labBox(body);
      const lvls = ["Year: 2026 (Rs. 120M)", "Quarter: Q1–Q4 (Rs. 30M avg)", "Month: Jan–Dec (Rs. 10M avg)", "Day: 365 days (Rs. 328k avg)"];
      labSlider(body, "Hierarchy Level", 1, 4, 1, 1, v => ["Year","Quarter","Month","Day"][v-1], v => {
        out.innerHTML = `<b>${lvls[v-1]}<\/b><br><span style="color:var(--muted)">Move right = <b>Drill-Down<\/b> (more detail) · Move left = <b>Roll-Up<\/b> (summary).<\/span>`;
      });
    });
});

// 2.22 (u2-12)
regLab("u2-12", mount => {
  labCard(mount, "2.22 DW Development Lifecycle", "Phase Loop",
    "Building a house: Requirements → Blueprint → Foundation → Plumbing (ETL) → Move-in → Maintenance.",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"1. Requirements", html:"Interview business users for KPIs and grain."},
        {label:"2. Modeling", html:"Design Star Schema (Fact + Dimension tables)."},
        {label:"3. ETL Build", html:"Extract, clean, and load pipelines."},
        {label:"4. BI & Testing", html:"Build dashboards + reconcile totals against source."},
        {label:"5. Deploy & Maintain", html:"Train users, monitor SLAs, evolve schema."}
      ], it => { out.innerHTML = it.html; });
    });
});

// === labs_u3.js ===
// Unit 3: Data Mining (38 interactive visuals & analogies)

// 3.1 & 3.2 (u3-04)
regLab("u3-04", mount => {
  labCard(mount, "3.1 KDD vs Data Mining", "Pipeline Highlight",
    "KDD is the entire gold-rush operation (prospecting, digging, refining, selling); Data Mining is just the digging step.",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"1. Selection", html:"Pick relevant target data from DB/DW."},
        {label:"2. Preprocessing", html:"Clean noise & missing values."},
        {label:"3. Transformation", html:"Normalize & encode features."},
        {label:"4. Data Mining ★", html:"<b>Core step:<\/b> Run algorithms (trees, clusters, rules) to extract patterns."},
        {label:"5. Evaluation", html:"Interpret & validate useful knowledge."}
      ], it => { out.innerHTML = it.html; }, 3);
    });

  labCard(mount, "3.2 Patterns, Relationships, Trends & Anomalies", "4-Concept Switcher",
    "Spotting fashion (patterns), friendships (relationships), seasons (trends), and oddballs in a crowd (anomalies).",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"Pattern", html:"Recurring structure: <i>'80% of weekend shoppers buy snacks.'<\/i>"},
        {label:"Relationship", html:"Correlation: <i>'Higher ad spend → higher clicks.'<\/i>"},
        {label:"Trend", html:"Directional movement over time: <i>'Mobile orders up 12% YoY.'<\/i>"},
        {label:"Anomaly", html:"Unexpected spike/drop: <i>'Rs. 500,000 purchase at 3 AM from new IP.'<\/i>"}
      ], it => { out.innerHTML = it.html; });
    });
});

// 3.3 CRISP-DM (u3-05)
regLab("u3-05", mount => {
  labCard(mount, "3.3 CRISP-DM Iterative Loop", "Phase Explorer",
    "Cooking: you don't just follow steps 1→6 blindly — you taste and loop back to adjust seasoning.",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"1. Business Understanding", html:"Define objective (e.g., reduce churn by 10%)."},
        {label:"2. Data Understanding", html:"Explore tables, distributions, quality issues."},
        {label:"3. Data Preparation", html:"Clean, join, engineer features (takes ~70% of time!)."},
        {label:"4. Modeling", html:"Train KNN, Trees, Naive Bayes, etc. (loops back to Prep if needed)."},
        {label:"5. Evaluation", html:"Check F1/AUC against business goal."},
        {label:"6. Deployment", html:"Put model into production & monitor drift."}
      ], it => { out.innerHTML = it.html; });
    });
});

// 3.4 - 3.11 Preprocessing (u3-06)
regLab("u3-06", mount => {
  labCard(mount, "3.4 Missing Value Handling", "Strategy Tester",
    "Filling blanks on a paper form: guess the average, pick the middle value, or toss the form out.",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"Original: [20, 22, ?, 25, 95]", html:"One missing value <code>?<\/code> and one extreme outlier <code>95<\/code>."},
        {label:"Mean Fill (40.5)", html:"<code>[20, 22, <b>40.5<\/b>, 25, 95]<\/code> — pulled up by outlier 95!"},
        {label:"Median Fill (23.5)", html:"<code>[20, 22, <b>23.5<\/b>, 25, 95]<\/code> — robust against outliers!"},
        {label:"Drop Row", html:"<code>[20, 22, 25, 95]<\/code> — loses data; bad if many rows have blanks."}
      ], it => { out.innerHTML = it.html; });
    });

  labCard(mount, "3.5 Noise Smoothing by Binning", "Bin Smoother",
    "Turning a bumpy cobblestone road into smooth steps.",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"Raw: [4, 8, 15] | [21, 21, 24]", html:"Two equal-frequency bins of 3 items each."},
        {label:"Smooth by Mean", html:"<code>[9, 9, 9] | [22, 22, 22]<\/code> — replaces each bin with its average."},
        {label:"Smooth by Boundary", html:"<code>[4, 4, 15] | [21, 21, 24]<\/code> — snaps each value to nearest bin edge."}
      ], it => { out.innerHTML = it.html; });
    });

  labCard(mount, "3.6 Outliers: Z-Score & IQR Rule", "Outlier Detector",
    "A 7-foot giant standing in a classroom of 5-foot kids.",
    body => {
      const out = labBox(body);
      labSlider(body, "Test Value (x)", 10, 100, 5, 45, v => `x = ${v}`, v => {
        const z = ((v - 30) / 10).toFixed(2);
        const iqrOut = v > 55 || v < 5;
        out.innerHTML = `Dataset: Mean=30, SD=10, Q1=20, Q3=40 (IQR=20, Upper Fence=40+1.5×20=<b>70<\/b>).<br>
        <b>Z-score:<\/b> <code>${z}<\/code> (${Math.abs(z)>2?"<span style='color:#ef4444'>Outlier (|Z|>2)<\/span>":"<span style='color:#22c55e'>Normal<\/span>"}) · 
        <b>IQR Fence:<\/b> ${v>70||v< -10?"<span style='color:#ef4444'>Outlier<\/span>":"<span style='color:#22c55e'>Inside fences<\/span>"}`;
      });
    });

  labCard(mount, "3.7 Normalization: Min-Max vs Z-Score vs Decimal Scaling", "Scale Comparer",
    "Comparing exam marks out of 10 with salary out of 100,000 — without scaling, salary dominates KNN distance!",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"Min-Max [0, 1]", html:"<code>(x - min) / (max - min)<\/code> → squashes all values cleanly into <code>[0, 1]<\/code>."},
        {label:"Z-Score (Standardization)", html:"<code>(x - μ) / σ<\/code> → centers at 0 with SD = 1. Handles outliers better."},
        {label:"Decimal Scaling", html:"<code>x / 10^j<\/code> → moves decimal point so max(|x'|) &lt; 1."}
      ], it => { out.innerHTML = it.html; });
    });

  labCard(mount, "3.8 Encoding: Label vs One-Hot", "Category Converter",
    "Label encoding gives colours seat numbers (Red=1, Blue=2, Green=3 — falsely implying Green > Red). One-Hot gives each colour its own checkbox.",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"Label Encoding", html:"Red→<code>0<\/code>, Blue→<code>1<\/code>, Green→<code>2<\/code>. Good for ordinal (Low/Med/High), bad for nominal!"},
        {label:"One-Hot Encoding", html:"Red→<code>[1,0,0]<\/code>, Blue→<code>[0,1,0]<\/code>, Green→<code>[0,0,1]<\/code>. No false ordering."}
      ], it => { out.innerHTML = it.html; });
    });

  labCard(mount, "3.9 Data Reduction (PCA, Feature Selection, Sampling) & 3.10 Curse of Dimensionality", "Dimension Explorer",
    "<b>PCA:<\/b> Shining a flashlight on a 3D object to cast a 2D shadow that keeps the most shape. <b>Curse of Dimensionality:<\/b> Finding a friend in a 1-room flat vs a 100-floor building.",
    body => {
      const out = labBox(body);
      labSlider(body, "Dimensions (d)", 2, 100, 2, 10, d => `${d}D`, d => {
        const sparsity = (1 - Math.pow(0.8, d)).toFixed(4);
        out.innerHTML = `At <b>${d} dimensions<\/b>, volume grows exponentially — ${(sparsity*100).toFixed(1)}% of data sits near the edges, and nearest-neighbour distances converge. Use <b>PCA<\/b> or <b>Feature Selection<\/b> to reduce dimensions!`;
      });
    });

  labCard(mount, "3.11 Discretization: Equal-Width vs Equal-Frequency", "Binning Mode",
    "Cutting a loaf into equal-centimeter slices (Equal-Width) vs equal-calorie slices (Equal-Frequency).",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"Equal-Width", html:"Range <code>[0–100]<\/code> ÷ 2 bins → <code>[0–50]<\/code> and <code>[51–100]<\/code>. Skewed data leaves some bins nearly empty."},
        {label:"Equal-Frequency", html:"Sort values and put <b>same count<\/b> of items in each bin. Handles skewed data well."}
      ], it => { out.innerHTML = it.html; });
    });

  labCard(mount, "3.6 Interactive Outliers: Box Plot (IQR) & Z-Score", "Draggable Outlier Canvas",
    "Drag the red point along the number line to see when it crosses the 1.5×IQR fence and Z > 2.5!",
    body => {
      const c = labCanvas(body, 520, 120), out = labBox(body);
      const base = [18, 22, 24, 25, 27, 29, 31, 33, 36];
      let pt = 55;
      function draw(){
        const g = c.getContext("2d"), W = c.width, H = c.height;
        g.clearRect(0,0,W,H);
        const toX = v => 30 + (v / 80) * (W - 60);
        // axis
        g.strokeStyle = "#94a3b8"; g.lineWidth = 1.5;
        g.beginPath(); g.moveTo(30, 85); g.lineTo(W-30, 85); g.stroke();
        // Q1=24, Med=27, Q3=31, IQR=7, upperFence=31+10.5=41.5
        const q1=24, med=27, q3=31, iqr=7, uf=q3+1.5*iqr, lf=q1-1.5*iqr;
        g.strokeStyle = "#dc2626"; g.setLineDash([4,4]);
        g.beginPath(); g.moveTo(toX(uf), 20); g.lineTo(toX(uf), 90); g.stroke();
        g.setLineDash([]);
        // box
        g.fillStyle = "rgba(37,99,235,0.2)"; g.strokeStyle = "#2563eb"; g.lineWidth = 2;
        g.fillRect(toX(q1), 35, toX(q3)-toX(q1), 30);
        g.strokeRect(toX(q1), 35, toX(q3)-toX(q1), 30);
        g.beginPath(); g.moveTo(toX(med), 35); g.lineTo(toX(med), 65); g.stroke();
        // base points
        base.forEach(v => { g.fillStyle = "#2563eb"; g.beginPath(); g.arc(toX(v), 85, 4, 0, 7); g.fill(); });
        // draggable point
        const isOut = pt > uf || pt < lf;
        g.fillStyle = isOut ? "#dc2626" : "#15803d";
        g.beginPath(); g.arc(toX(pt), 50, 8, 0, 7); g.fill();
        const mean = (base.reduce((a,b)=>a+b,0)+pt)/10;
        const std = Math.sqrt(base.concat([pt]).reduce((a,b)=>a+(b-mean)**2,0)/10);
        const z = ((pt - mean) / std).toFixed(2);
        out.innerHTML = `Point = <b>${pt.toFixed(1)}<\/b> · Upper IQR Fence = <b>${uf.toFixed(1)}<\/b> · Z-Score = <b>${z}<\/b> → <b>${isOut ? "🚨 OUTLIER" : "✅ Normal"}<\/b>`;
      }
      c.onpointerdown = e => { const r = c.getBoundingClientRect(); pt = Math.max(5, Math.min(78, ((e.clientX-r.left)/r.width * c.width - 30) / (c.width - 60) * 80)); draw(); };
      draw();
    });

  labCard(mount, "3.9 Interactive PCA: Rotate Principal Axis", "Interactive Projection Canvas",
    "Rotate the blue axis (θ) to see how PCA maximizes variance retained and minimizes red reconstruction error!",
    body => {
      const c = labCanvas(body, 520, 200), out = labBox(body);
      const pts = [[-70,-40],[-50,-25],[-35,-20],[-15,-5],[0,5],[20,12],[38,24],[55,32],[75,45],[-25,-30],[45,15]];
      let ang = 30;
      function draw(){
        const g = c.getContext("2d"), W = c.width, H = c.height, cx = W/2, cy = H/2;
        g.clearRect(0,0,W,H);
        const rad = ang * Math.PI / 180, ux = Math.cos(rad), uy = -Math.sin(rad);
        g.strokeStyle = "#2563eb"; g.lineWidth = 2;
        g.beginPath(); g.moveTo(cx - ux*220, cy - uy*220); g.lineTo(cx + ux*220, cy + uy*220); g.stroke();
        let varProj = 0, varTot = 0;
        pts.forEach(([x,y]) => {
          varTot += x*x + y*y;
          const proj = x*ux + (-y)*uy;
          varProj += proj*proj;
          const px = cx + proj*ux, py = cy + proj*uy;
          g.strokeStyle = "rgba(220,38,38,0.6)"; g.setLineDash([3,3]);
          g.beginPath(); g.moveTo(cx+x, cy-y); g.lineTo(px, py); g.stroke(); g.setLineDash([]);
          g.fillStyle = "#15803d"; g.beginPath(); g.arc(cx+x, cy-y, 5, 0, 7); g.fill();
          g.fillStyle = "#2563eb"; g.beginPath(); g.arc(px, py, 3.5, 0, 7); g.fill();
        });
        const pct = ((varProj / varTot) * 100).toFixed(1);
        out.innerHTML = `Axis Angle <b>${ang}°<\/b> · Variance Retained: <b>${pct}%<\/b> (Red dashed = reconstruction error)`;
      }
      labSlider(body, "Axis Angle θ", 0, 180, 2, 30, v => `${v}°`, v => { ang = v; draw(); });
      draw();
    });
});

// 3.12, 3.13, 3.18 (u3-08) - complements renderMLLab
regLab("u3-08", mount => {
  labCard(mount, "3.12 Supervised vs Unsupervised & 3.13 Train/Test Split / k-Fold CV", "Split Simulator",
    "<b>Supervised:<\/b> Learning with an answer key. <b>Unsupervised:<\/b> Sorting beads by colour with no instructions. <b>Train/Test:<\/b> Practice papers vs the real exam.",
    body => {
      const out = labBox(body);
      labSlider(body, "Train %", 50, 90, 5, 80, v => `${v}% Train / ${100-v}% Test`, v => {
        out.innerHTML = `<b>${v}% Training<\/b> teaches the model · <b>${100-v}% Testing<\/b> measures generalization.<br>
        <i>Tip:<\/i> With small data, use <b>5-Fold or 10-Fold Cross-Validation<\/b> so every sample gets a turn in the test set.`;
      });
    });

  labCard(mount, "3.18 SVM: Hyperplane, Margin & Kernel Trick", "Interactive SVM Canvas",
    "Building the widest possible road (maximum margin) between two villages; if they're in concentric rings, lift one village onto a hill (Kernel Trick) so a flat sheet separates them.",
    body => {
      const c = labCanvas(body, 520, 210);
      const ctx = c.getContext("2d");
      const out = labBox(body);
      let mode = "linear";
      const linPts = [[80,60,0],[110,95,0],[140,70,0],[160,115,0],[340,120,1],[380,150,1],[410,95,1],[440,140,1]];
      const ringPts = [[260,105,0],[240,90,0],[280,120,0],[250,125,0],[170,105,1],[350,105,1],[260,35,1],[260,175,1],[195,55,1],[325,155,1]];
      function draw(){
        ctx.clearRect(0,0,c.width,c.height);
        if(mode==="linear"){
          ctx.fillStyle="rgba(59,130,246,0.08)"; ctx.fillRect(0,0,250,210);
          ctx.fillStyle="rgba(239,68,68,0.08)"; ctx.fillRect(250,0,270,210);
          ctx.strokeStyle="#22c55e"; ctx.lineWidth=2.5;
          ctx.beginPath(); ctx.moveTo(250,0); ctx.lineTo(250,210); ctx.stroke();
          ctx.strokeStyle="#94a3b8"; ctx.lineWidth=1; ctx.setLineDash([4,4]);
          ctx.beginPath(); ctx.moveTo(160,0); ctx.lineTo(160,210); ctx.moveTo(340,0); ctx.lineTo(340,210); ctx.stroke(); ctx.setLineDash([]);
          linPts.forEach(([x,y,cls])=>{
            const sv = x===160 || x===340;
            ctx.fillStyle = cls===0?"#3b82f6":"#ef4444";
            ctx.beginPath(); ctx.arc(x,y,sv?8:6,0,Math.PI*2); ctx.fill();
            if(sv){ ctx.strokeStyle="#f59e0b"; ctx.lineWidth=2.5; ctx.stroke(); }
          });
          out.innerHTML = "<b>Linear SVM:<\/b> Green = Max-Margin Hyperplane · Dashed = Margin · <span style='color:#f59e0b'>Gold-ringed points = Support Vectors<\/span>.";
        } else {
          ctx.strokeStyle="#22c55e"; ctx.lineWidth=2.5;
          ctx.beginPath(); ctx.arc(260,105,58,0,Math.PI*2); ctx.stroke();
          ringPts.forEach(([x,y,cls])=>{
            ctx.fillStyle = cls===0?"#3b82f6":"#ef4444";
            ctx.beginPath(); ctx.arc(x,y,6,0,Math.PI*2); ctx.fill();
          });
          out.innerHTML = "<b>RBF Kernel Trick:<\/b> Data isn't linearly separable in 2D, so the kernel maps it to 3D where a flat plane slices the inner ring cleanly!";
        }
      }
      labBtns(body, [
        {label:"Linear SVM (Max Margin)", fn:()=>{mode="linear"; draw();}},
        {label:"RBF Kernel Trick (Rings)", fn:()=>{mode="ring"; draw();}}
      ], it => it.fn());
    });

  labCard(mount, "3.17 Logistic Regression: Sigmoid Curve & Decision Boundary", "Interactive Sigmoid Canvas",
    "<b>Dimmer switch vs hard boundary:<\/b> Adjust slope <i>w<\/i> and intercept <i>b<\/i> to see how the S-curve squashes scores into probabilities (0 to 1) and shifts the P=0.5 decision boundary!",
    body => {
      const c = labCanvas(body, 520, 190), out = labBox(body);
      const pts = [[1.2,0],[1.8,0],[2.3,0],[2.9,0],[3.4,1],[3.8,0],[4.3,1],[4.9,1],[5.5,1],[6.1,1]];
      let w = 2.0, b = -7.0;
      const sig = z => 1 / (1 + Math.exp(-z));
      function draw(){
        const g = c.getContext("2d"), W = c.width, H = c.height;
        g.clearRect(0,0,W,H);
        const toX = x => 30 + (x / 7.5) * (W - 60);
        const toY = p => H - 25 - p * (H - 50);
        // P=0.5 line
        g.strokeStyle = "#94a3b8"; g.setLineDash([4,4]);
        g.beginPath(); g.moveTo(30, toY(0.5)); g.lineTo(W-30, toY(0.5)); g.stroke();
        const xBound = -b / w;
        if(xBound > 0 && xBound < 7.5){
          g.strokeStyle = "#d97706";
          g.beginPath(); g.moveTo(toX(xBound), 15); g.lineTo(toX(xBound), H-20); g.stroke();
        }
        g.setLineDash([]);
        // Sigmoid curve
        g.strokeStyle = "#2563eb"; g.lineWidth = 2.5; g.beginPath();
        for(let x=0; x<=7.5; x+=0.1){
          const px = toX(x), py = toY(sig(w*x + b));
          x===0 ? g.moveTo(px,py) : g.lineTo(px,py);
        }
        g.stroke();
        // Points
        let correct = 0;
        pts.forEach(([x,y]) => {
          const pred = sig(w*x + b) >= 0.5 ? 1 : 0;
          if(pred === y) correct++;
          g.fillStyle = y ? "#15803d" : "#dc2626";
          g.beginPath(); g.arc(toX(x), toY(y), 6, 0, 7); g.fill();
        });
        out.innerHTML = `<b>w = ${w.toFixed(1)}, b = ${b.toFixed(1)}<\/b> · Decision Boundary at <b>x = ${xBound.toFixed(2)}<\/b> · Accuracy: <b>${correct}/${pts.length}<\/b>`;
      }
      labSlider(body, "Slope (w)", 0.5, 4.0, 0.1, 2.0, v => v.toFixed(1), v => { w = v; draw(); });
      labSlider(body, "Intercept (b)", -12, -2, 0.5, -7.0, v => v.toFixed(1), v => { b = v; draw(); });
      draw();
    });
});

// 3.19 - 3.23 Clustering (u3-09)
regLab("u3-09", mount => {
  labCard(mount, "3.19–3.23 Clustering Playground: K-Means, K-Medoids, DBSCAN & Hierarchical", "Interactive Canvas (Click to add points!)",
    "<b>K-Means:<\/b> Placing K shops to minimize walking. <b>DBSCAN:<\/b> Festival crowds vs lone walkers.",
    body => {
      const c = labCanvas(body, 520, 230);
      const ctx = c.getContext("2d");
      const cols = ["#3b82f6","#ef4444","#22c55e","#f59e0b"];
      let pts = [[90,70],[110,90],[80,100],[120,65],[380,60],[400,85],[420,70],[390,105],[240,170],[260,185],[225,190],[255,155],[460,190]];
      let centroids = [[100,80],[395,80],[245,175]];
      let mode = "kmeans", eps = 45;
      const out = labBox(body);
      function draw(){
        ctx.clearRect(0,0,c.width,c.height);
        if(mode==="kmeans"){
          pts.forEach(p=>{
            let best=0, bd=1e9;
            centroids.forEach((ct,i)=>{ const d=(p[0]-ct[0])**2+(p[1]-ct[1])**2; if(d<bd){bd=d;best=i;} });
            ctx.fillStyle = cols[best%cols.length];
            ctx.beginPath(); ctx.arc(p[0],p[1],6,0,Math.PI*2); ctx.fill();
          });
          centroids.forEach((ct,i)=>{
            ctx.strokeStyle="#fff"; ctx.lineWidth=2; ctx.fillStyle=cols[i%cols.length];
            ctx.beginPath(); ctx.rect(ct[0]-7,ct[1]-7,14,14); ctx.fill(); ctx.stroke();
          });
          out.innerHTML = "<b>K-Means:<\/b> Squares = centroids. Click canvas to add points, then click <b>Step K-Means<\/b> to watch centroids move!";
        } else {
          pts.forEach((p,i)=>{
            const nbrs = pts.filter(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<=eps).length;
            ctx.strokeStyle = "rgba(148,163,184,0.25)"; ctx.lineWidth=1;
            ctx.beginPath(); ctx.arc(p[0],p[1],eps,0,Math.PI*2); ctx.stroke();
            ctx.fillStyle = nbrs>=3 ? "#22c55e" : "#ef4444";
            ctx.beginPath(); ctx.arc(p[0],p[1],6,0,Math.PI*2); ctx.fill();
          });
          out.innerHTML = `<b>DBSCAN (ε=${eps}px, MinPts=3):<\/b> <span style="color:#22c55e">Green = Core<\/span>, <span style="color:#ef4444">Red = Noise/Outlier<\/span>.`;
        }
      }
      c.addEventListener("click", e=>{
        const r=c.getBoundingClientRect();
        pts.push([(e.clientX-r.left)*(c.width/r.width), (e.clientY-r.top)*(c.height/r.height)]);
        draw();
      });
      labBtns(body, [
        {label:"K-Means Mode", fn:()=>{mode="kmeans"; draw();}},
        {label:"Step K-Means →", fn:()=>{
          mode="kmeans";
          centroids = centroids.map((ct,i)=>{
            const mine = pts.filter(p=>{
              let best=0,bd=1e9; centroids.forEach((c2,j)=>{const d=(p[0]-c2[0])**2+(p[1]-c2[1])**2;if(d<bd){bd=d;best=j;}}); return best===i;
            });
            if(!mine.length) return ct;
            return [mine.reduce((a,b)=>a+b[0],0)/mine.length, mine.reduce((a,b)=>a+b[1],0)/mine.length];
          });
          draw();
        }},
        {label:"DBSCAN Mode", fn:()=>{mode="dbscan"; draw();}}
      ], it => it.fn());
    });
});

// 3.24 - 3.26 Association Rules (u3-10)
regLab("u3-10", mount => {
  labCard(mount, "3.24–3.26 Support, Confidence, Lift & Apriori vs FP-Growth", "Market Basket Calculator",
    "<b>Apriori property:<\/b> If a 2-player team can't win a match, adding a 3rd player won't make that 2-player core frequent either.",
    body => {
      const out = labBox(body);
      labSlider(body, "Baskets with Both {Bread, Butter}", 1, 50, 1, 20, v => `${v}/100`, v => {
        const sup = (v/100).toFixed(2);
        const conf = (v/40).toFixed(2); // assume Bread=40
        const lift = ((v/40)/0.5).toFixed(2); // assume Butter=50
        out.innerHTML = `Assuming 100 baskets (Bread=40, Butter=50):<br>
        <b>Support:<\/b> <code>${sup}<\/code> · <b>Confidence(Bread→Butter):<\/b> <code>${conf}<\/code> · <b>Lift:<\/b> <code>${lift}<\/code> (${lift>1?"<span style='color:#22c55e'>Positive association!<\/span>":lift<1?"<span style='color:#ef4444'>Negative<\/span>":"Independent"}).<br>
        <b>FP-Growth<\/b> compresses baskets into an <b>FP-Tree<\/b> (2 scans) — much faster than Apriori's repeated candidate generation.`;
      });
    });

  labCard(mount, "3.25–3.26 Interactive Apriori Pruning vs FP-Growth Tree", "Interactive Canvas",
    "<b>Apriori:<\/b> Generates candidates level-by-level (L1 → L2 → L3) and prunes anything below Min Support. <b>FP-Growth:<\/b> Compresses all transactions into one prefix tree (no candidate generation!).",
    body => {
      const c = labCanvas(body, 520, 200), out = labBox(body);
      let mode = "apriori", minSup = 2;
      // 5 transactions: {A,B,C}, {A,B}, {A,C,D}, {B,C}, {A,B,C,D} -> A:4, B:4, C:4, D:2
      const items1 = [{n:"A",c:4},{n:"B",c:4},{n:"C",c:4},{n:"D",c:2}];
      const items2 = [{n:"AB",c:3},{n:"AC",c:3},{n:"BC",c:3},{n:"AD",c:2},{n:"CD",c:2},{n:"BD",c:1}];
      const items3 = [{n:"ABC",c:2},{n:"ACD",c:2},{n:"ABD",c:1}];
      function draw(){
        const g = c.getContext("2d"), W = c.width, H = c.height;
        g.clearRect(0,0,W,H);
        g.font = "12px system-ui,sans-serif"; g.textAlign = "center";
        if(mode === "apriori"){
          const drawRow = (arr, y, label) => {
            g.fillStyle = "#64748b"; g.textAlign = "left"; g.fillText(label, 12, y+4); g.textAlign = "center";
            const step = (W - 90) / arr.length;
            arr.forEach((it, i) => {
              const x = 80 + step*i + step/2, ok = it.c >= minSup;
              g.fillStyle = ok ? "rgba(21,128,61,0.18)" : "rgba(220,38,38,0.18)";
              g.strokeStyle = ok ? "#15803d" : "#dc2626";
              g.lineWidth = 1.5; g.beginPath(); g.roundRect(x-26, y-14, 52, 26, 6); g.fill(); g.stroke();
              g.fillStyle = ok ? "#15803d" : "#dc2626";
              g.fillText(`${it.n}:${it.c}`, x, y+3);
            });
          };
          drawRow(items1, 35, "L1 (1-item)");
          drawRow(items2, 95, "L2 (2-item)");
          drawRow(items3, 155, "L3 (3-item)");
          out.innerHTML = `<b>Apriori (Min Support = ${minSup}):<\/b> Green = Frequent · Red = Pruned (infrequent). Notice how pruning in L1/L2 stops larger supersets!`;
        } else {
          // FP-Tree: root -> A:4 -> B:3 -> C:2 -> D:1; A:4 -> C:1 -> D:1; root -> B:1 -> C:1
          const nodes = [
            {x:260,y:25,t:"null",c:"#475569"},
            {x:170,y:75,t:"A:4",c:"#2563eb",p:0}, {x:370,y:75,t:"B:1",c:"#2563eb",p:0},
            {x:110,y:125,t:"B:3",c:"#15803d",p:1}, {x:230,y:125,t:"C:1",c:"#15803d",p:1}, {x:370,y:125,t:"C:1",c:"#15803d",p:2},
            {x:110,y:175,t:"C:2",c:"#d97706",p:3}, {x:230,y:175,t:"D:1",c:"#d97706",p:4}
          ];
          nodes.forEach(n => {
            if(n.p !== undefined){
              const p = nodes[n.p];
              g.strokeStyle = "#94a3b8"; g.lineWidth = 1.5;
              g.beginPath(); g.moveTo(p.x, p.y+12); g.lineTo(n.x, n.y-12); g.stroke();
            }
          });
          nodes.forEach(n => {
            g.fillStyle = n.c; g.beginPath(); g.arc(n.x, n.y, 16, 0, 7); g.fill();
            g.fillStyle = "#fff"; g.fillText(n.t, n.x, n.y+4);
          });
          out.innerHTML = `<b>FP-Growth FP-Tree:<\/b> All 5 transactions compressed into shared prefix paths (e.g., <code>null→A:4→B:3→C:2<\/code>). Only <b>2 DB scans<\/b>, zero candidate generation!`;
        }
      }
      labBtns(body, [
        {label:"Apriori (Level Pruning)", fn:()=>{mode="apriori"; draw();}},
        {label:"FP-Growth (FP-Tree)", fn:()=>{mode="fp"; draw();}}
      ], it => it.fn());
      labSlider(body, "Min Support", 1, 4, 1, 2, v => `${v}/5`, v => { minSup = v; draw(); });
      draw();
    });
});

// 3.27 - 3.30 Regression, Anomaly, Sequential (u3-11)
regLab("u3-11", mount => {
  labCard(mount, "3.27–3.30 Linear Regression & Residuals", "Interactive Canvas (Click to add points!)",
    "<b>Linear Regression:<\/b> Pulling a tight string through points to minimize the vertical error (residuals).",
    body => {
      const c = labCanvas(body, 520, 210);
      const ctx = c.getContext("2d");
      let pts = [[60,170],[120,145],[180,130],[250,100],[320,85],[400,55],[460,40]];
      const out = labBox(body);
      function draw(){
        ctx.clearRect(0,0,c.width,c.height);
        const n=pts.length, mx=pts.reduce((a,p)=>a+p[0],0)/n, my=pts.reduce((a,p)=>a+p[1],0)/n;
        let num=0, den=0; pts.forEach(p=>{num+=(p[0]-mx)*(p[1]-my); den+=(p[0]-mx)**2;});
        const m = den? num/den : 0, b = my - m*mx;
        let ssRes=0, ssTot=0;
        pts.forEach(p=>{ const yh=m*p[0]+b; ssRes+=(p[1]-yh)**2; ssTot+=(p[1]-my)**2; });
        const r2 = ssTot? Math.max(0, 1 - ssRes/ssTot).toFixed(3) : "1.000";
        ctx.strokeStyle="#3b82f6"; ctx.lineWidth=2.5;
        ctx.beginPath(); ctx.moveTo(0, b); ctx.lineTo(c.width, m*c.width+b); ctx.stroke();
        pts.forEach(p=>{
          const yh=m*p[0]+b;
          ctx.strokeStyle="#ef4444"; ctx.lineWidth=1; ctx.setLineDash([3,3]);
          ctx.beginPath(); ctx.moveTo(p[0],p[1]); ctx.lineTo(p[0],yh); ctx.stroke(); ctx.setLineDash([]);
          ctx.fillStyle="#22c55e"; ctx.beginPath(); ctx.arc(p[0],p[1],5,0,Math.PI*2); ctx.fill();
        });
        out.innerHTML = `<b>R² = <code>${r2}<\/code><\/b> · Green = data points · Blue = best-fit line · Red dashed = residuals. Click canvas to add points!`;
      }
      c.addEventListener("click", e=>{
        const r=c.getBoundingClientRect();
        pts.push([(e.clientX-r.left)*(c.width/r.width), (e.clientY-r.top)*(c.height/r.height)]);
        draw();
      });
      draw();
    });
});

// 3.36 Predictive vs Descriptive (u3-12)
regLab("u3-12", mount => {
  labCard(mount, "3.36 Predictive vs Descriptive Mining", "Task Sorter",
    "Weather forecast (Predictive) vs today's weather report (Descriptive).",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"Predictive", html:"Classification, Regression, Time-Series Forecasting → predicts unknown future/target."},
        {label:"Descriptive", html:"Clustering, Association Rules, Summarization → discovers hidden structure in existing data."}
      ], it => { out.innerHTML = it.html; });
    });
});

// 3.31 - 3.34 Evaluation (u3-13)
regLab("u3-13", mount => {
  labCard(mount, "3.31–3.34 Confusion Matrix, Precision/Recall/F1, ROC-AUC & Overfitting", "Threshold & Complexity Lab",
    "<b>Smoke alarm:<\/b> TP=Fire caught, FP=False alarm (burnt toast), FN=Missed fire, TN=Quiet normal day. <b>Overfitting:<\/b> Memorizing past papers instead of learning the subject.",
    body => {
      const out = labBox(body);
      labSlider(body, "Classifier Threshold", 10, 90, 10, 50, v => `${(v/100).toFixed(1)}`, v => {
        const tp = Math.round(90 - v*0.5), fn = 90 - tp;
        const fp = Math.round(50 - v*0.45), tn = 100 - fp;
        const prec = (tp/(tp+fp)).toFixed(2), rec = (tp/(tp+fn)).toFixed(2);
        const f1 = (2*prec*rec/(+prec + +rec)).toFixed(2);
        out.innerHTML = `<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px;text-align:center">
          <div style="padding:6px;background:rgba(34,197,94,.15);border-radius:6px"><b>TP:<\/b> ${tp}<\/div>
          <div style="padding:6px;background:rgba(239,68,68,.15);border-radius:6px"><b>FP:<\/b> ${fp}<\/div>
          <div style="padding:6px;background:rgba(245,158,11,.15);border-radius:6px"><b>FN:<\/b> ${fn}<\/div>
          <div style="padding:6px;background:rgba(59,130,246,.15);border-radius:6px"><b>TN:<\/b> ${tn}<\/div>
        <\/div>
        <b>Precision:<\/b> ${prec} · <b>Recall:<\/b> ${rec} · <b>F1:<\/b> ${f1}<br>
        <span style="color:var(--muted)">Lower threshold → higher Recall, more False Positives. ROC-AUC summarizes all thresholds (1.0 = perfect, 0.5 = random).<\/span>`;
      });
    });

  labCard(mount, "3.31–3.33 Overfitting vs Underfitting (Bias-Variance Tradeoff)", "Interactive Complexity Canvas",
    "Slide <b>Model Complexity<\/b> from Degree 1 (Underfit/High Bias) to Degree 3 (Sweet Spot) to Degree 9 (Overfit/High Variance)!",
    body => {
      const c = labCanvas(body, 520, 190), out = labBox(body);
      const pts = [[0.5,0.4],[1.2,1.1],[1.9,1.7],[2.5,1.6],[3.1,1.3],[3.8,0.6],[4.5,0.2],[5.2,0.5],[5.8,1.2]];
      let deg = 3;
      function draw(){
        const g = c.getContext("2d"), W = c.width, H = c.height;
        g.clearRect(0,0,W,H);
        const toX = x => 30 + (x / 6.3) * (W - 60);
        const toY = y => H - 25 - (y / 2.2) * (H - 45);
        // Curve
        g.strokeStyle = deg===1 ? "#d97706" : deg<=4 ? "#15803d" : "#dc2626";
        g.lineWidth = 2.5; g.beginPath();
        for(let x=0.3; x<=6.0; x+=0.08){
          let y = 0.9 + 0.75*Math.sin(x);
          if(deg === 1) y = 1.0 - 0.05*x;
          else if(deg >= 6) y += 0.25*Math.sin(x*5.5) + 0.15*Math.cos(x*8);
          const px = toX(x), py = toY(y);
          x===0.3 ? g.moveTo(px,py) : g.lineTo(px,py);
        }
        g.stroke();
        pts.forEach(([x,y]) => {
          g.fillStyle = "#2563eb"; g.beginPath(); g.arc(toX(x), toY(y), 5.5, 0, 7); g.fill();
        });
        const label = deg===1 ? "Underfitting (High Bias — too simple)" : deg<=4 ? "Good Fit (Balanced Bias & Variance)" : "Overfitting (High Variance — memorizing noise!)";
        const trainErr = deg===1 ? "0.38" : deg<=4 ? "0.09" : "0.01";
        const testErr  = deg===1 ? "0.41" : deg<=4 ? "0.11" : "0.48";
        out.innerHTML = `<b>Degree ${deg}:<\/b> ${label}<br>Train Error: <b>${trainErr}<\/b> · Test Error: <b>${testErr}<\/b>`;
      }
      labSlider(body, "Model Complexity (Degree)", 1, 9, 1, 3, v => `Degree ${v}`, v => { deg = v; draw(); });
      draw();
    });

  labCard(mount, "3.34–3.35 Interactive ROC Curve & AUC", "Threshold-to-ROC Canvas",
    "Drag the threshold to move the operating point along the ROC curve (TPR vs FPR). AUC = 1.0 is perfect, 0.5 is random guessing.",
    body => {
      const c = labCanvas(body, 520, 200), out = labBox(body);
      let thr = 0.5;
      function draw(){
        const g = c.getContext("2d"), W = c.width, H = c.height, S = 160, ox = 180, oy = 180;
        g.clearRect(0,0,W,H);
        // Diagonal random line
        g.strokeStyle = "#94a3b8"; g.setLineDash([4,4]);
        g.beginPath(); g.moveTo(ox, oy); g.lineTo(ox+S, oy-S); g.stroke(); g.setLineDash([]);
        // ROC curve (concave)
        g.strokeStyle = "#2563eb"; g.lineWidth = 2.5; g.beginPath();
        for(let t=0; t<=1; t+=0.02){
          const fpr = Math.pow(1-t, 2.2), tpr = Math.pow(1-t, 0.45);
          t===0 ? g.moveTo(ox+fpr*S, oy-tpr*S) : g.lineTo(ox+fpr*S, oy-tpr*S);
        }
        g.stroke();
        // Current operating point
        const fpr = Math.pow(1-thr, 2.2), tpr = Math.pow(1-thr, 0.45);
        g.fillStyle = "#dc2626"; g.beginPath(); g.arc(ox+fpr*S, oy-tpr*S, 6, 0, 7); g.fill();
        out.innerHTML = `Threshold = <b>${thr.toFixed(2)}<\/b> · TPR (Recall) = <b>${(tpr*100).toFixed(0)}%<\/b> · FPR = <b>${(fpr*100).toFixed(0)}%<\/b> · AUC ≈ <b>0.86<\/b>`;
      }
      labSlider(body, "Threshold", 0.05, 0.95, 0.05, 0.5, v => v.toFixed(2), v => { thr = v; draw(); });
      draw();
    });
});

// 3.37 Tools (u3-14)
regLab("u3-14", mount => {
  labCard(mount, "3.37 Visual Mining Workflows (WEKA, KNIME, Orange)", "Tool Comparison",
    "LEGO blocks: snap Data Reader → Imputer → Decision Tree → Scorer together without writing boilerplate code.",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"WEKA", html:"Java-based academic classic; great for quick algorithm benchmarking."},
        {label:"KNIME", html:"Enterprise node-based visual workflow platform."},
        {label:"Orange", html:"Python-backed drag-and-drop canvas with instant interactive plots."}
      ], it => { out.innerHTML = it.html; });
    });
});

// 3.38 Privacy & Ethics (u3-16)
regLab("u3-16", mount => {
  labCard(mount, "3.38 Privacy & Ethics in Data Mining", "Scenario Check",
    "A shop owner knowing too much about you — just because you CAN predict something doesn't mean you SHOULD.",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"Bias & Fairness", html:"Models trained on biased history repeat discrimination (e.g., loan/hiring bias)."},
        {label:"PII & Anonymization", html:"Strip names/IDs and apply k-anonymity / differential privacy before mining."}
      ], it => { out.innerHTML = it.html; });
    });
});

// 3.35 Comparison (u3-17)
regLab("u3-17", mount => {
  labCard(mount, "3.35 Classification vs Clustering vs Regression", "Same-Data Comparison",
    "Sorting fruit into labelled boxes (Classification), grouping mystery objects by shape (Clustering), or predicting a fruit's weight in grams (Regression).",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"Classification", html:"<b>Supervised<\/b> · Output: <b>Category<\/b> (Spam / Not Spam)."},
        {label:"Clustering", html:"<b>Unsupervised<\/b> · Output: <b>Groups<\/b> (Customer segments)."},
        {label:"Regression", html:"<b>Supervised<\/b> · Output: <b>Continuous Number<\/b> (House price)."}
      ], it => { out.innerHTML = it.html; });
    });
});

// === labs_u4.js ===
// Unit 4: Data Visualization (22 interactive visuals & analogies)

// 4.1 Anscombe's Quartet (u4-02)
regLab("u4-02", mount => {
  labCard(mount, "4.1 Why Visualize? Anscombe's Quartet", "4-Panel Scatter Canvas",
    "Four people with the exact same height and weight can look completely different — summary stats alone hide the shape!",
    body => {
      const c = labCanvas(body, 520, 150);
      const ctx = c.getContext("2d");
      const sets = [
        [[10,8.04],[8,6.95],[13,7.58],[9,8.81],[11,8.33],[14,9.96],[6,7.24],[4,4.26],[12,10.84],[7,4.82],[5,5.68]],
        [[10,9.14],[8,8.14],[13,8.74],[9,8.77],[11,9.26],[14,8.10],[6,6.13],[4,3.10],[12,9.13],[7,7.26],[5,4.74]],
        [[10,7.46],[8,6.77],[13,12.74],[9,7.11],[11,7.81],[14,8.84],[6,6.08],[4,5.39],[12,8.15],[7,6.42],[5,5.73]],
        [[8,6.58],[8,5.76],[8,7.71],[8,8.84],[8,8.47],[8,7.04],[8,5.25],[19,12.50],[8,5.56],[8,7.91],[8,6.89]]
      ];
      sets.forEach((pts, idx)=>{
        const ox = idx*130 + 10;
        ctx.strokeStyle="rgba(148,163,184,0.4)"; ctx.strokeRect(ox, 10, 110, 120);
        ctx.strokeStyle="#ef4444"; ctx.lineWidth=1.5;
        ctx.beginPath(); ctx.moveTo(ox+5, 125-(3+0.5*3)*8); ctx.lineTo(ox+105, 125-(3+0.5*19)*8); ctx.stroke();
        ctx.fillStyle="#3b82f6";
        pts.forEach(([x,y])=>{
          ctx.beginPath(); ctx.arc(ox + x*5.2, 125 - y*8, 3, 0, Math.PI*2); ctx.fill();
        });
      });
      labBox(body, "All 4 plots share <code>Mean X=9.0<\/code>, <code>Mean Y=7.5<\/code>, <code>r=0.816<\/code>, and the exact same red regression line!");
    });
});

// 4.2 - 4.6 Principles (u4-03)
regLab("u4-03", mount => {
  labCard(mount, "4.2 Chart Selection Guide", "Goal Selector",
    "Choosing the right vehicle for the road: you don't take a speedboat onto a highway.",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"Compare Categories", html:"Use <b>Bar / Column Chart<\/b> (horizontal bar if labels are long)."},
        {label:"Trend Over Time", html:"Use <b>Line Chart<\/b> (or Area for cumulative volume)."},
        {label:"Distribution", html:"Use <b>Histogram<\/b>, <b>Box Plot<\/b>, or <b>Violin Plot<\/b>."},
        {label:"Relationship (2 vars)", html:"Use <b>Scatter Plot<\/b> (add size for Bubble = 3 vars)."},
        {label:"Part-to-Whole", html:"Use <b>Stacked Bar<\/b> or <b>Treemap<\/b> (Pie only if ≤ 4 slices)."}
      ], it => { out.innerHTML = it.html; });
    });

  labCard(mount, "4.3 Misleading Visuals (Truncated Axis & 3D)", "Lie-Factor Demo",
    "A zoomed-in photo that crops out the context to make a 2% bump look like a 300% explosion.",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"😈 Truncated Y-Axis (starts at 98)", html:"<div style='display:flex;align-items:flex-end;gap:16px;height:70px;padding:8px;background:var(--bg2);border-radius:6px'><div style='width:40px;height:15px;background:#94a3b8;text-align:center;font-size:10px'>98.5<\/div><div style='width:40px;height:65px;background:#ef4444;color:#fff;text-align:center;font-size:10px'>99.8<\/div><\/div><span style='color:#ef4444'>Looks like 4× growth, but it's actually +1.3%!<\/span>"},
        {label:"😇 Honest Y-Axis (starts at 0)", html:"<div style='display:flex;align-items:flex-end;gap:16px;height:70px;padding:8px;background:var(--bg2);border-radius:6px'><div style='width:40px;height:58px;background:#94a3b8;text-align:center;font-size:10px'>98.5<\/div><div style='width:40px;height:60px;background:#22c55e;color:#fff;text-align:center;font-size:10px'>99.8<\/div><\/div><span style='color:#22c55e'>Honest +1.3% difference.<\/span>"}
      ], it => { out.innerHTML = it.html; });
    });

  labCard(mount, "4.4 Data-Ink Ratio & Chartjunk & 4.5 Visual Hierarchy", "Declutter Slider",
    "Decluttering a desk: remove 3D shadows, heavy gridlines, and decorative clip-art so the actual data pops.",
    body => {
      const out = labBox(body);
      labSlider(body, "Chartjunk Level", 0, 2, 1, 1, v => ["Minimal (High Data-Ink)","Balanced","Cluttered (3D+Grid)"][v], v => {
        out.innerHTML = v===0 ? "✅ <b>Tufte Ideal:<\/b> Clean bars, direct labels, no gridlines — eye goes straight to the insight."
          : v===1 ? "👍 <b>Balanced:<\/b> Light gridlines + clear title hierarchy."
          : "❌ <b>Chartjunk:<\/b> Heavy borders, 3D bevels, rainbow gradients distract from the numbers.";
      });
    });

  labCard(mount, "4.6 Colour Palettes & Colour-Blindness", "Palette Picker",
    "Traffic lights fail ~8% of men (red-green colour-blindness). Pair colour with icons or use Blue/Orange!",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"Sequential (Low → High)", html:"Light blue → Dark blue. Best for ordered numbers (Sales, Population)."},
        {label:"Diverging (Negative ↔ Positive)", html:"Orange → White → Blue. Best for Profit/Loss around zero."},
        {label:"Categorical (Distinct Groups)", html:"Distinct hues (max 6–8). Avoid Red+Green together; prefer Blue+Orange."}
      ], it => { out.innerHTML = it.html; });
    });
});

// 4.7 - 4.16 Chart Types (u4-04)
regLab("u4-04", mount => {
  labCard(mount, "4.7–4.16 Chart Types Explorer (Bar, Line, Histogram, Box, Violin, Scatter, Bubble, Heatmap, Pie, Treemap)", "Interactive Guide",
    "<b>Box Plot:<\/b> Lining people up by height and cutting into 4 equal groups. <b>Bubble Chart:<\/b> Pizza sizes — double the value means double the <i>area<\/i>, not double the radius!",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"Bar vs Bullet", html:"<b>Bar:<\/b> Compare categories. <b>Bullet:<\/b> Bar + target marker + qualitative ranges (replaces gauges)."},
        {label:"Line vs Area vs Sparkline", html:"<b>Line:<\/b> Trend. <b>Area:<\/b> Volume. <b>Sparkline:<\/b> Tiny word-sized inline trend."},
        {label:"Histogram (Bin Width)", html:"Groups continuous numbers into bins. Too few bins hides shape; too many = noisy spikes."},
        {label:"Box vs Violin (KDE)", html:"<b>Box:<\/b> Shows Min, Q1, Median, Q3, Max + Outliers. <b>Violin:<\/b> Adds smooth density curve (shows bimodal peaks!)."},
        {label:"Scatter & Correlation ≠ Causation", html:"Shows 2D relationship (r). Ice cream sales & drownings correlate because of <b>Summer<\/b>, not causation!"},
        {label:"Bubble & Heatmap", html:"<b>Bubble:<\/b> Size by <b>area<\/b> (√val), not radius. <b>Heatmap:<\/b> Matrix of colour-encoded values."},
        {label:"Pie vs Stacked Bar vs Treemap", html:"<b>Pie<\/b> fails past 4–5 slices; switch to <b>Bar<\/b>. <b>Treemap/Sunburst<\/b> show nested hierarchies."}
      ], it => { out.innerHTML = it.html; });
    });
});

// 4.17 & 4.18 Geo (u4-05)
regLab("u4-05", mount => {
  labCard(mount, "4.17 Choropleth: Totals vs Rates & 4.18 Symbol / Heatmaps", "Map Distortion Demo",
    "A huge province with few people looks giant on a total-count map — normalize per-capita!",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"❌ Raw Totals Choropleth", html:"Karnali (huge area) vs Kathmandu (tiny area) — raw counts visually exaggerate large, sparsely populated regions."},
        {label:"✅ Per-Capita Rate / Symbol Map", html:"Divide by population (cases per 100k) for Choropleth, OR use <b>Symbol Map<\/b> (proportional circles) for raw totals."}
      ], it => { out.innerHTML = it.html; });
    });
});

// 4.19 & 4.20 Dashboards (u4-07)
regLab("u4-07", mount => {
  labCard(mount, "4.19 Dashboard Types & 4.20 Interactivity (Filter, Slicer, Drill-Down, Cross-Highlight)", "Mini Interactive Dashboard",
    "A remote control for data: clicking one bar filters or highlights every other chart on the page.",
    body => {
      const out = labBox(body);
      const data = {All:{sales:"Rs. 120M",top:"Electronics"}, Kathmandu:{sales:"Rs. 68M",top:"Laptops"}, Pokhara:{sales:"Rs. 32M",top:"Phones"}, Biratnagar:{sales:"Rs. 20M",top:"Appliances"}};
      labBtns(body, Object.keys(data).map(k=>({label:`Filter: ${k}`, k})), it => {
        const d = data[it.k];
        out.innerHTML = `<b>Region:<\/b> ${it.k} · <b>Sales:<\/b> ${d.sales} · <b>Top Category:<\/b> ${d.top}<br>
        <span style="color:var(--muted)"><b>Strategic<\/b> (execs, monthly) · <b>Operational<\/b> (frontline, live) · <b>Analytical<\/b> (analysts, drill-down) · <b>Tactical<\/b> (managers, weekly).<\/span>`;
      });
    });
});

// 4.21 KPIs (u4-09)
regLab("u4-09", mount => {
  labCard(mount, "4.21 KPI: SMART, Leading vs Lagging & Thresholds", "KPI Tester",
    "<b>Lagging<\/b> = Odometer (tells you distance already driven). <b>Leading<\/b> = Speedometer/Fuel gauge (predicts if you'll arrive on time).",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"SMART Criteria", html:"<b>S<\/b>pecific, <b>M<\/b>easurable, <b>A<\/b>chievable, <b>R<\/b>elevant, <b>T<\/b>ime-bound (e.g., <i>'Cut churn from 8% to 5% by Q4'<\/i>)."},
        {label:"Leading vs Lagging", html:"<b>Leading:<\/b> Cart abandonment rate, trial signups. <b>Lagging:<\/b> Quarterly net revenue."}
      ], it => { out.innerHTML = it.html; });
    });
});

// 4.22 Static vs Interactive (u4-13)
regLab("u4-13", mount => {
  labCard(mount, "4.22 Static vs Interactive & Dashboard vs Report", "Comparison",
    "A printed paper map (Static Report) vs Google Maps (Interactive Dashboard).",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"Dashboard vs Report", html:"<b>Dashboard:<\/b> Visual, live, at-a-glance KPIs for monitoring. <b>Report:<\/b> Detailed, formatted, paginated tables for formal distribution."},
        {label:"Static vs Interactive", html:"<b>Static:<\/b> PDF/print, fixed view. <b>Interactive:<\/b> Slicers, tooltips, drill-down."}
      ], it => { out.innerHTML = it.html; });
    });
});

// === labs_u5.js ===
// Unit 5: BI Tools and Technologies (36 interactive visuals & analogies)

// 5.1 - 5.4 Part 0 (u5-03)
regLab("u5-03", mount => {
  labCard(mount, "5.1–5.4 End-to-End BI Tool Pipeline, Make/View/Describe & Overlap Matrix", "10-Stage Tour",
    "A factory floor tour: raw materials (OLTP) → conveyor (Kafka/Airflow) → warehouse (Snowflake) → workshop (Tableau/Power BI) → tour guide (Smart Narrative).",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"1. Capture & Move", html:"<b>OLTP<\/b> (Postgres) → <b>CDC/ETL<\/b> (Fivetran, Airbyte, Airflow) → <b>DW<\/b> (Snowflake, BigQuery)."},
        {label:"2. Transform & Model", html:"<b>dbt / Power Query<\/b> cleans & builds Star Schema."},
        {label:"3. Make vs View vs Describe", html:"<b>Make:<\/b> Tableau/Power BI Desktop · <b>View:<\/b> BI Service/Web · <b>Describe:<\/b> AI Smart Narrative / Copilot."}
      ], it => { out.innerHTML = it.html; });
    });
});

// 5.5, 5.7, 5.8 Tableau Core (u5-08)
regLab("u5-08", mount => {
  labCard(mount, "5.5 Tableau Shelves, Marks & Show Me · 5.7 Live vs Extract · 5.8 Combine Data", "Tableau Studio",
    "<b>Live vs Extract:<\/b> Live TV vs a downloaded movie. <b>Relationships vs Joins:<\/b> Keeping two tables separate until needed vs gluing them into one wide sheet.",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"Shelves & Marks", html:"Drop fields on <b>Rows/Columns<\/b> for axes/headers; drop on <b>Marks<\/b> (Color, Size, Label, Detail) to encode data."},
        {label:"Live vs Extract (.hyper)", html:"<b>Live:<\/b> Real-time freshness, depends on DB speed. <b>Extract:<\/b> Columnar snapshot in RAM — blazing fast!"},
        {label:"Relationships vs Joins vs Blend", html:"<b>Relationship (Noodle):<\/b> Flexible, preserves native grain. <b>Join:<\/b> Row-level merge. <b>Union:<\/b> Stack rows. <b>Blend:<\/b> Two different data sources."}
      ], it => { out.innerHTML = it.html; });
    });
});

// 5.6, 5.9, 5.10, 5.11 Tableau Data Concepts (u5-09)
regLab("u5-09", mount => {
  labCard(mount, "5.6 Blue (Discrete) vs Green (Continuous) · 5.9 Filter Order · 5.10 LOD · 5.11 Actions", "Tableau Deep-Dive",
    "<b>Blue (Discrete):<\/b> Labels on shelves (Jan, Feb, Mar). <b>Green (Continuous):<\/b> A continuous ruler/axis. <b>LOD:<\/b> Grading each class vs the whole school.",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"Blue vs Green Pills", html:"<b>Blue (Discrete):<\/b> Creates distinct headers/panes. <b>Green (Continuous):<\/b> Creates an unbroken quantitative axis."},
        {label:"Filter Order of Operations", html:"Extract → Data Source → <b>Context Filter<\/b> → Top-N / FIXED LOD → Dimension Filter → Measure Filter → Table Calc."},
        {label:"LOD: FIXED / INCLUDE / EXCLUDE", html:"<code>{FIXED [Region] : SUM([Sales])}<\/code> computes regional total <b>ignoring<\/b> finer view filters."},
        {label:"Dashboard Actions", html:"<b>Filter<\/b> (click bar → filter sheet), <b>Highlight<\/b> (dim others), <b>URL<\/b> (open external page)."}
      ], it => { out.innerHTML = it.html; });
    });
});

// 5.12 & 5.23 Power BI Architecture & Storage (u5-11)
regLab("u5-11", mount => {
  labCard(mount, "5.12 Power BI Architecture & 5.23 Import vs DirectQuery vs Live", "Mode Switcher",
    "<b>Import:<\/b> Carrying a local copy of the book (fastest). <b>DirectQuery:<\/b> Calling the library every time you need a sentence (fresh, slower).",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"5-Stage Flow", html:"<b>Power Query<\/b> (M) → <b>Data Model<\/b> (VertiPaq) → <b>DAX<\/b> → <b>Visuals<\/b> → <b>Power BI Service<\/b> (Gateway/Refresh)."},
        {label:"Import Mode", html:"Compressed in-memory (VertiPaq). Fastest DAX, scheduled refresh."},
        {label:"DirectQuery / Live", html:"Zero data copied; queries sent live to SQL/AS. Always fresh, but slower."}
      ], it => { out.innerHTML = it.html; });
    });
});

// 5.13 - 5.22 Power Query & DAX Contexts (u5-12)
regLab("u5-12", mount => {
  labCard(mount, "5.13–5.17 Power Query: Applied Steps, Merge vs Append & Relationships", "Model Builder",
    "<b>Applied Steps:<\/b> A cooking recipe re-cooked automatically on every Refresh. <b>Merge vs Append:<\/b> Adding columns side-by-side vs stacking sheets.",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"Applied Steps (M)", html:"Every click (Filter, Split, Trim) records an M step that replays on Refresh."},
        {label:"Merge vs Append", html:"<b>Merge<\/b> = SQL JOIN (horizontal). <b>Append<\/b> = SQL UNION ALL (vertical)."},
        {label:"Cardinality & Cross-Filter", html:"<b>1:*<\/b> (One-to-Many) is standard Star Schema. Prefer <b>Single<\/b> filter direction (Dim → Fact) to avoid ambiguity."}
      ], it => { out.innerHTML = it.html; });
    });

  labCard(mount, "5.18–5.22 DAX: Calc Column vs Measure, Row/Filter Context & CALCULATE", "DAX Context Lab",
    "<b>Calculated Column:<\/b> A printed price tag (fixed at refresh). <b>Measure:<\/b> A live calculator that recomputes whenever you click a slicer!",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"Calc Column vs Measure", html:"<b>Column:<\/b> Evaluated row-by-row at refresh, stored in RAM. <b>Measure:<\/b> Evaluated on-the-fly inside current Filter Context."},
        {label:"Row vs Filter Context", html:"<b>Row Context:<\/b> 'Current row' (e.g. <code>Qty * Price<\/code>). <b>Filter Context:<\/b> Active slicers/matrix cells."},
        {label:"Context Transition & CALCULATE", html:"<code>CALCULATE([Sales], ALL(Region))<\/code> modifies Filter Context — and inside a row loop, turns Row Context into Filter Context!"},
        {label:"Time Intelligence", html:"<code>SAMEPERIODLASTYEAR(DimDate[Date])<\/code> & <code>TOTALYTD<\/code> require a continuous <b>Date Table<\/b>."}
      ], it => { out.innerHTML = it.html; });
    });
});

// 5.24 - 5.27 Power BI Visuals & Security (u5-13)
regLab("u5-13", mount => {
  labCard(mount, "5.24–5.27 Filters Pane, Drill-Down/Through, Pinning & Row-Level Security (RLS)", "Security & UX",
    "<b>RLS:<\/b> Hotel key cards — Manager A's card only opens Kathmandu floors; Manager B's only opens Pokhara.",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"Filter Scopes", html:"<b>Visual-level<\/b> (1 chart) → <b>Page-level<\/b> (1 tab) → <b>Report-level<\/b> (all tabs)."},
        {label:"Drill-Down vs Drill-Through", html:"<b>Drill-Down:<\/b> Zooms within the same chart. <b>Drill-Through:<\/b> Jumps to a dedicated detail page filtered for that item."},
        {label:"RLS (USERPRINCIPALNAME)", html:"<code>[Email] = USERPRINCIPALNAME()<\/code> dynamically restricts rows per logged-in user."}
      ], it => { out.innerHTML = it.html; });
    });
});

// 5.28 & 5.29 OLAP Cube (u5-14)
regLab("u5-14", mount => {
  labCard(mount, "5.28–5.29 OLAP Cube & Operations (Slice, Dice, Roll-Up, Drill-Down, Pivot)", "Interactive 3D Cube",
    "A Rubik's cube of sales: Time × Product × Region. <b>Slice<\/b> = cut one thin layer; <b>Dice<\/b> = cut a smaller sub-cube; <b>Pivot<\/b> = rotate axes.",
    body => {
      const c = labCanvas(body, 520, 200);
      const ctx = c.getContext("2d");
      const out = labBox(body);
      function drawCube(highlight){
        ctx.clearRect(0,0,c.width,c.height);
        const cx=220, cy=115, sz=44;
        for(let z=0;z<2;z++) for(let y=0;y<2;y++) for(let x=0;x<2;x++){
          const px = cx + x*sz - z*22, py = cy - y*sz + z*16;
          const active = highlight==="all" || (highlight==="slice" && z===0) || (highlight==="dice" && x===1 && y===1);
          ctx.fillStyle = active ? (z===0?"rgba(59,130,246,0.75)":"rgba(34,197,94,0.75)") : "rgba(148,163,184,0.2)";
          ctx.strokeStyle = "#fff"; ctx.lineWidth=1.5;
          ctx.fillRect(px, py-sz, sz-4, sz-4); ctx.strokeRect(px, py-sz, sz-4, sz-4);
        }
        ctx.fillStyle="var(--ink)"; ctx.font="12px sans-serif";
        ctx.fillText("Product →", cx+10, cy+45);
        ctx.fillText("Time ↑", cx-65, cy-40);
        ctx.fillText("Region ↙", cx-75, cy+35);
      }
      labBtns(body, [
        {label:"Full Cube", op:"all", html:"<b>3D OLAP Cube:<\/b> Dimensions = Time, Product, Region. Each cell holds a Measure (e.g. Sales)."},
        {label:"Slice (Year=2026)", op:"slice", html:"<b>Slice:<\/b> Fix 1 dimension (front blue layer) → 2D sheet."},
        {label:"Dice (Sub-cube)", op:"dice", html:"<b>Dice:<\/b> Filter 2+ dimensions → smaller sub-cube."},
        {label:"Roll-Up / Drill-Down", op:"all", html:"<b>Roll-Up:<\/b> Day→Month→Year. <b>Drill-Down:<\/b> Year→Quarter→Month."},
        {label:"Pivot (Rotate)", op:"all", html:"<b>Pivot:<\/b> Swap Rows and Columns to view the cube from a new angle."}
      ], it => { drawCube(it.op); out.innerHTML = it.html; });
    });
});

// 5.30 MOLAP vs ROLAP vs HOLAP vs DOLAP (u5-15)
regLab("u5-15", mount => {
  labCard(mount, "5.30 MOLAP vs ROLAP vs HOLAP vs DOLAP", "Storage Engine",
    "<b>MOLAP:<\/b> Pre-cooked buffet (instant). <b>ROLAP:<\/b> Cook-to-order (fresh, handles huge volume). <b>HOLAP:<\/b> Mix. <b>DOLAP:<\/b> Packed lunchbox.",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"MOLAP", html:"Pre-aggregated multidimensional cube. Fastest queries, limited by cube size."},
        {label:"ROLAP", html:"Queries relational DW directly via SQL. Handles massive data, slower."},
        {label:"HOLAP", html:"Aggregates in MOLAP + detail rows in ROLAP."},
        {label:"DOLAP", html:"Small local cube downloaded to desktop for offline analysis."}
      ], it => { out.innerHTML = it.html; });
    });
});

// 5.31 & 5.32 Reporting (u5-16)
regLab("u5-16", mount => {
  labCard(mount, "5.31 Report Types & 5.32 Automated Distribution", "Report Sorter",
    "Daily diary (Operational) vs annual report (Strategic) vs morning newspaper delivery (Scheduled Distribution).",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"5 Report Types", html:"<b>Operational<\/b> (daily) · <b>Analytical<\/b> (deep-dive) · <b>Strategic<\/b> (exec) · <b>Financial<\/b> (P&L) · <b>Ad-hoc<\/b> (one-off)."},
        {label:"Automated Scheduling", html:"Refresh DW → Run Report → Burst/Email PDF or Slack alert at 7:00 AM."}
      ], it => { out.innerHTML = it.html; });
    });
});

// 5.33 & 5.34 Tool Comparisons (u5-17)
regLab("u5-17", mount => {
  labCard(mount, "5.33 Tableau vs Power BI & 5.34 Desktop vs Cloud / Paid vs OSS", "Chooser",
    "Buying a vehicle: Power BI = best value in Microsoft ecosystem; Tableau = visual design powerhouse; Metabase/Superset = open-source.",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"Tableau vs Power BI", html:"<b>Power BI:<\/b> Lower cost, strong DAX & Excel/M365 integration. <b>Tableau:<\/b> Superior visual polish, flexible canvas, VizQL."},
        {label:"Open-Source (Superset/Metabase)", html:"Zero license fee, full control, but requires self-hosting & engineering."}
      ], it => { out.innerHTML = it.html; });
    });
});

// 5.35 & 5.36 Practical (u5-18)
regLab("u5-18", mount => {
  labCard(mount, "5.35 Practical Dashboard Sandbox & 5.36 Insight Formula (Observation → Reason → Action)", "Insight Builder",
    "A doctor's report: don't just state the number ('Fever 102°F') — give the reason and the prescription!",
    body => {
      const out = labBox(body);
      out.innerHTML = `<b>Observation:<\/b> Pokhara Q3 Electronics sales fell 18%.<br>
      <b>Reason:<\/b> Top-5 SKUs were out of stock for 9 days due to supplier delay.<br>
      <b>Action:<\/b> Raise reorder point by 20% before Dashain.`;
    });
});

// === labs_u6.js ===
// Unit 6: BI Implementation (18 interactive visuals & analogies)

// 6.1 - 6.6 Implementation Lifecycle (u6-03)
regLab("u6-03", mount => {
  labCard(mount, "6.1–6.2 Lifecycle & 4 Feasibility Lenses · 6.3 Weighted Tool Matrix · 6.4 Deployment · 6.5–6.6 UAT & Reconciliation", "Implementation Studio",
    "<b>Deployment:<\/b> Switching roads — close the old road overnight (Big Bang), open one lane at a time (Phased), keep both roads open (Parallel), or test on one village first (Pilot).",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"4 Feasibility Lenses", html:"<b>Technical<\/b> (infra/skills?) · <b>Economic<\/b> (ROI > cost?) · <b>Operational<\/b> (will staff use it?) · <b>Schedule<\/b> (ready in time?)."},
        {label:"Weighted Tool Matrix", html:"Score tools (1–5) × Weight % (Cost 30%, Ease 40%, Scale 30%) → pick highest total, then validate with a <b>PoC<\/b>."},
        {label:"4 Deployment Strategies", html:"<b>Big Bang:<\/b> Fast, high risk · <b>Phased:<\/b> Dept by dept · <b>Parallel:<\/b> Old + New side-by-side (safest, 2× work) · <b>Pilot:<\/b> 1 branch first."},
        {label:"UAT & Reconciliation", html:"<b>Reconciliation:<\/b> Verify <code>SUM(DW_Sales) == SUM(Source_POS)<\/code> to the last rupee before <b>UAT<\/b> sign-off."}
      ], it => { out.innerHTML = it.html; });
    });
});

// 6.7, 6.8, 6.18 Challenges, Silos, Scope Creep (u6-06)
regLab("u6-06", mount => {
  labCard(mount, "6.7 Challenges, 6.8 Data Silos & 6.18 Scope Creep", "Risk Simulator",
    "<b>Data Silos:<\/b> Each family keeping its own address book. <b>Scope Creep:<\/b> A balloon filling with water until it bursts the deadline.",
    body => {
      const out = labBox(body);
      labSlider(body, "Unplanned Feature Requests", 0, 10, 1, 2, v => `+${v} features`, v => {
        const delay = v * 2;
        out.innerHTML = `<b>Data Silos:<\/b> Sales, HR, and Finance hold conflicting customer lists → solved by MDM + central DW.<br>
        <b>Scope Creep (+${v} features):<\/b> Estimated deadline slip = <b style="color:${v>3?"#ef4444":"#22c55e"}">+${delay} weeks<\/b>. Lock Phase 1 scope and push extras to Phase 2!`;
      });
    });
});

// 6.9 - 6.12 Governance, Quality, Lineage, Access (u6-08)
regLab("u6-08", mount => {
  labCard(mount, "6.9 Governance Roles (RACI), 6.10 Data Quality, 6.11 Lineage & 6.12 RBAC/RLS", "Governance & Lineage",
    "<b>Governance:<\/b> Library Owner (accountable), Librarian/Steward (defines rules), Security Guard/Custodian (manages servers). <b>Lineage:<\/b> Supply-chain trace.",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"Owner / Steward / Custodian", html:"<b>Owner:<\/b> Exec accountable · <b>Steward:<\/b> Business definitions & quality · <b>Custodian:<\/b> IT backups, pipelines, security."},
        {label:"6 Quality Dimensions", html:"<b>Accuracy, Completeness, Consistency, Timeliness, Validity, Uniqueness<\/b>."},
        {label:"Data Lineage (Impact)", html:"Rename <code>pos.cust_id<\/code> → Lineage traces <b>ETL_Clean → dim_customer → Sales_Dashboard<\/b> so you know what breaks!"},
        {label:"RBAC & Least Privilege", html:"Grant minimum access needed for the role + <b>RLS<\/b> for row-level filtering."}
      ], it => { out.innerHTML = it.html; });
    });
});

// 6.13 - 6.15 ROI, Adoption, Scorecard (u6-09)
regLab("u6-09", mount => {
  labCard(mount, "6.13 ROI, Payback & BCR Calculator · 6.14 Adoption Rate · 6.15 Scorecard", "ROI & Adoption Lab",
    "<b>Adoption:<\/b> A gym membership you never use gives zero fitness, no matter how fancy the gym is.",
    body => {
      const out = labBox(body);
      labSlider(body, "Annual BI Benefit (Rs. Lakhs)", 10, 100, 5, 45, v => `Rs. ${v}L/yr`, v => {
        const cost = 30;
        const roi = (((v - cost) / cost) * 100).toFixed(0);
        const payback = (cost / v * 12).toFixed(1);
        const bcr = (v / cost).toFixed(2);
        out.innerHTML = `Assuming Implementation Cost = <b>Rs. ${cost}L<\/b>:<br>
        <b>ROI:<\/b> <code>${roi}%<\/code> · <b>Payback:<\/b> <code>${payback} months<\/code> · <b>BCR:<\/b> <code>${bcr}<\/code> (${bcr>=1?"<span style='color:#22c55e'>Worth it!<\/span>":"<span style='color:#ef4444'>Net loss<\/span>"}).`;
      });
    });
});

// 6.16 Case Studies (u6-10)
regLab("u6-10", mount => {
  labCard(mount, "6.16 Industry Case Studies (Problem → BI → Outcome)", "Case File Selector",
    "Five real-world case files showing how BI turns raw operations into measurable savings.",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"Retail", html:"<b>Problem:<\/b> Stockouts. <b>BI:<\/b> POS + Inventory Star Schema. <b>Outcome:<\/b> -25% stockouts."},
        {label:"Banking", html:"<b>Problem:<\/b> Card fraud. <b>BI:<\/b> Real-time streaming alerts. <b>Outcome:<\/b> Fraud caught in &lt;1s."},
        {label:"Healthcare", html:"<b>Problem:<\/b> ER wait times. <b>BI:<\/b> Operational bed-occupancy dashboard. <b>Outcome:<\/b> -18% wait time."},
        {label:"E-Commerce", html:"<b>Problem:<\/b> Cart abandonment. <b>BI:<\/b> Funnel + churn model. <b>Outcome:<\/b> +12% conversion."},
        {label:"Manufacturing", html:"<b>Problem:<\/b> Machine downtime. <b>BI:<\/b> IoT sensor predictive maintenance. <b>Outcome:<\/b> -30% unplanned stops."}
      ], it => { out.innerHTML = it.html; });
    });
});

// 6.17 Critical Success Factors (u6-14)
regLab("u6-14", mount => {
  labCard(mount, "6.17 Critical Success Factors (8 Pillars)", "CSF Checklist",
    "Eight pillars holding up a building — if Executive Sponsorship or Data Quality cracks, the roof sags.",
    body => {
      const out = labBox(body);
      out.innerHTML = `1. Executive Sponsorship · 2. Clear Business Goals · 3. High Data Quality · 4. User Training & Adoption · 5. Scalable Architecture · 6. Agile Phased Delivery · 7. Strong Data Governance · 8. Continuous Feedback & Iteration.`;
    });
});


