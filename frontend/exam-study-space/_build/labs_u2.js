// Unit 2: Data Warehousing (22 interactive visuals & analogies)

// 2.1 & 2.2 (u2-02)
regLab("u2-02", mount => {
  labCard(mount, "2.1 Data vs Database vs Data Warehouse", "Query Comparison",
    "A loose sticky note (Data) vs a shop's daily cash register (Database) vs the company's 10-year central archive (Data Warehouse).",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"📝 Raw Data", html:"<b>Question:</b> 'What did we sell?'<br><b>Answer:</b> Unorganized <code>120, 'Tea', 2026-01-05</code> — no structure or query engine."},
        {label:"🗄️ Database (OLTP)", html:"<b>Question:</b> 'What is Order #4012's status right now?'<br><b>Answer:</b> Instant lookup of current operational state. Slow if asked for 5-year trends."},
        {label:"🏛️ Data Warehouse (OLAP)", html:"<b>Question:</b> 'Compare Q4 tea sales across 50 branches over 5 years.'<br><b>Answer:</b> Fast analytical answer from integrated historical data."}
      ], it => { out.innerHTML = it.html; });
    });

  labCard(mount, "2.2 Four DW Characteristics (Inmon)", "Interactive Demo",
    "A library: sorted by <b>Subject</b> (not author's birth date), one <b>Integrated</b> catalogue, old editions kept (<b>Time-variant</b>), and books aren't scribbled in (<b>Non-volatile</b>).",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"1. Subject-Oriented", html:"Organized around <b>Customers, Products, Sales</b> — not around app screens like 'Checkout_App_v2'."},
        {label:"2. Integrated", html:"POS uses <code>M/F</code>, HR uses <code>1/0</code>, CRM uses <code>Male/Female</code> → DW merges all into <b><code>Male / Female</code></b>."},
        {label:"3. Time-Variant", html:"Every row has a timestamp (5–10 years of history). You can compare 2022 vs 2026."},
        {label:"4. Non-Volatile", html:"Data is loaded once and read many times — <b>no in-place UPDATE/DELETE</b> of historical facts."}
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
        {label:"🛒 OLTP (Billing Counter)", html:"<b>Query:</b> <code>INSERT INTO orders VALUES (...)</code><br><b>Rows:</b> 1–10 · <b>Speed:</b> 5ms · <b>Normalized:</b> 3NF."},
        {label:"📊 OLAP (Analytics)", html:"<b>Query:</b> <code>SELECT region, SUM(sales) FROM fact_sales GROUP BY region</code><br><b>Rows:</b> 50M · <b>Speed:</b> 2s · <b>Denormalized:</b> Star Schema."},
        {label:"💥 Mixing Both", html:"<span style='color:#ef4444'><b>Lock Contention!</b></span> Heavy <code>GROUP BY</code> locks tables → POS checkout freezes for customers."}
      ], it => { out.innerHTML = it.html; });
    });

  labCard(mount, "2.5 Operational Data Store (ODS)", "Pipeline Highlight",
    "A hospital waiting room: patients arrive fresh from the ambulance (OLTP) before being filed into long-term medical archives (DW).",
    body => {
      const out = labBox(body);
      out.innerHTML = `<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:12px">
        <span style="padding:6px 10px;border-radius:6px;background:var(--bg2)">OLTP Sources</span> →
        <span style="padding:6px 10px;border-radius:6px;background:var(--acc);color:#fff;font-weight:700">ODS (Current / Near-Real-Time, Integrated)</span> →
        <span style="padding:6px 10px;border-radius:6px;background:var(--bg2)">Data Warehouse (Historical)</span>
      </div><div style="margin-top:8px;color:var(--muted)">Use ODS when you need <b>today's</b> integrated operational view without waiting for nightly DW batch loads.</div>`;
    });

  labCard(mount, "2.6 Metadata: Technical / Business / Operational", "Column Inspector",
    "A library catalogue card: it isn't the book itself, it tells you who wrote it, where it sits, and when it was added.",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"🔧 Technical Metadata", html:"<code>net_amt DECIMAL(12,2)</code>, PK/FK constraints, source table <code>pos.dbo.sales</code>."},
        {label:"💼 Business Metadata", html:"'Net Sales = Gross Revenue minus Discounts and Returns, excluding VAT.' Owner: Finance."},
        {label:"⏱️ Operational Metadata", html:"Last ETL run: <code>2026-12-06 02:00 AM</code> · Rows loaded: <code>142,810</code> · Status: <b>Success</b>."}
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
    "<b>Lake:</b> Reservoir storing raw rainwater. <b>Warehouse:</b> Bottled, filtered drinking water. <b>Lakehouse:</b> A lake with a built-in filtration plant.",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"🌊 Data Lake (Schema-on-Read)", html:"Drop in JSON, images, CSV, logs → <b>Accepted immediately!</b> Cheap storage, but risk of becoming a 'data swamp'."},
        {label:"🏛️ Data Warehouse (Schema-on-Write)", html:"Drop in messy JSON → <b>Rejected!</b> Must be cleaned & fitted to strict tables first. Fast SQL BI."},
        {label:"🏡 Lakehouse (Best of Both)", html:"Stores raw + structured in open Parquet/Delta tables with ACID transactions & BI speed."}
      ], it => { out.innerHTML = it.html; });
    });
});

