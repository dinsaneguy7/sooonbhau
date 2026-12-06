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
      labBox(body, "All 4 plots share <code>Mean X=9.0</code>, <code>Mean Y=7.5</code>, <code>r=0.816</code>, and the exact same red regression line!");
    });
});

// 4.2 - 4.6 Principles (u4-03)
regLab("u4-03", mount => {
  labCard(mount, "4.2 Chart Selection Guide", "Goal Selector",
    "Choosing the right vehicle for the road: you don't take a speedboat onto a highway.",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"Compare Categories", html:"Use <b>Bar / Column Chart</b> (horizontal bar if labels are long)."},
        {label:"Trend Over Time", html:"Use <b>Line Chart</b> (or Area for cumulative volume)."},
        {label:"Distribution", html:"Use <b>Histogram</b>, <b>Box Plot</b>, or <b>Violin Plot</b>."},
        {label:"Relationship (2 vars)", html:"Use <b>Scatter Plot</b> (add size for Bubble = 3 vars)."},
        {label:"Part-to-Whole", html:"Use <b>Stacked Bar</b> or <b>Treemap</b> (Pie only if ≤ 4 slices)."}
      ], it => { out.innerHTML = it.html; });
    });

  labCard(mount, "4.3 Misleading Visuals (Truncated Axis & 3D)", "Lie-Factor Demo",
    "A zoomed-in photo that crops out the context to make a 2% bump look like a 300% explosion.",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"😈 Truncated Y-Axis (starts at 98)", html:"<div style='display:flex;align-items:flex-end;gap:16px;height:70px;padding:8px;background:var(--bg2);border-radius:6px'><div style='width:40px;height:15px;background:#94a3b8;text-align:center;font-size:10px'>98.5</div><div style='width:40px;height:65px;background:#ef4444;color:#fff;text-align:center;font-size:10px'>99.8</div></div><span style='color:#ef4444'>Looks like 4× growth, but it's actually +1.3%!</span>"},
        {label:"😇 Honest Y-Axis (starts at 0)", html:"<div style='display:flex;align-items:flex-end;gap:16px;height:70px;padding:8px;background:var(--bg2);border-radius:6px'><div style='width:40px;height:58px;background:#94a3b8;text-align:center;font-size:10px'>98.5</div><div style='width:40px;height:60px;background:#22c55e;color:#fff;text-align:center;font-size:10px'>99.8</div></div><span style='color:#22c55e'>Honest +1.3% difference.</span>"}
      ], it => { out.innerHTML = it.html; });
    });

  labCard(mount, "4.4 Data-Ink Ratio & Chartjunk & 4.5 Visual Hierarchy", "Declutter Slider",
    "Decluttering a desk: remove 3D shadows, heavy gridlines, and decorative clip-art so the actual data pops.",
    body => {
      const out = labBox(body);
      labSlider(body, "Chartjunk Level", 0, 2, 1, 1, v => ["Minimal (High Data-Ink)","Balanced","Cluttered (3D+Grid)"][v], v => {
        out.innerHTML = v===0 ? "✅ <b>Tufte Ideal:</b> Clean bars, direct labels, no gridlines — eye goes straight to the insight."
          : v===1 ? "👍 <b>Balanced:</b> Light gridlines + clear title hierarchy."
          : "❌ <b>Chartjunk:</b> Heavy borders, 3D bevels, rainbow gradients distract from the numbers.";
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
    "<b>Box Plot:</b> Lining people up by height and cutting into 4 equal groups. <b>Bubble Chart:</b> Pizza sizes — double the value means double the <i>area</i>, not double the radius!",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"Bar vs Bullet", html:"<b>Bar:</b> Compare categories. <b>Bullet:</b> Bar + target marker + qualitative ranges (replaces gauges)."},
        {label:"Line vs Area vs Sparkline", html:"<b>Line:</b> Trend. <b>Area:</b> Volume. <b>Sparkline:</b> Tiny word-sized inline trend."},
        {label:"Histogram (Bin Width)", html:"Groups continuous numbers into bins. Too few bins hides shape; too many = noisy spikes."},
        {label:"Box vs Violin (KDE)", html:"<b>Box:</b> Shows Min, Q1, Median, Q3, Max + Outliers. <b>Violin:</b> Adds smooth density curve (shows bimodal peaks!)."},
        {label:"Scatter & Correlation ≠ Causation", html:"Shows 2D relationship (r). Ice cream sales & drownings correlate because of <b>Summer</b>, not causation!"},
        {label:"Bubble & Heatmap", html:"<b>Bubble:</b> Size by <b>area</b> (√val), not radius. <b>Heatmap:</b> Matrix of colour-encoded values."},
        {label:"Pie vs Stacked Bar vs Treemap", html:"<b>Pie</b> fails past 4–5 slices; switch to <b>Bar</b>. <b>Treemap/Sunburst</b> show nested hierarchies."}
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
        {label:"✅ Per-Capita Rate / Symbol Map", html:"Divide by population (cases per 100k) for Choropleth, OR use <b>Symbol Map</b> (proportional circles) for raw totals."}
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
        out.innerHTML = `<b>Region:</b> ${it.k} · <b>Sales:</b> ${d.sales} · <b>Top Category:</b> ${d.top}<br>
        <span style="color:var(--muted)"><b>Strategic</b> (execs, monthly) · <b>Operational</b> (frontline, live) · <b>Analytical</b> (analysts, drill-down) · <b>Tactical</b> (managers, weekly).</span>`;
      });
    });
});

// 4.21 KPIs (u4-09)
regLab("u4-09", mount => {
  labCard(mount, "4.21 KPI: SMART, Leading vs Lagging & Thresholds", "KPI Tester",
    "<b>Lagging</b> = Odometer (tells you distance already driven). <b>Leading</b> = Speedometer/Fuel gauge (predicts if you'll arrive on time).",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"SMART Criteria", html:"<b>S</b>pecific, <b>M</b>easurable, <b>A</b>chievable, <b>R</b>elevant, <b>T</b>ime-bound (e.g., <i>'Cut churn from 8% to 5% by Q4'</i>)."},
        {label:"Leading vs Lagging", html:"<b>Leading:</b> Cart abandonment rate, trial signups. <b>Lagging:</b> Quarterly net revenue."}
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
        {label:"Dashboard vs Report", html:"<b>Dashboard:</b> Visual, live, at-a-glance KPIs for monitoring. <b>Report:</b> Detailed, formatted, paginated tables for formal distribution."},
        {label:"Static vs Interactive", html:"<b>Static:</b> PDF/print, fixed view. <b>Interactive:</b> Slicers, tooltips, drill-down."}
      ], it => { out.innerHTML = it.html; });
    });
});
