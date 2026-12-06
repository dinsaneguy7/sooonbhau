// Unit 1: Introduction to BI (12 interactive visuals & analogies)

// 1.1 Data -> Information -> Knowledge -> Decision (u1-02)
regLab("u1-02", mount => {
  labCard(mount, "1.1 Data → Information → Knowledge → Decision", "Interactive Ladder",
    "Raw ingredients (data) → a written recipe (information) → tasting & knowing why it works (knowledge) → deciding what to cook tonight (decision).",
    body => {
      let step = 0;
      const stages = [
        {name:"1. Data (Raw)", val:"<code>[120, 135, 90, 45, 210]</code> · <code>\"Kathmandu\"</code> · <code>\"2026-03-14\"</code>", desc:"Unprocessed raw facts with no context. You can't act on this alone."},
        {name:"2. Information (Context)", val:"<b>ShopEasy Kathmandu Sales</b>: Mon Rs.120k, Tue Rs.135k, Wed Rs.90k, Thu Rs.45k, Fri Rs.210k", desc:"Data organized with labels, units, and context — answers <i>who, what, when</i>."},
        {name:"3. Knowledge (Pattern)", val:"<b>Insight:</b> Thursday sales drop 60% every week (power/supply dip), while Friday spikes 2×.", desc:"Patterns and relationships extracted across time — answers <i>how & why</i>."},
        {name:"4. Decision (Action)", val:"<b>Action:</b> Run a 15% Thursday Flash Sale & shift 2 staff from Thu morning to Fri peak.", desc:"Informed business action that creates measurable value."}
      ];
      const box = labBox(body);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn";
      btn.style.cssText = "margin-top:8px;padding:6px 12px;border-radius:6px;background:var(--acc);color:#fff;border:none;cursor:pointer;font-size:12px;font-weight:600";
      const render = ()=>{
        const st = stages[step];
        box.innerHTML = `<div style="display:flex;gap:6px;margin-bottom:8px;flex-wrap:wrap">${stages.map((x,i)=>`<span style="padding:3px 8px;border-radius:6px;font-size:11px;font-weight:700;background:${i===step?"var(--acc)":"var(--bg2)"};color:${i===step?"#fff":"var(--muted)"}">${x.name}</span>`).join(" → ")}</div>
        <div style="padding:10px;border-radius:6px;background:var(--bg2);margin-bottom:6px">${st.val}</div>
        <div style="color:var(--muted)">${st.desc}</div>`;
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
        {label:"1960s · MIS", text:"<b>Management Information Systems:</b> Fixed, scheduled paper/green-screen reports for routine operations."},
        {label:"1970s · DSS", text:"<b>Decision Support Systems:</b> Interactive what-if models for semi-structured middle-management decisions."},
        {label:"1980s · EIS", text:"<b>Executive Information Systems:</b> High-level, colour-coded KPIs tailored for C-suite executives."},
        {label:"1990s · DW & OLAP", text:"<b>Data Warehousing (Inmon/Kimball):</b> Centralized historical storage + multidimensional OLAP cubes."},
        {label:"2000s–10s · Modern BI", text:"<b>Self-Service & Cloud BI:</b> Tableau, Power BI, drag-and-drop dashboards for everyone."},
        {label:"2020s+ · AI-Augmented BI", text:"<b>Augmented Analytics:</b> Natural-language Q&A, automated anomaly detection, and predictive/prescriptive AI."}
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
        out.innerHTML = `<b>${b.label}</b><br><i>Question:</i> ${b.q}<br><i>Example KPIs:</i> ${b.kpi}`;
      });
    });
});

// 1.3 Four Analytics Types (u1-06)
regLab("u1-06", mount => {
  labCard(mount, "1.3 Descriptive / Diagnostic / Predictive / Prescriptive Analytics", "4-Layer Story",
    "A doctor visit: <b>Descriptive</b> = 'Your fever is 102°F' (symptoms) → <b>Diagnostic</b> = 'It's strep throat' (cause) → <b>Predictive</b> = 'It'll worsen in 2 days without meds' (prognosis) → <b>Prescriptive</b> = 'Take Amoxicillin 500mg' (treatment).",
    body => {
      const layers = [
        {label:"1. Descriptive (What happened?)", html:"<b>ShopEasy Q3:</b> Total sales dropped <b>18%</b> in Pokhara branch in August."},
        {label:"2. Diagnostic (Why did it happen?)", html:"<b>Root Cause:</b> Stockouts of top-5 electronics SKUs + a 4-day roadblock delayed warehouse replenishment."},
        {label:"3. Predictive (What will happen?)", html:"<b>Forecast:</b> If stockouts continue, Q4 Pokhara revenue will fall another <b>22%</b> and 340 loyal customers will churn."},
        {label:"4. Prescriptive (What should we do?)", html:"<b>Recommendation:</b> Pre-position 2 weeks of safety stock in Pokhara before Dashain & auto-trigger reorder at 20% buffer."}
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
        out.innerHTML = `<b style="color:${color}">${mode}</b><br>${fraud}`;
      });
    });

  // 1.9 Self-Service BI & Governance Trade-off (u1-06)
  labCard(mount, "1.9 Self-Service BI vs Governance Trade-Off", "Conflict Demo",
    "A shared kitchen with no recipe book: everyone cooks fast, but 'house curry' tastes completely different depending on who made it.",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"🔓 Uncontrolled Self-Service", html:"<b>Sales Team:</b> 'Q3 Sales = Rs. 50M' (includes cancelled orders & tax).<br><b>Finance Team:</b> 'Q3 Sales = Rs. 41M' (net of returns & tax).<br><span style='color:#ef4444'>Result:</span> Board meeting derails arguing whose number is right."},
        {label:"🛡️ Governed Self-Service (Semantic Layer)", html:"<b>Single Certified Definition:</b> <code>Net_Sales = Gross - Returns - Tax</code> locked in the BI semantic model.<br><span style='color:#22c55e'>Result:</span> Both teams build their own charts freely, and every number matches."}
      ], it => { out.innerHTML = it.html; });
    });
});

// 1.4 Strategic / Tactical / Operational BI (u1-07)
regLab("u1-07", mount => {
  labCard(mount, "1.4 Strategic / Tactical / Operational BI Pyramid", "Interactive Pyramid",
    "An army: the <b>General</b> plans the 5-year war (Strategic), the <b>Captain</b> plans this month's battle (Tactical), the <b>Soldier</b> reacts minute-by-minute (Operational).",
    body => {
      const levels = [
        {label:"🔺 Strategic (Top)", html:"<b>Users:</b> CEO, Board · <b>Horizon:</b> 1–5 years · <b>Data:</b> Summarized, external + internal · <b>Dashboard:</b> Market share, 5-yr ROI, expansion."},
        {label:"🔶 Tactical (Middle)", html:"<b>Users:</b> Dept/Regional Managers · <b>Horizon:</b> Weeks–Months · <b>Data:</b> Aggregated by region/product · <b>Dashboard:</b> Campaign conversion, branch targets."},
        {label:"🟩 Operational (Base)", html:"<b>Users:</b> Frontline staff, Supervisors · <b>Horizon:</b> Real-time / Daily · <b>Data:</b> Granular transactions · <b>Dashboard:</b> Live stockouts, open support tickets."}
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
        {label:"4. OLAP / Semantic", html:"Pre-aggregated cubes & business metrics (<code>Net_Sales</code>, <code>Margin%</code>)."},
        {label:"5. Presentation (BI)", html:"Interactive dashboards, scheduled reports, and alerts for decision makers."}
      ];
      const out = labBox(body);
      labBtns(body, steps, s => { out.innerHTML = s.html; });
    });

  labCard(mount, "1.6 On-Premise vs Cloud vs Hybrid vs Lakehouse", "Architecture Switcher",
    "Owning a house (On-Prem) vs renting an apartment with utilities included (Cloud) vs keeping valuables at home & hosting parties in a rented hall (Hybrid).",
    body => {
      const archs = [
        {label:"🏢 On-Premise", html:"<b>Upfront Cost:</b> High (servers) · <b>Control:</b> 100% · <b>Scale:</b> Slow (buy hardware) · <b>Best for:</b> Strict banking/govt compliance."},
        {label:"☁️ Cloud BI", html:"<b>Upfront Cost:</b> Low (pay-as-you-go) · <b>Control:</b> Shared · <b>Scale:</b> Instant elastic · <b>Best for:</b> Fast-growing teams."},
        {label:"🔀 Hybrid", html:"<b>Upfront Cost:</b> Medium · <b>Control:</b> Sensitive data on-prem, analytics in cloud · <b>Best for:</b> Legacy + modern mix."},
        {label:"🌊 Lakehouse", html:"<b>Upfront Cost:</b> Low–Med · <b>Control:</b> High · <b>Scale:</b> Massive (raw + structured in one) · <b>Best for:</b> BI + ML/AI together."}
      ];
      const out = labBox(body);
      labBtns(body, archs, a => { out.innerHTML = a.html; });
    });

  labCard(mount, "1.7 Inmon (Top-Down) vs Kimball (Bottom-Up)", "Build-Order Comparison",
    "<b>Inmon:</b> Plan & build the entire city's roads and water pipes before anyone moves in. <b>Kimball:</b> Build one working neighbourhood first, then connect more neighbourhoods.",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"🏛️ Inmon (Top-Down)", html:"<b>Order:</b> Sources → 3NF Enterprise DW → Dependent Data Marts.<br><b>Pros:</b> Single source of truth, low redundancy. <b>Cons:</b> Takes months/years before first dashboard."},
        {label:"🧱 Kimball (Bottom-Up)", html:"<b>Order:</b> Sources → Star-Schema Data Marts (conformed dimensions) → Enterprise Bus.<br><b>Pros:</b> Fast business value in weeks. <b>Cons:</b> Needs discipline to keep dimensions conformed."}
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
        out.innerHTML = `<div style="font-weight:700;color:var(--acc);margin-bottom:4px">${steps[v-1]}</div>
        <div style="height:6px;background:var(--bg2);border-radius:4px;overflow:hidden"><div style="width:${(v/9)*100}%;height:100%;background:var(--acc);transition:width .2s"></div></div>`;
      });
    });
});

// 1.10 BI vs BA vs DA vs DS vs AI vs DSS (u1-13)
regLab("u1-13", mount => {
  labCard(mount, "1.10 BI vs BA vs Data Analytics vs Data Science vs AI vs DSS", "Concept Differentiator",
    "<b>BI</b> is the rear-view mirror (what happened); <b>BA/DS</b> is the GPS predicting traffic ahead; <b>AI</b> is the self-driving autopilot.",
    body => {
      const items = [
        {label:"BI", html:"<b>Business Intelligence:</b> Past & present reporting, dashboards, KPIs (<i>What happened?</i>)."},
        {label:"BA", html:"<b>Business Analytics:</b> Statistical & predictive analysis for business decisions (<i>Why & what next?</i>)."},
        {label:"Data Analytics", html:"<b>Data Analytics:</b> Broad umbrella of inspecting, cleaning, and modeling data to find insights."},
        {label:"Data Science", html:"<b>Data Science:</b> ML, programming, and math on big/unstructured data to build predictive models."},
        {label:"AI", html:"<b>Artificial Intelligence:</b> Systems that mimic human intelligence — vision, NLP, autonomous decisions."},
        {label:"DSS", html:"<b>Decision Support System:</b> Interactive software helping managers solve semi-structured problems."}
      ];
      const out = labBox(body);
      labBtns(body, items, it => { out.innerHTML = it.html; });
    });
});
