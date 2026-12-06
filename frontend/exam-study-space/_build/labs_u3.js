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
        {label:"4. Data Mining ★", html:"<b>Core step:</b> Run algorithms (trees, clusters, rules) to extract patterns."},
        {label:"5. Evaluation", html:"Interpret & validate useful knowledge."}
      ], it => { out.innerHTML = it.html; }, 3);
    });

  labCard(mount, "3.2 Patterns, Relationships, Trends & Anomalies", "4-Concept Switcher",
    "Spotting fashion (patterns), friendships (relationships), seasons (trends), and oddballs in a crowd (anomalies).",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"Pattern", html:"Recurring structure: <i>'80% of weekend shoppers buy snacks.'</i>"},
        {label:"Relationship", html:"Correlation: <i>'Higher ad spend → higher clicks.'</i>"},
        {label:"Trend", html:"Directional movement over time: <i>'Mobile orders up 12% YoY.'</i>"},
        {label:"Anomaly", html:"Unexpected spike/drop: <i>'Rs. 500,000 purchase at 3 AM from new IP.'</i>"}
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
        {label:"Original: [20, 22, ?, 25, 95]", html:"One missing value <code>?</code> and one extreme outlier <code>95</code>."},
        {label:"Mean Fill (40.5)", html:"<code>[20, 22, <b>40.5</b>, 25, 95]</code> — pulled up by outlier 95!"},
        {label:"Median Fill (23.5)", html:"<code>[20, 22, <b>23.5</b>, 25, 95]</code> — robust against outliers!"},
        {label:"Drop Row", html:"<code>[20, 22, 25, 95]</code> — loses data; bad if many rows have blanks."}
      ], it => { out.innerHTML = it.html; });
    });

  labCard(mount, "3.5 Noise Smoothing by Binning", "Bin Smoother",
    "Turning a bumpy cobblestone road into smooth steps.",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"Raw: [4, 8, 15] | [21, 21, 24]", html:"Two equal-frequency bins of 3 items each."},
        {label:"Smooth by Mean", html:"<code>[9, 9, 9] | [22, 22, 22]</code> — replaces each bin with its average."},
        {label:"Smooth by Boundary", html:"<code>[4, 4, 15] | [21, 21, 24]</code> — snaps each value to nearest bin edge."}
      ], it => { out.innerHTML = it.html; });
    });

  labCard(mount, "3.6 Outliers: Z-Score & IQR Rule", "Outlier Detector",
    "A 7-foot giant standing in a classroom of 5-foot kids.",
    body => {
      const out = labBox(body);
      labSlider(body, "Test Value (x)", 10, 100, 5, 45, v => `x = ${v}`, v => {
        const z = ((v - 30) / 10).toFixed(2);
        const iqrOut = v > 55 || v < 5;
        out.innerHTML = `Dataset: Mean=30, SD=10, Q1=20, Q3=40 (IQR=20, Upper Fence=40+1.5×20=<b>70</b>).<br>
        <b>Z-score:</b> <code>${z}</code> (${Math.abs(z)>2?"<span style='color:#ef4444'>Outlier (|Z|>2)</span>":"<span style='color:#22c55e'>Normal</span>"}) · 
        <b>IQR Fence:</b> ${v>70||v< -10?"<span style='color:#ef4444'>Outlier</span>":"<span style='color:#22c55e'>Inside fences</span>"}`;
      });
    });

  labCard(mount, "3.7 Normalization: Min-Max vs Z-Score vs Decimal Scaling", "Scale Comparer",
    "Comparing exam marks out of 10 with salary out of 100,000 — without scaling, salary dominates KNN distance!",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"Min-Max [0, 1]", html:"<code>(x - min) / (max - min)</code> → squashes all values cleanly into <code>[0, 1]</code>."},
        {label:"Z-Score (Standardization)", html:"<code>(x - μ) / σ</code> → centers at 0 with SD = 1. Handles outliers better."},
        {label:"Decimal Scaling", html:"<code>x / 10^j</code> → moves decimal point so max(|x'|) &lt; 1."}
      ], it => { out.innerHTML = it.html; });
    });

  labCard(mount, "3.8 Encoding: Label vs One-Hot", "Category Converter",
    "Label encoding gives colours seat numbers (Red=1, Blue=2, Green=3 — falsely implying Green > Red). One-Hot gives each colour its own checkbox.",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"Label Encoding", html:"Red→<code>0</code>, Blue→<code>1</code>, Green→<code>2</code>. Good for ordinal (Low/Med/High), bad for nominal!"},
        {label:"One-Hot Encoding", html:"Red→<code>[1,0,0]</code>, Blue→<code>[0,1,0]</code>, Green→<code>[0,0,1]</code>. No false ordering."}
      ], it => { out.innerHTML = it.html; });
    });

  labCard(mount, "3.9 Data Reduction (PCA, Feature Selection, Sampling) & 3.10 Curse of Dimensionality", "Dimension Explorer",
    "<b>PCA:</b> Shining a flashlight on a 3D object to cast a 2D shadow that keeps the most shape. <b>Curse of Dimensionality:</b> Finding a friend in a 1-room flat vs a 100-floor building.",
    body => {
      const out = labBox(body);
      labSlider(body, "Dimensions (d)", 2, 100, 2, 10, d => `${d}D`, d => {
        const sparsity = (1 - Math.pow(0.8, d)).toFixed(4);
        out.innerHTML = `At <b>${d} dimensions</b>, volume grows exponentially — ${(sparsity*100).toFixed(1)}% of data sits near the edges, and nearest-neighbour distances converge. Use <b>PCA</b> or <b>Feature Selection</b> to reduce dimensions!`;
      });
    });

  labCard(mount, "3.11 Discretization: Equal-Width vs Equal-Frequency", "Binning Mode",
    "Cutting a loaf into equal-centimeter slices (Equal-Width) vs equal-calorie slices (Equal-Frequency).",
    body => {
      const out = labBox(body);
      labBtns(body, [
        {label:"Equal-Width", html:"Range <code>[0–100]</code> ÷ 2 bins → <code>[0–50]</code> and <code>[51–100]</code>. Skewed data leaves some bins nearly empty."},
        {label:"Equal-Frequency", html:"Sort values and put <b>same count</b> of items in each bin. Handles skewed data well."}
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
        out.innerHTML = `Point = <b>${pt.toFixed(1)}</b> · Upper IQR Fence = <b>${uf.toFixed(1)}</b> · Z-Score = <b>${z}</b> → <b>${isOut ? "🚨 OUTLIER" : "✅ Normal"}</b>`;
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
        out.innerHTML = `Axis Angle <b>${ang}°</b> · Variance Retained: <b>${pct}%</b> (Red dashed = reconstruction error)`;
      }
      labSlider(body, "Axis Angle θ", 0, 180, 2, 30, v => `${v}°`, v => { ang = v; draw(); });
      draw();
    });
});

