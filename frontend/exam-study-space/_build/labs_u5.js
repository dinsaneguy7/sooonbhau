// Unit 5: BI Tools and Technologies (36 interactive visuals & analogies)

// 5.1 - 5.4 Part 0 (u5-03)
regLab("u5-03", mount => {
  labCard(mount, "5.1–5.4 End-to-End BI Tool Pipeline, Make/View/Describe & Overlap Matrix", "10-Stage Tour",
    "A factory floor tour: raw materials (OLTP) → conveyor (Kafka/Airflow) → warehouse (Snowflake) → workshop (Tableau/Power BI) → tour guide (Smart Narrative).",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"1. Capture & Move", html:"<b>OLTP</b> (Postgres) → <b>CDC/ETL</b> (Fivetran, Airbyte, Airflow) → <b>DW</b> (Snowflake, BigQuery)."},
        {label:"2. Transform & Model", html:"<b>dbt / Power Query</b> cleans & builds Star Schema."},
        {label:"3. Make vs View vs Describe", html:"<b>Make:</b> Tableau/Power BI Desktop · <b>View:</b> BI Service/Web · <b>Describe:</b> AI Smart Narrative / Copilot."}
      ], it => { out.innerHTML = it.html; });
    });
});

// 5.5, 5.7, 5.8 Tableau Core (u5-08)
regLab("u5-08", mount => {
  labCard(mount, "5.5 Tableau Shelves, Marks & Show Me · 5.7 Live vs Extract · 5.8 Combine Data", "Tableau Studio",
    "<b>Live vs Extract:</b> Live TV vs a downloaded movie. <b>Relationships vs Joins:</b> Keeping two tables separate until needed vs gluing them into one wide sheet.",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"Shelves & Marks", html:"Drop fields on <b>Rows/Columns</b> for axes/headers; drop on <b>Marks</b> (Color, Size, Label, Detail) to encode data."},
        {label:"Live vs Extract (.hyper)", html:"<b>Live:</b> Real-time freshness, depends on DB speed. <b>Extract:</b> Columnar snapshot in RAM — blazing fast!"},
        {label:"Relationships vs Joins vs Blend", html:"<b>Relationship (Noodle):</b> Flexible, preserves native grain. <b>Join:</b> Row-level merge. <b>Union:</b> Stack rows. <b>Blend:</b> Two different data sources."}
      ], it => { out.innerHTML = it.html; });
    });
});

// 5.6, 5.9, 5.10, 5.11 Tableau Data Concepts (u5-09)
regLab("u5-09", mount => {
  labCard(mount, "5.6 Blue (Discrete) vs Green (Continuous) · 5.9 Filter Order · 5.10 LOD · 5.11 Actions", "Tableau Deep-Dive",
    "<b>Blue (Discrete):</b> Labels on shelves (Jan, Feb, Mar). <b>Green (Continuous):</b> A continuous ruler/axis. <b>LOD:</b> Grading each class vs the whole school.",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"Blue vs Green Pills", html:"<b>Blue (Discrete):</b> Creates distinct headers/panes. <b>Green (Continuous):</b> Creates an unbroken quantitative axis."},
        {label:"Filter Order of Operations", html:"Extract → Data Source → <b>Context Filter</b> → Top-N / FIXED LOD → Dimension Filter → Measure Filter → Table Calc."},
        {label:"LOD: FIXED / INCLUDE / EXCLUDE", html:"<code>{FIXED [Region] : SUM([Sales])}</code> computes regional total <b>ignoring</b> finer view filters."},
        {label:"Dashboard Actions", html:"<b>Filter</b> (click bar → filter sheet), <b>Highlight</b> (dim others), <b>URL</b> (open external page)."}
      ], it => { out.innerHTML = it.html; });
    });
});

// 5.12 & 5.23 Power BI Architecture & Storage (u5-11)
regLab("u5-11", mount => {
  labCard(mount, "5.12 Power BI Architecture & 5.23 Import vs DirectQuery vs Live", "Mode Switcher",
    "<b>Import:</b> Carrying a local copy of the book (fastest). <b>DirectQuery:</b> Calling the library every time you need a sentence (fresh, slower).",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"5-Stage Flow", html:"<b>Power Query</b> (M) → <b>Data Model</b> (VertiPaq) → <b>DAX</b> → <b>Visuals</b> → <b>Power BI Service</b> (Gateway/Refresh)."},
        {label:"Import Mode", html:"Compressed in-memory (VertiPaq). Fastest DAX, scheduled refresh."},
        {label:"DirectQuery / Live", html:"Zero data copied; queries sent live to SQL/AS. Always fresh, but slower."}
      ], it => { out.innerHTML = it.html; });
    });
});

