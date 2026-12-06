// Unit 6: BI Implementation (18 interactive visuals & analogies)

// 6.1 - 6.6 Implementation Lifecycle (u6-03)
regLab("u6-03", mount => {
  labCard(mount, "6.1–6.2 Lifecycle & 4 Feasibility Lenses · 6.3 Weighted Tool Matrix · 6.4 Deployment · 6.5–6.6 UAT & Reconciliation", "Implementation Studio",
    "<b>Deployment:</b> Switching roads — close the old road overnight (Big Bang), open one lane at a time (Phased), keep both roads open (Parallel), or test on one village first (Pilot).",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"4 Feasibility Lenses", html:"<b>Technical</b> (infra/skills?) · <b>Economic</b> (ROI > cost?) · <b>Operational</b> (will staff use it?) · <b>Schedule</b> (ready in time?)."},
        {label:"Weighted Tool Matrix", html:"Score tools (1–5) × Weight % (Cost 30%, Ease 40%, Scale 30%) → pick highest total, then validate with a <b>PoC</b>."},
        {label:"4 Deployment Strategies", html:"<b>Big Bang:</b> Fast, high risk · <b>Phased:</b> Dept by dept · <b>Parallel:</b> Old + New side-by-side (safest, 2× work) · <b>Pilot:</b> 1 branch first."},
        {label:"UAT & Reconciliation", html:"<b>Reconciliation:</b> Verify <code>SUM(DW_Sales) == SUM(Source_POS)</code> to the last rupee before <b>UAT</b> sign-off."}
      ], it => { out.innerHTML = it.html; });
    });
});

// 6.7, 6.8, 6.18 Challenges, Silos, Scope Creep (u6-06)
regLab("u6-06", mount => {
  labCard(mount, "6.7 Challenges, 6.8 Data Silos & 6.18 Scope Creep", "Risk Simulator",
    "<b>Data Silos:</b> Each family keeping its own address book. <b>Scope Creep:</b> A balloon filling with water until it bursts the deadline.",
    body => {
      const out = labBox(body);
      labSlider(body, "Unplanned Feature Requests", 0, 10, 1, 2, v => `+${v} features`, v => {
        const delay = v * 2;
        out.innerHTML = `<b>Data Silos:</b> Sales, HR, and Finance hold conflicting customer lists → solved by MDM + central DW.<br>
        <b>Scope Creep (+${v} features):</b> Estimated deadline slip = <b style="color:${v>3?"#ef4444":"#22c55e"}">+${delay} weeks</b>. Lock Phase 1 scope and push extras to Phase 2!`;
      });
    });
});

// 6.9 - 6.12 Governance, Quality, Lineage, Access (u6-08)
regLab("u6-08", mount => {
  labCard(mount, "6.9 Governance Roles (RACI), 6.10 Data Quality, 6.11 Lineage & 6.12 RBAC/RLS", "Governance & Lineage",
    "<b>Governance:</b> Library Owner (accountable), Librarian/Steward (defines rules), Security Guard/Custodian (manages servers). <b>Lineage:</b> Supply-chain trace.",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"Owner / Steward / Custodian", html:"<b>Owner:</b> Exec accountable · <b>Steward:</b> Business definitions & quality · <b>Custodian:</b> IT backups, pipelines, security."},
        {label:"6 Quality Dimensions", html:"<b>Accuracy, Completeness, Consistency, Timeliness, Validity, Uniqueness</b>."},
        {label:"Data Lineage (Impact)", html:"Rename <code>pos.cust_id</code> → Lineage traces <b>ETL_Clean → dim_customer → Sales_Dashboard</b> so you know what breaks!"},
        {label:"RBAC & Least Privilege", html:"Grant minimum access needed for the role + <b>RLS</b> for row-level filtering."}
      ], it => { out.innerHTML = it.html; });
    });
});

// 6.13 - 6.15 ROI, Adoption, Scorecard (u6-09)
regLab("u6-09", mount => {
  labCard(mount, "6.13 ROI, Payback & BCR Calculator · 6.14 Adoption Rate · 6.15 Scorecard", "ROI & Adoption Lab",
    "<b>Adoption:</b> A gym membership you never use gives zero fitness, no matter how fancy the gym is.",
    body => {
      const out = labBox(body);
      labSlider(body, "Annual BI Benefit (Rs. Lakhs)", 10, 100, 5, 45, v => `Rs. ${v}L/yr`, v => {
        const cost = 30;
        const roi = (((v - cost) / cost) * 100).toFixed(0);
        const payback = (cost / v * 12).toFixed(1);
        const bcr = (v / cost).toFixed(2);
        out.innerHTML = `Assuming Implementation Cost = <b>Rs. ${cost}L</b>:<br>
        <b>ROI:</b> <code>${roi}%</code> · <b>Payback:</b> <code>${payback} months</code> · <b>BCR:</b> <code>${bcr}</code> (${bcr>=1?"<span style='color:#22c55e'>Worth it!</span>":"<span style='color:#ef4444'>Net loss</span>"}).`;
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
        {label:"Retail", html:"<b>Problem:</b> Stockouts. <b>BI:</b> POS + Inventory Star Schema. <b>Outcome:</b> -25% stockouts."},
        {label:"Banking", html:"<b>Problem:</b> Card fraud. <b>BI:</b> Real-time streaming alerts. <b>Outcome:</b> Fraud caught in &lt;1s."},
        {label:"Healthcare", html:"<b>Problem:</b> ER wait times. <b>BI:</b> Operational bed-occupancy dashboard. <b>Outcome:</b> -18% wait time."},
        {label:"E-Commerce", html:"<b>Problem:</b> Cart abandonment. <b>BI:</b> Funnel + churn model. <b>Outcome:</b> +12% conversion."},
        {label:"Manufacturing", html:"<b>Problem:</b> Machine downtime. <b>BI:</b> IoT sensor predictive maintenance. <b>Outcome:</b> -30% unplanned stops."}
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