// 3.12, 3.13, 3.18 (u3-08) - complements renderMLLab
regLab("u3-08", mount => {
  labCard(mount, "3.12 Supervised vs Unsupervised & 3.13 Train/Test Split / k-Fold CV", "Split Simulator",
    "<b>Supervised:</b> Learning with an answer key. <b>Unsupervised:</b> Sorting beads by colour with no instructions. <b>Train/Test:</b> Practice papers vs the real exam.",
    body => {
      const out = labBox(body);
      labSlider(body, "Train %", 50, 90, 5, 80, v => `${v}% Train / ${100-v}% Test`, v => {
        out.innerHTML = `<b>${v}% Training</b> teaches the model · <b>${100-v}% Testing</b> measures generalization.<br>
        <i>Tip:</i> With small data, use <b>5-Fold or 10-Fold Cross-Validation</b> so every sample gets a turn in the test set.`;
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
          out.innerHTML = "<b>Linear SVM:</b> Green = Max-Margin Hyperplane · Dashed = Margin · <span style='color:#f59e0b'>Gold-ringed points = Support Vectors</span>.";
        } else {
          ctx.strokeStyle="#22c55e"; ctx.lineWidth=2.5;
          ctx.beginPath(); ctx.arc(260,105,58,0,Math.PI*2); ctx.stroke();
          ringPts.forEach(([x,y,cls])=>{
            ctx.fillStyle = cls===0?"#3b82f6":"#ef4444";
            ctx.beginPath(); ctx.arc(x,y,6,0,Math.PI*2); ctx.fill();
          });
          out.innerHTML = "<b>RBF Kernel Trick:</b> Data isn't linearly separable in 2D, so the kernel maps it to 3D where a flat plane slices the inner ring cleanly!";
        }
      }
      labBtns(body, [
        {label:"Linear SVM (Max Margin)", fn:()=>{mode="linear"; draw();}},
        {label:"RBF Kernel Trick (Rings)", fn:()=>{mode="ring"; draw();}}
      ], it => it.fn());
    });

  labCard(mount, "3.17 Logistic Regression: Sigmoid Curve & Decision Boundary", "Interactive Sigmoid Canvas",
    "<b>Dimmer switch vs hard boundary:</b> Adjust slope <i>w</i> and intercept <i>b</i> to see how the S-curve squashes scores into probabilities (0 to 1) and shifts the P=0.5 decision boundary!",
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
        out.innerHTML = `<b>w = ${w.toFixed(1)}, b = ${b.toFixed(1)}</b> · Decision Boundary at <b>x = ${xBound.toFixed(2)}</b> · Accuracy: <b>${correct}/${pts.length}</b>`;
      }
      labSlider(body, "Slope (w)", 0.5, 4.0, 0.1, 2.0, v => v.toFixed(1), v => { w = v; draw(); });
      labSlider(body, "Intercept (b)", -12, -2, 0.5, -7.0, v => v.toFixed(1), v => { b = v; draw(); });
      draw();
    });
});

