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
      <div style="font-weight:700;font-size:15px;color:var(--ink)">${title}</div>
      <span class="chip" style="font-size:11px;padding:2px 8px;border-radius:999px;background:var(--acc);color:#fff">${badge}</span>
    </div>
    ${analogy ? `<div style="font-size:13px;padding:8px 12px;border-radius:8px;background:var(--bg2);border-left:3px solid var(--acc);margin-bottom:12px;color:var(--ink)"><b>💡 Analogy:</b> ${analogy}</div>` : ""}
    <div class="lab-body"></div>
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