// 2.8 (u2-06)
regLab("u2-06", mount => {
  labCard(mount, "2.8 Three-Tier DW Architecture", "Tier Explorer",
    "A restaurant: <b>Bottom Tier</b> = Kitchen (prep & storage), <b>Middle Tier</b> = Waiter (OLAP server), <b>Top Tier</b> = Diner's table (BI dashboards).",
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
        {label:"Full Extract", html:"Copies all <b>1,000,000 rows</b> every night. Simple, but slow & heavy on network."},
        {label:"Incremental (Timestamp)", html:"Copies only rows where <code>updated_at > last_run</code> (<b>3,200 rows</b>). Misses hard deletes."},
        {label:"CDC (Change Data Capture)", html:"Reads DB transaction log — captures every <b>INSERT, UPDATE, DELETE</b> in near real-time."}
      ], it => { out.innerHTML = it.html; });
    });

  labCard(mount, "2.10 Transform Steps (7-Step Cleaning)", "Before / After Toggle",
    "Washing, peeling, chopping, and seasoning raw vegetables before cooking.",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"😬 Dirty Raw Data", html:"<code>{name:'ram', age:-5, city:'ktm', phone:null}</code> + duplicate row"},
        {label:"✨ After 7 Transform Steps", html:"<b>Clean/Filter:</b> drop <code>age&lt;0</code> · <b>Standardize:</b> <code>'ktm'→'Kathmandu'</code> · <b>Dedupe:</b> 1 row · <b>Enrich:</b> add <code>region='Bagmati'</code>."}
      ], it => { out.innerHTML = it.html; });
    });

  labCard(mount, "2.11 Load Types: Initial, Full, Incremental, Batch, Real-Time", "Load Timeline",
    "Filling a water tank once (Initial), draining & refilling nightly (Full), topping up hourly (Incremental/Batch), or a live tap (Real-time).",
    body => {
      const out = labBox(body);
      labSlider(body, "Batch Interval", 0, 24, 6, 12, v => v===0?"Streaming":`Every ${v}h`, v => {
        out.innerHTML = v===0
          ? "<b>Real-Time Streaming Load:</b> Rows appear in DW within seconds via Kafka/Snowpipe."
          : `<b>Scheduled Batch Load (every ${v}h):</b> Efficient bulk inserts during off-peak hours.`;
      });
    });

  labCard(mount, "2.12 ETL vs ELT", "Order Comparison",
    "<b>ETL:</b> Cook at home, then deliver hot food. <b>ELT:</b> Deliver raw groceries to a giant restaurant kitchen and cook them there.",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"ETL (Extract → Transform → Load)", html:"Transforms on a separate ETL server <b>before</b> loading into DW. Best for legacy/on-prem & strict PII masking."},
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
        "<b>1. Conceptual:</b> Business entities only — <code>Customer</code> buys <code>Product</code> at <code>Store</code>.",
        "<b>2. Logical:</b> Attributes, PKs, FKs, cardinality — <code>cust_id (PK)</code>, <code>store_id (FK)</code>.",
        "<b>3. Physical:</b> Actual SQL types, indexes, partitions — <code>INT8, VARCHAR(64), PARTITION BY DATE</code>."
      ];
      labSlider(body, "Detail Level", 1, 3, 1, 1, v => ["Conceptual","Logical","Physical"][v-1], v => { out.innerHTML = lvls[v-1]; });
    });

  labCard(mount, "2.14 Fact vs Dimension Tables", "Receipt Splitter",
    "A store receipt: the <b>numbers you add up</b> (Qty=2, Total=Rs.500) are the <b>Fact</b>; the <b>who/what/where/when</b> labels are <b>Dimensions</b>.",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"📊 Fact Table (fact_sales)", html:"Stores measurable numbers + foreign keys: <code>date_key, prod_key, store_key, qty_sold, net_amount</code>. Narrow & very tall (millions of rows)."},
        {label:"🏷️ Dimension Tables (dim_product, dim_store...)", html:"Stores descriptive text for filtering/grouping: <code>product_name, category, brand, city</code>. Wide & shorter."}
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
        out.innerHTML = `<b>${g.name}</b> · <code>${g.rows}</code><br>${g.flex}`;
      });
    });

  labCard(mount, "2.16 Star vs Snowflake vs Fact Constellation", "Schema Switcher",
    "<b>Star:</b> Sun with planets (1 join). <b>Snowflake:</b> Planets with moons (extra joins). <b>Constellation:</b> Two suns sharing planets.",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"⭐ Star Schema", html:"Denormalized dimensions. <b>1 join</b> per dimension → fastest BI queries."},
        {label:"❄️ Snowflake Schema", html:"Normalized dimensions (e.g. <code>dim_prod → dim_cat</code>). Saves space, but <b>more joins</b> = slower."},
        {label:"🌌 Galaxy / Constellation", html:"Multiple fact tables (<code>fact_sales</code> & <code>fact_inventory</code>) sharing conformed dimensions."}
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
        {label:"✅ Additive (Sales_Amt)", html:"Can be summed across <b>all</b> dimensions (Time, Store, Product)."},
        {label:"⚠️ Semi-Additive (Account_Balance)", html:"Can sum across Customers/Branches, but <b>NOT across Time</b> (use AVG or LAST instead)."},
        {label:"🚫 Non-Additive (Profit_Margin %)", html:"Cannot be summed across <b>any</b> dimension — must recompute <code>SUM(Profit)/SUM(Sales)</code>."}
      ], it => { out.innerHTML = it.html; });
    });

  labCard(mount, "2.18 Fact Table Types", "4-Type Selector",
    "<b>Transaction</b> = receipt · <b>Periodic Snapshot</b> = monthly bank statement · <b>Accumulating</b> = parcel tracking row · <b>Factless</b> = attendance sheet.",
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
    "Customer Sita moves from <b>Pokhara</b> to <b>Kathmandu</b>. How does your contact book store it?",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"Type 0 (Retain Original)", html:"Keep <code>Pokhara</code> forever. Never update."},
        {label:"Type 1 (Overwrite)", html:"Overwrite with <code>Kathmandu</code>. <b>Old history lost!</b>"},
        {label:"Type 2 (Add New Row)", html:"Keep old row (<code>valid_to: 2026-11-30, current: N</code>) + insert new row (<code>Kathmandu, current: Y</code>). <b>Full history preserved!</b>"},
        {label:"Type 3 (Add Column)", html:"<code>prev_city: Pokhara</code>, <code>curr_city: Kathmandu</code>. Keeps only 1 prior value."}
      ], it => { out.innerHTML = it.html; });
    });

  labCard(mount, "2.20 Special Dimensions (Surrogate, Degenerate, Junk, Role-Playing, Conformed)", "Mini Glossary",
    "Roll numbers replacing student names (Surrogate); one ID card used at library, hostel & exam hall (Conformed).",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"Surrogate Key", html:"Meaningless integer PK (1, 2, 3...) generated by DW — isolates DW from source ID changes."},
        {label:"Degenerate Dim", html:"An ID like <code>invoice_no</code> stored directly in the Fact table with no separate Dim table."},
        {label:"Junk Dim", html:"Groups stray low-cardinality flags (<code>is_gift, pay_mode</code>) into one tidy table."},
        {label:"Role-Playing Dim", html:"One <code>dim_date</code> linked multiple times as <code>order_date</code>, <code>ship_date</code>, <code>due_date</code>."},
        {label:"Conformed Dim", html:"Shared dimension (e.g. <code>dim_customer</code>) identical across multiple Fact tables."}
      ], it => { out.innerHTML = it.html; });
    });

  labCard(mount, "2.21 Hierarchies, Drill-Down & Roll-Up", "Zoom Demo",
    "Zooming on Google Maps: Country → Province → District → Street (Drill-down) or zooming back out (Roll-up).",
    body => {
      const out = labBox(body);
      const lvls = ["Year: 2026 (Rs. 120M)", "Quarter: Q1–Q4 (Rs. 30M avg)", "Month: Jan–Dec (Rs. 10M avg)", "Day: 365 days (Rs. 328k avg)"];
      labSlider(body, "Hierarchy Level", 1, 4, 1, 1, v => ["Year","Quarter","Month","Day"][v-1], v => {
        out.innerHTML = `<b>${lvls[v-1]}</b><br><span style="color:var(--muted)">Move right = <b>Drill-Down</b> (more detail) · Move left = <b>Roll-Up</b> (summary).</span>`;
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