// 3.19 - 3.23 Clustering (u3-09)
regLab("u3-09", mount => {
  labCard(mount, "3.19–3.23 Clustering Playground: K-Means, K-Medoids, DBSCAN & Hierarchical", "Interactive Canvas (Click to add points!)",
    "<b>K-Means:</b> Placing K shops to minimize walking. <b>DBSCAN:</b> Festival crowds vs lone walkers.",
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
          out.innerHTML = "<b>K-Means:</b> Squares = centroids. Click canvas to add points, then click <b>Step K-Means</b> to watch centroids move!";
        } else {
          pts.forEach((p,i)=>{
            const nbrs = pts.filter(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<=eps).length;
            ctx.strokeStyle = "rgba(148,163,184,0.25)"; ctx.lineWidth=1;
            ctx.beginPath(); ctx.arc(p[0],p[1],eps,0,Math.PI*2); ctx.stroke();
            ctx.fillStyle = nbrs>=3 ? "#22c55e" : "#ef4444";
            ctx.beginPath(); ctx.arc(p[0],p[1],6,0,Math.PI*2); ctx.fill();
          });
          out.innerHTML = `<b>DBSCAN (ε=${eps}px, MinPts=3):</b> <span style="color:#22c55e">Green = Core</span>, <span style="color:#ef4444">Red = Noise/Outlier</span>.`;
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
    "<b>Apriori property:</b> If a 2-player team can't win a match, adding a 3rd player won't make that 2-player core frequent either.",
    body => {
      const out = labBox(body);
      labSlider(body, "Baskets with Both {Bread, Butter}", 1, 50, 1, 20, v => `${v}/100`, v => {
        const sup = (v/100).toFixed(2);
        const conf = (v/40).toFixed(2); // assume Bread=40
        const lift = ((v/40)/0.5).toFixed(2); // assume Butter=50
        out.innerHTML = `Assuming 100 baskets (Bread=40, Butter=50):<br>
        <b>Support:</b> <code>${sup}</code> · <b>Confidence(Bread→Butter):</b> <code>${conf}</code> · <b>Lift:</b> <code>${lift}</code> (${lift>1?"<span style='color:#22c55e'>Positive association!</span>":lift<1?"<span style='color:#ef4444'>Negative</span>":"Independent"}).<br>
        <b>FP-Growth</b> compresses baskets into an <b>FP-Tree</b> (2 scans) — much faster than Apriori's repeated candidate generation.`;
      });
    });

  labCard(mount, "3.25–3.26 Interactive Apriori Pruning vs FP-Growth Tree", "Interactive Canvas",
    "<b>Apriori:</b> Generates candidates level-by-level (L1 → L2 → L3) and prunes anything below Min Support. <b>FP-Growth:</b> Compresses all transactions into one prefix tree (no candidate generation!).",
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
          out.innerHTML = `<b>Apriori (Min Support = ${minSup}):</b> Green = Frequent · Red = Pruned (infrequent). Notice how pruning in L1/L2 stops larger supersets!`;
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
          out.innerHTML = `<b>FP-Growth FP-Tree:</b> All 5 transactions compressed into shared prefix paths (e.g., <code>null→A:4→B:3→C:2</code>). Only <b>2 DB scans</b>, zero candidate generation!`;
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
    "<b>Linear Regression:</b> Pulling a tight string through points to minimize the vertical error (residuals).",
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
        out.innerHTML = `<b>R² = <code>${r2}</code></b> · Green = data points · Blue = best-fit line · Red dashed = residuals. Click canvas to add points!`;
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
    "<b>Smoke alarm:</b> TP=Fire caught, FP=False alarm (burnt toast), FN=Missed fire, TN=Quiet normal day. <b>Overfitting:</b> Memorizing past papers instead of learning the subject.",
    body => {
      const out = labBox(body);
      labSlider(body, "Classifier Threshold", 10, 90, 10, 50, v => `${(v/100).toFixed(1)}`, v => {
        const tp = Math.round(90 - v*0.5), fn = 90 - tp;
        const fp = Math.round(50 - v*0.45), tn = 100 - fp;
        const prec = (tp/(tp+fp)).toFixed(2), rec = (tp/(tp+fn)).toFixed(2);
        const f1 = (2*prec*rec/(+prec + +rec)).toFixed(2);
        out.innerHTML = `<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px;text-align:center">
          <div style="padding:6px;background:rgba(34,197,94,.15);border-radius:6px"><b>TP:</b> ${tp}</div>
          <div style="padding:6px;background:rgba(239,68,68,.15);border-radius:6px"><b>FP:</b> ${fp}</div>
          <div style="padding:6px;background:rgba(245,158,11,.15);border-radius:6px"><b>FN:</b> ${fn}</div>
          <div style="padding:6px;background:rgba(59,130,246,.15);border-radius:6px"><b>TN:</b> ${tn}</div>
        </div>
        <b>Precision:</b> ${prec} · <b>Recall:</b> ${rec} · <b>F1:</b> ${f1}<br>
        <span style="color:var(--muted)">Lower threshold → higher Recall, more False Positives. ROC-AUC summarizes all thresholds (1.0 = perfect, 0.5 = random).</span>`;
      });
    });

  labCard(mount, "3.31–3.33 Overfitting vs Underfitting (Bias-Variance Tradeoff)", "Interactive Complexity Canvas",
    "Slide <b>Model Complexity</b> from Degree 1 (Underfit/High Bias) to Degree 3 (Sweet Spot) to Degree 9 (Overfit/High Variance)!",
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
        out.innerHTML = `<b>Degree ${deg}:</b> ${label}<br>Train Error: <b>${trainErr}</b> · Test Error: <b>${testErr}</b>`;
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
        out.innerHTML = `Threshold = <b>${thr.toFixed(2)}</b> · TPR (Recall) = <b>${(tpr*100).toFixed(0)}%</b> · FPR = <b>${(fpr*100).toFixed(0)}%</b> · AUC ≈ <b>0.86</b>`;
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
        {label:"Classification", html:"<b>Supervised</b> · Output: <b>Category</b> (Spam / Not Spam)."},
        {label:"Clustering", html:"<b>Unsupervised</b> · Output: <b>Groups</b> (Customer segments)."},
        {label:"Regression", html:"<b>Supervised</b> · Output: <b>Continuous Number</b> (House price)."}
      ], it => { out.innerHTML = it.html; });
    });
});