// 5.13 - 5.22 Power Query & DAX Contexts (u5-12)
regLab("u5-12", mount => {
  labCard(mount, "5.13–5.17 Power Query: Applied Steps, Merge vs Append & Relationships", "Model Builder",
    "<b>Applied Steps:</b> A cooking recipe re-cooked automatically on every Refresh. <b>Merge vs Append:</b> Adding columns side-by-side vs stacking sheets.",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"Applied Steps (M)", html:"Every click (Filter, Split, Trim) records an M step that replays on Refresh."},
        {label:"Merge vs Append", html:"<b>Merge</b> = SQL JOIN (horizontal). <b>Append</b> = SQL UNION ALL (vertical)."},
        {label:"Cardinality & Cross-Filter", html:"<b>1:*</b> (One-to-Many) is standard Star Schema. Prefer <b>Single</b> filter direction (Dim → Fact) to avoid ambiguity."}
      ], it => { out.innerHTML = it.html; });
    });

  labCard(mount, "5.18–5.22 DAX: Calc Column vs Measure, Row/Filter Context & CALCULATE", "DAX Context Lab",
    "<b>Calculated Column:</b> A printed price tag (fixed at refresh). <b>Measure:</b> A live calculator that recomputes whenever you click a slicer!",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"Calc Column vs Measure", html:"<b>Column:</b> Evaluated row-by-row at refresh, stored in RAM. <b>Measure:</b> Evaluated on-the-fly inside current Filter Context."},
        {label:"Row vs Filter Context", html:"<b>Row Context:</b> 'Current row' (e.g. <code>Qty * Price</code>). <b>Filter Context:</b> Active slicers/matrix cells."},
        {label:"Context Transition & CALCULATE", html:"<code>CALCULATE([Sales], ALL(Region))</code> modifies Filter Context — and inside a row loop, turns Row Context into Filter Context!"},
        {label:"Time Intelligence", html:"<code>SAMEPERIODLASTYEAR(DimDate[Date])</code> & <code>TOTALYTD</code> require a continuous <b>Date Table</b>."}
      ], it => { out.innerHTML = it.html; });
    });
});

// 5.24 - 5.27 Power BI Visuals & Security (u5-13)
regLab("u5-13", mount => {
  labCard(mount, "5.24–5.27 Filters Pane, Drill-Down/Through, Pinning & Row-Level Security (RLS)", "Security & UX",
    "<b>RLS:</b> Hotel key cards — Manager A's card only opens Kathmandu floors; Manager B's only opens Pokhara.",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"Filter Scopes", html:"<b>Visual-level</b> (1 chart) → <b>Page-level</b> (1 tab) → <b>Report-level</b> (all tabs)."},
        {label:"Drill-Down vs Drill-Through", html:"<b>Drill-Down:</b> Zooms within the same chart. <b>Drill-Through:</b> Jumps to a dedicated detail page filtered for that item."},
        {label:"RLS (USERPRINCIPALNAME)", html:"<code>[Email] = USERPRINCIPALNAME()</code> dynamically restricts rows per logged-in user."}
      ], it => { out.innerHTML = it.html; });
    });
});

// 5.28 & 5.29 OLAP Cube (u5-14)
regLab("u5-14", mount => {
  labCard(mount, "5.28–5.29 OLAP Cube & Operations (Slice, Dice, Roll-Up, Drill-Down, Pivot)", "Interactive 3D Cube",
    "A Rubik's cube of sales: Time × Product × Region. <b>Slice</b> = cut one thin layer; <b>Dice</b> = cut a smaller sub-cube; <b>Pivot</b> = rotate axes.",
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
        {label:"Full Cube", op:"all", html:"<b>3D OLAP Cube:</b> Dimensions = Time, Product, Region. Each cell holds a Measure (e.g. Sales)."},
        {label:"Slice (Year=2026)", op:"slice", html:"<b>Slice:</b> Fix 1 dimension (front blue layer) → 2D sheet."},
        {label:"Dice (Sub-cube)", op:"dice", html:"<b>Dice:</b> Filter 2+ dimensions → smaller sub-cube."},
        {label:"Roll-Up / Drill-Down", op:"all", html:"<b>Roll-Up:</b> Day→Month→Year. <b>Drill-Down:</b> Year→Quarter→Month."},
        {label:"Pivot (Rotate)", op:"all", html:"<b>Pivot:</b> Swap Rows and Columns to view the cube from a new angle."}
      ], it => { drawCube(it.op); out.innerHTML = it.html; });
    });
});

// 5.30 MOLAP vs ROLAP vs HOLAP vs DOLAP (u5-15)
regLab("u5-15", mount => {
  labCard(mount, "5.30 MOLAP vs ROLAP vs HOLAP vs DOLAP", "Storage Engine",
    "<b>MOLAP:</b> Pre-cooked buffet (instant). <b>ROLAP:</b> Cook-to-order (fresh, handles huge volume). <b>HOLAP:</b> Mix. <b>DOLAP:</b> Packed lunchbox.",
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
        {label:"5 Report Types", html:"<b>Operational</b> (daily) · <b>Analytical</b> (deep-dive) · <b>Strategic</b> (exec) · <b>Financial</b> (P&L) · <b>Ad-hoc</b> (one-off)."},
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
        {label:"Tableau vs Power BI", html:"<b>Power BI:</b> Lower cost, strong DAX & Excel/M365 integration. <b>Tableau:</b> Superior visual polish, flexible canvas, VizQL."},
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
      out.innerHTML = `<b>Observation:</b> Pokhara Q3 Electronics sales fell 18%.<br>
      <b>Reason:</b> Top-5 SKUs were out of stock for 9 days due to supplier delay.<br>
      <b>Action:</b> Raise reorder point by 20% before Dashain.`;
    });
});
