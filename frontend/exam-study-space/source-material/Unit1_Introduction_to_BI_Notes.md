# UNIT 1: INTRODUCTION TO BUSINESS INTELLIGENCE — Complete Notes

> Business Intelligence | BIM | Tribhuvan University
> Covers every topic in the unit outline: 1.1 → 1.12, with examples and tool names.

---

## Table of Contents

1. [Fundamentals of Business Intelligence](#11-fundamentals-of-business-intelligence)
2. [Importance and Role of BI](#12-importance-and-role-of-bi)
3. [Characteristics and Features of BI](#13-characteristics-and-features-of-bi)
4. [Types of Business Intelligence](#14-types-of-business-intelligence)
5. [Categories of Business Intelligence](#15-categories-of-business-intelligence)
6. [BI Architecture and Framework](#16-bi-architecture-and-framework)
7. [BI Tools and Technologies](#17-bi-tools-and-technologies)
8. [BI Process and Working Mechanism](#18-bi-process-and-working-mechanism)
9. [Advantages of BI](#19-advantages-of-bi)
10. [Disadvantages and Limitations of BI](#110-disadvantages-and-limitations-of-bi)
11. [BI vs Related Concepts](#111-business-intelligence-vs-related-concepts)
12. [Applications of BI in Different Industries](#112-applications-of-bi-in-different-industries)

> **Running example:** *ShopEasy*, a retail chain with 8 branches that wants to know what sells, where, and why.

---

# 1.1 Fundamentals of Business Intelligence

## 1.1.1 Meaning of Business Intelligence (BI)
**Business Intelligence (BI)** is the **use of technologies, tools, and practices to collect, integrate, analyze, and present business data** so that managers can make **better, faster, and evidence-based decisions**.

In simple words: **BI turns raw data into useful information, and information into action.**

```
 Data  →  Information  →  Knowledge/Insight  →  Decision  →  Action
(raw)     (organized)       (analyzed)           (choice)     (result)
```

*Example:* ShopEasy's billing data (raw) → monthly sales report (information) → "mobile accessories sell most on weekends" (insight) → run weekend offers (decision).

## 1.1.2 Definition of Business Intelligence
> **Gartner:** BI is an **umbrella term** that includes the applications, infrastructure and tools, and best practices that enable access to and analysis of information to **improve and optimize decisions and performance**.

> **Howard Dresner (1989):** BI is a set of **concepts and methods to improve business decision-making by using fact-based support systems**.

> **H. P. Luhn (1958):** a system for **selective dissemination of information** that helps "**understand the interrelationships of presented facts in such a way as to guide action** toward a desired goal."

## 1.1.3 Evolution and History of BI

| Period | Development |
|---|---|
| **1865** | **Richard Millar Devens** uses the phrase *"business intelligence"* in the *Cyclopaedia of Commercial and Business Anecdotes*, describing a banker who profited by gathering and acting on information before competitors |
| **1958** | **Hans Peter Luhn (IBM)** publishes *"A Business Intelligence System"*, describing an automated system for sharing information |
| **1960s** | Mainframes; **Management Information Systems (MIS)**; early **Decision Support Systems (DSS)**; databases (hierarchical/network) |
| **1970s** | **Relational databases (E.F. Codd)**; SQL; first DSS products; ERP precursors |
| **1980s** | **Executive Information Systems (EIS)**; **data warehouse** concept (Devlin and Murphy, IBM); spreadsheets (Lotus 1-2-3, Excel) |
| **1989** | **Howard Dresner (Gartner)** popularizes **"BI"** as an umbrella term |
| **1990s** | **Data warehousing** (Inmon 1992, Kimball 1996); **OLAP** (Codd 1993); ETL tools; first BI vendors (Cognos, Business Objects, MicroStrategy) |
| **2000s** | **Enterprise BI suites**, dashboards and scorecards, data mining integrated, **vendor consolidation** (Oracle bought Hyperion; SAP bought Business Objects, 2007; IBM bought Cognos, 2008) |
| **2010s** | **Self-service BI** (Tableau, Qlik, Power BI), **big data** (Hadoop, Spark), cloud BI, mobile BI, real-time BI |
| **2020s** | **Augmented analytics** (AI, natural-language queries, auto-insights), **Copilot-style assistants**, **lakehouse**, embedded analytics, data democratization |

**Generations:** **BI 1.0** (IT-driven static reports) → **BI 2.0** (web, dashboards, interactive) → **BI 3.0** (self-service, mobile, cloud, social) → **BI 4.0** (AI-driven, augmented, real-time).

## 1.1.4 Background and Origin of BI
- Businesses always needed information for decisions, but early information was **manual, slow, and scattered** (ledgers, paper reports).
- Computers created **huge volumes of data in separate systems (silos)**, and reports needed IT experts and took days.
- **Competition and globalization** demanded faster, fact-based decisions.
- Hence BI emerged to **integrate data from many systems, store it centrally (data warehouse), analyze it (OLAP, data mining), and deliver it simply (dashboards)**.
- Roots: **MIS → DSS → EIS → Data Warehousing → BI**.

## 1.1.5 Nature of Business Intelligence
- **Data-driven**: decisions based on facts, not intuition
- **Interdisciplinary**: combines IT, statistics, business, and management
- **Continuous process**, not a one-time project
- **Technology-enabled** but **business-oriented** (solves business problems)
- **Multi-level**: supports strategic, tactical, and operational users
- **Past, present, and future-oriented**: describes, diagnoses, predicts
- **Decision-support**, not decision-maker: humans decide
- **Dynamic**: evolves with business and technology

## 1.1.6 Characteristics of BI
- **Integrated data** from multiple sources
- **Historical and current** data analysis
- **Fast access** to information
- **User-friendly** (dashboards, drag-and-drop)
- **Interactive** (drill-down, filtering)
- **Accurate and consistent** ("single version of truth")
- **Scalable and flexible**
- **Secure** (role-based access)
- **Supports forecasting** and planning
- **Aligned to business goals**

## 1.1.7 Features of BI
- Data connectivity to many sources
- Data warehousing and ETL
- Reporting (standard, ad hoc, scheduled)
- **Dashboards and scorecards**, KPIs
- **OLAP** (slice, dice, drill)
- **Data mining and predictive analytics**
- Visualization (charts, maps)
- Alerts and notifications
- Mobile access and collaboration
- Self-service and natural-language query
- Security and governance

## 1.1.8 Scope of BI
BI covers the **entire journey from data to decision**.

| Area | Included |
|---|---|
| **Data** | Collection, integration, cleaning, warehousing |
| **Analysis** | Querying, OLAP, statistics, data mining, forecasting |
| **Presentation** | Reports, dashboards, scorecards, visual analytics |
| **Business functions** | Sales, marketing, finance, HR, operations, supply chain, customer service |
| **Levels** | Strategic, tactical, operational |
| **Industries** | Banking, healthcare, retail, education, manufacturing, telecom, government, tourism |
| **Management** | Performance management, risk management, planning |

## 1.1.9 Objectives of BI
1. Support **better and faster decisions**
2. Provide **a single, trusted view of data**
3. **Monitor performance** with KPIs
4. Identify **trends, patterns, and opportunities**
5. Detect **problems and risks** early
6. **Reduce costs** and improve efficiency
7. Understand **customers** and improve satisfaction
8. Enable **self-service** analysis
9. Gain **competitive advantage**
10. Support **forecasting and planning**

## 1.1.10 Components of BI

```
┌──────────────────────────────────────────────────────────────┐
│  PRESENTATION   Dashboards | Reports | Scorecards | Mobile    │
├──────────────────────────────────────────────────────────────┤
│  ANALYSIS       OLAP | Data Mining | Predictive | Statistics   │
├──────────────────────────────────────────────────────────────┤
│  STORAGE        Data Warehouse | Data Marts | Data Lake         │
├──────────────────────────────────────────────────────────────┤
│  INTEGRATION    ETL / ELT | Data Cleaning | Metadata            │
├──────────────────────────────────────────────────────────────┤
│  DATA SOURCES   ERP | CRM | POS | Files | Web | IoT | Social    │
└──────────────────────────────────────────────────────────────┘
        + People, Process, Governance & Security around all layers
```

| Component | Role | Example tools |
|---|---|---|
| **Data sources** | Where data originates | MySQL, Oracle, SAP, Salesforce, Excel, web logs |
| **ETL/data integration** | Extract, clean, transform, load | SSIS, Informatica, Talend, ADF |
| **Data warehouse / marts / lake** | Central historical storage | SQL Server, Snowflake, BigQuery, Teradata |
| **OLAP / analytics engines** | Multidimensional and advanced analysis | SSAS, Essbase, Python, R, SAS |
| **Reporting and visualization** | Deliver insights | Power BI, Tableau, Qlik, SSRS |
| **Metadata and governance** | Definitions, quality, security | Purview, Collibra |
| **People and process** | Analysts, managers, IT, BI team, methodology | — |

## 1.1.11 Functions of BI
| Function | Description | Example |
|---|---|---|
| **Data collection and integration** | Gather data from many sources | Combine POS + inventory + website |
| **Data storage and management** | Store history centrally | Warehouse of 5 years of sales |
| **Querying and reporting** | Generate standard/ad hoc reports | Daily sales report |
| **Analysis (OLAP, mining)** | Find patterns and relationships | Market basket analysis |
| **Visualization and dashboards** | Present insights visually | Sales dashboard |
| **Performance management** | Track KPIs vs targets | Profit vs budget |
| **Forecasting and prediction** | Estimate future | Next-month demand |
| **Alerting and distribution** | Notify and share | Low-stock alert email |
| **Decision support** | Provide evidence for choices | What-if discount analysis |

## 1.1.12 Applications of BI
| Domain | Applications |
|---|---|
| **Sales and marketing** | Sales analysis, campaign ROI, customer segmentation |
| **Finance** | Budgeting, profitability, cash-flow, risk analysis |
| **HR** | Attrition, recruitment, productivity |
| **Operations / supply chain** | Inventory, logistics, quality, demand planning |
| **Customer service** | Satisfaction, complaints, churn analysis |
| **Strategic management** | Balanced scorecard, market analysis, KPI monitoring |
| **Fraud and risk** | Detect anomalies, credit scoring |
(Industry-wise applications are in section 1.12.)

---

# 1.2 Importance and Role of BI

## 1.2.1 Importance of BI in Organizations
- Converts **overwhelming data** into **actionable insight**
- Gives **one version of truth** across departments
- Enables **quick, fact-based decisions**
- **Saves time and cost** by automating reports
- Improves **efficiency and productivity**
- Helps **understand customers and markets**
- Detects **risks and opportunities early**
- Creates **competitive advantage**
- Supports **growth and innovation**
- Makes data **accessible to non-technical** users

## 1.2.2 Role of BI in Business Management
BI supports all managerial functions (**planning, organizing, staffing, directing, controlling**):
- **Planning:** forecasts, trend analysis, budgets
- **Organizing:** resource allocation using utilization data
- **Controlling:** KPIs and variance analysis (actual vs planned)
- **Coordination:** shared dashboards across departments
- **Reporting to stakeholders:** transparent, timely information

*Example:* A manager compares actual vs budgeted expenses in a Power BI report and corrects overspending.

## 1.2.3 Role of BI in Decision-Making
- Provides **timely, accurate, relevant** information
- Reduces **guesswork and bias**
- Allows **scenario/what-if analysis**
- Speeds up the **decision cycle**
- Supports decisions at all levels (strategic/tactical/operational)

**Decision process with BI:** Identify problem → collect data → analyze (BI tools) → evaluate alternatives → decide → act → monitor results.

*Example:* Which products to discontinue? BI shows sales, margin, and stock turnover per product; manager removes low-profit slow movers.

## 1.2.4 Role of BI in Strategic Planning
- Analyze **market trends, competitor data, and internal strengths**
- Set **long-term goals and KPIs** (Balanced Scorecard)
- Evaluate **expansion, mergers, new products** using data
- Long-term **forecasting and scenario planning**
- Monitor **strategy execution**

*Example:* Use 5-year sales and demographic data to decide where to open the 9th branch.

## 1.2.5 Role of BI in Operational Management
- Monitor **day-to-day operations** in near real time
- Manage **inventory, production, logistics, staffing**
- Identify **bottlenecks and inefficiencies**
- Trigger **alerts** (stock-out, machine failure, delays)

*Example:* Operational dashboard shows items below reorder level in each branch every morning.

## 1.2.6 Role of BI in Performance Measurement
- Define and track **KPIs** (revenue growth, profit margin, customer satisfaction)
- **Scorecards and dashboards** compare **actual vs target**
- **Benchmarking** against past periods or competitors
- Evaluate **employee, department, and process performance**
- Frameworks: **Balanced Scorecard (financial, customer, internal process, learning and growth)**

## 1.2.7 Role of BI in Competitive Advantage
- Faster response to **market changes**
- Insights competitors may lack (**customer behavior, pricing, demand**)
- Better **cost control**, innovation, and **personalization**
- **Competitive intelligence:** monitor competitor prices, social media, market share

## 1.2.8 Role of BI in Risk Management
- Identify **financial, credit, operational, market, and fraud** risks
- **Early warning indicators** and alerts
- **Anomaly detection** for fraud
- **Scenario/stress testing**
- Compliance and audit reporting

*Example:* A bank flags unusual transaction patterns; a retailer monitors supplier delivery delays.

## 1.2.9 Role of BI in Customer Relationship Management (CRM)
- **360-degree customer view** (purchases, complaints, preferences)
- **Segmentation** (RFM: Recency, Frequency, Monetary)
- **Churn prediction** and retention programs
- **Personalized offers** and cross-selling
- **Customer lifetime value (CLV)** analysis
- Measure **satisfaction (CSAT, NPS)**

*Example:* Customers who have not purchased in 90 days get a "We miss you" discount.

## 1.2.10 Role of BI in Business Growth
- Identify **new markets, products, and customer segments**
- Optimize **pricing and promotions**
- Improve **operational efficiency**, freeing resources for growth
- Support **expansion decisions**
- Enable **data-driven innovation**

---

# 1.3 Characteristics and Features of BI

## 1.3.1 Data-Driven Decision-Making
Decisions rely on **evidence from data**, not intuition or hierarchy ("HiPPO": Highest Paid Person's Opinion). Builds a **data-driven culture**.
*Example:* Choosing store opening hours from foot-traffic data.

## 1.3.2 Data Integration
Combines data from **many heterogeneous sources** into one consistent view (ETL, data warehouse).
*Tools:* SSIS, Talend, Informatica, Power Query.

## 1.3.3 Historical Data Analysis
Stores and analyzes **years of history** to find **trends, seasonality, and patterns**; supports year-over-year comparison.
*Example:* Sales peak every Dashain/Tihar season.

## 1.3.4 Reporting and Visualization
Delivers insights through **reports, charts, dashboards, scorecards, maps**.
*Tools:* Power BI, Tableau, SSRS, Excel.

## 1.3.5 Interactive Analysis
Users can **explore** data: **drill-down, drill-through, slice and dice, filters, slicers, what-if**.
*Example:* Click "Pokhara" in a chart to see its product-wise sales.

## 1.3.6 Real-Time or Near Real-Time Insights
Data is refreshed **continuously or at short intervals** (streaming, DirectQuery, frequent refresh) for **timely action**.
*Tools:* Kafka, Power BI streaming, Grafana, Tableau live connection.

## 1.3.7 Self-Service Analytics
**Business users build their own reports** without IT help, using intuitive tools and governed data.
*Tools:* Power BI, Tableau, Qlik Sense, Looker Studio.

## 1.3.8 Scalability
BI can handle **growing data volumes, users, and sources** without loss of performance (cloud elasticity, partitioning, in-memory engines).

## 1.3.9 Accuracy and Reliability
**Correct, consistent, and trusted** data through cleaning, validation, governance, and a **single version of truth**.

## 1.3.10 Security and Accessibility
- **Security:** authentication, role-based access, **row-level security**, encryption, audit logs
- **Accessibility:** web, **mobile**, embedded, anytime/anywhere; usable by non-technical users and people with disabilities

---

# 1.4 Types of Business Intelligence

> The first four types follow the **analytics maturity ladder**: *What happened → Why → What will happen → What should we do?*

```
 VALUE ▲                                    ┌──────────────┐
       │                       ┌────────────┤ PRESCRIPTIVE │ What should we do?
       │            ┌──────────┤ PREDICTIVE │              │
       │  ┌─────────┤DIAGNOSTIC│ What will  └──────────────┘
       │  │DESCRIPT.│ Why did  │ happen?
       │  │ What    │ it happen?
       │  │happened?│
       └──┴─────────┴──────────┴────────────────────────────► COMPLEXITY
```

## 1.4.1 Descriptive BI
- **Meaning:** Summarizes **historical data** to describe **what happened**.
- **Characteristics:** based on past data; uses aggregation, KPIs, dashboards, reports; simplest and most common; low complexity.
- **Purpose:** monitor performance, report results, understand current state.
- **Examples:** Monthly sales report; website visitors last week; profit by branch; "Sales fell 12% in November."
- **Tools:** SQL, Excel, Power BI, Tableau, SSRS.

## 1.4.2 Diagnostic BI
- **Meaning:** Examines data to understand **why something happened** (root cause).
- **Characteristics:** uses **drill-down, drill-through, data discovery, correlation, comparison, segmentation**; more interactive than descriptive.
- **Purpose:** find causes of success/failure, anomalies, and variance.
- **Examples:** Why did sales fall in Biratnagar? (drill-down shows laptop category down due to stock-outs); Why is customer churn rising? (high complaints about delivery).
- **Tools:** Power BI Decomposition Tree/Key Influencers, Tableau Explain Data, OLAP drill-down, SQL, correlation analysis.

## 1.4.3 Predictive BI
- **Meaning:** Uses **historical data and statistical/machine-learning models to forecast future outcomes**; answers **what is likely to happen**.
- **Characteristics:** probability-based, uses models, needs quality historical data, gives **forecasts with confidence levels**.
- **Techniques:** **regression**, **time-series forecasting (ARIMA, exponential smoothing)**, **classification** (decision trees, logistic regression, SVM), **clustering**, **neural networks**, data mining.
- **Examples:** Sales forecast for next quarter; predicting which customers will churn; credit default risk; demand forecasting; predicting equipment failure.
- **Tools:** Python (scikit-learn), R, SAS, SPSS, RapidMiner, Azure ML, Power BI/Tableau forecasting.

## 1.4.4 Prescriptive BI
- **Meaning:** Recommends **the best action** to achieve a goal, considering constraints and outcomes: **what should we do?**
- **Characteristics:** most advanced; uses **optimization, simulation, rules, and AI**; often automated recommendations; builds on predictive results.
- **Optimization:** finding the **best solution** (max profit/min cost) under constraints, using **linear programming, simulation, heuristics, what-if scenarios**.
- **Examples:** Best delivery route to minimize fuel cost; optimal price and discount to maximize profit; recommended stock levels per branch; staff scheduling; "Offer 10% discount to segment B to maximize retention."
- **Tools:** Excel Solver, Python (PuLP, SciPy), IBM CPLEX, Gurobi, AnyLogic, decision engines, Anaplan.

### Comparison of the Four Types
| Basis | Descriptive | Diagnostic | Predictive | Prescriptive |
|---|---|---|---|---|
| **Question** | What happened? | Why did it happen? | What will happen? | What should we do? |
| **Time focus** | Past | Past | Future | Future action |
| **Complexity** | Low | Medium | High | Very high |
| **Value** | Basic | Moderate | High | Highest |
| **Techniques** | Reports, dashboards | Drill-down, correlation | ML, forecasting | Optimization, simulation |
| **Example** | Last month's sales | Why sales dropped | Next month's sales | Best discount to give |

## 1.4.5 Real-Time BI
**Real-time BI** (operational/streaming BI) delivers insights **as data is generated or within seconds/minutes**, enabling immediate action.
- **Characteristics:** low latency, streaming data, continuous refresh, event-driven alerts.
- **Technologies:** Kafka, Spark Streaming, Flink, in-memory databases, Power BI streaming datasets/DirectQuery, Grafana.
- **Examples:** Fraud detection during a card swipe; live call-center queue monitoring; stock-market tickers; delivery tracking; website traffic spikes.
- **Challenge:** high infrastructure cost, data quality at speed.
- *Near real-time* = delay of minutes; *batch/traditional BI* = delay of hours/days.

## 1.4.6 Self-Service BI
**Self-service BI** lets **non-technical business users access, analyze, and visualize data independently** without relying on IT.
- **Characteristics:** easy drag-and-drop tools, governed data models/semantic layer, quick turnaround, collaboration.
- **Benefits:** speed, reduced IT backlog, empowered users. **Risks:** inconsistent definitions ("spreadsheet chaos"), security, quality; solved by **governance**.
- **Tools:** Power BI, Tableau, Qlik Sense, Looker Studio, ThoughtSpot.
- *Example:* A marketing manager builds her own campaign dashboard from a certified dataset.

## 1.4.7 Mobile BI
**Mobile BI** provides **BI reports, dashboards, and alerts on smartphones and tablets**.
- **Characteristics:** responsive/mobile layouts, touch-friendly, offline access, push notifications, security (MDM, biometric).
- **Benefits:** anytime/anywhere access, faster decisions for field staff and executives.
- **Tools:** Power BI Mobile, Tableau Mobile, Qlik Sense Mobile, MicroStrategy Mobile.
- *Example:* A regional manager checks branch sales and approves restocking from a phone while traveling.

---

# 1.5 Categories of Business Intelligence

*(Classified mainly by **level of decision-making** and by **purpose**.)*

| Category | Level / purpose | Users | Time horizon | Data | Example |
|---|---|---|---|---|---|
| **Strategic BI** | Long-term direction | Top executives (CEO, board) | Months to years | Summarized, internal + external | Market share trends, 5-year growth plan, balanced scorecard |
| **Tactical BI** | Mid-term plans and resource decisions | Middle managers, department heads | Weeks to months | Departmental, summarized/detailed | Quarterly sales vs target, campaign performance, budget variance |
| **Operational BI** | Day-to-day operations | Supervisors, front-line staff | Real time to daily | Detailed, current | Today's orders, stock levels, service queue |
| **Analytical BI** | Deep analysis and discovery | Analysts, data scientists | Flexible | Large historical data | Customer segmentation, market basket, forecasting |
| **Collaborative BI** | Sharing and joint decision-making | Teams, cross-functional groups | Any | Shared insights | Shared dashboards with comments, Teams/Slack integration |

## 1.5.1 Strategic BI
Supports **top-management decisions** about the **organization's long-term direction**: expansion, mergers, new markets, investments. Uses **scorecards, executive dashboards, trend analysis, scenario planning**. *Tools:* Power BI executive dashboards, SAP BusinessObjects, Oracle Analytics.

## 1.5.2 Tactical BI
Helps **middle managers** turn strategy into **plans for departments/projects**: budgeting, resource allocation, campaign evaluation. Uses **periodic dashboards, KPI tracking, variance analysis**.

## 1.5.3 Operational BI
Supports **daily operations** with **detailed, current, often real-time** data; triggers alerts and actions. *Example:* Hospital bed availability dashboard; stock reorder alerts. *Tools:* SSRS, Grafana, Power BI with DirectQuery.

## 1.5.4 Analytical BI
**Advanced, exploratory** analysis for discovering patterns and insights: **OLAP, data mining, statistical modeling, predictive analytics**. Used by analysts/data scientists. *Tools:* Python, R, SAS, Tableau, SSAS.

## 1.5.5 Collaborative BI
Combines BI with **collaboration tools** so teams can **share, annotate, discuss, and jointly decide** on insights (comments on dashboards, shared workspaces, Teams/Slack notifications, social BI). *Tools:* Power BI + Microsoft Teams, Tableau comments, Qlik collaboration, Slack integrations. **Benefit:** better communication, collective intelligence, faster consensus.

---

# 1.6 BI Architecture and Framework

## 1.6.1 Meaning of BI Architecture
**BI architecture** is the **overall design/structure** that defines how data flows from sources to users: the **components (layers), technologies, standards, and relationships** needed to deliver BI. It acts as a **blueprint** for building a scalable, secure, high-performing BI environment.

## 1.6.2 Components of BI Architecture

```
┌────────────────────────────────────────────────────────────────┐
│ 5. PRESENTATION LAYER   Dashboards, reports, scorecards, mobile  │
├────────────────────────────────────────────────────────────────┤
│ 4. DATA ANALYSIS LAYER  OLAP, data mining, predictive, queries   │
├────────────────────────────────────────────────────────────────┤
│ 3. DATA STORAGE LAYER   Staging, Data Warehouse, Marts, Lake     │
├────────────────────────────────────────────────────────────────┤
│ 2. DATA INTEGRATION     ETL / ELT, cleaning, transformation      │
├────────────────────────────────────────────────────────────────┤
│ 1. DATA SOURCES         ERP, CRM, POS, files, web, IoT, social   │
└────────────────────────────────────────────────────────────────┘
 Cross-cutting:  Metadata | Security | Governance | Administration
```

## 1.6.3 Data Sources
Origin of data.
- **Internal:** ERP (SAP, Odoo), CRM (Salesforce), POS, accounting (Tally), HR systems, operational DBs (MySQL, SQL Server, Oracle), Excel/CSV files
- **External:** market research, government/open data, social media, competitor data, web analytics, weather
- **Types:** structured, semi-structured (JSON, XML), unstructured (emails, images, text)
- **Modes:** batch, real-time (IoT, streams)

## 1.6.4 Data Integration Layer
Collects, **cleans, transforms, and loads** data into storage (**ETL/ELT**).
- Extraction → cleaning (duplicates, nulls) → transformation (standardize, aggregate, derive) → loading; **staging area**; **data quality** checks; **metadata**.
- **Tools:** SSIS, Informatica, Talend, Pentaho, Apache NiFi, Azure Data Factory, Fivetran, Power Query.

## 1.6.5 Data Storage Layer
Stores **integrated, historical, subject-oriented** data.
- **Staging area** (temporary), **ODS** (current operational data), **Enterprise Data Warehouse**, **Data Marts** (department subsets), **Data Lake/Lakehouse** (raw and varied data), **metadata repository**.
- **Tools:** SQL Server, Oracle, Teradata, Snowflake, BigQuery, Redshift, Azure Synapse, Databricks.

## 1.6.6 Data Analysis Layer
Processes data to produce insight.
- **OLAP** (slice, dice, drill, roll-up), **ad hoc querying (SQL)**, **statistical analysis**, **data mining and machine learning**, **predictive models**, **KPI calculation**, **semantic layer** (business-friendly model).
- **Tools:** SSAS, Essbase, Power BI model/DAX, Python, R, SAS, WEKA, RapidMiner.

## 1.6.7 Presentation Layer
The **user-facing layer** that delivers insights.
- **Dashboards, reports, scorecards, visualizations, alerts, search/Q&A, mobile apps, embedded analytics.**
- **Tools:** Power BI, Tableau, Qlik Sense, Looker, SAP BusinessObjects, Oracle Analytics, Excel.

## 1.6.8 BI Architecture Workflow

```
Data Sources → Extract → Staging → Clean/Transform → Load → Data Warehouse/Marts
      → OLAP/Semantic Model → Analysis (queries, mining) → Dashboards/Reports
            → Users → Decisions → Actions → (new data generated) → back to sources
```

1. Data is **generated** in operational systems.
2. **Extracted** to staging.
3. **Cleaned and transformed**.
4. **Loaded** into the warehouse/marts.
5. **Modeled** (dimensions, facts, measures, cubes).
6. **Analyzed** (OLAP, mining, KPIs).
7. **Presented** through dashboards and reports.
8. **Used** for decisions and actions; **feedback** improves the system.

## 1.6.9 Types of BI Architecture

| Type | Description | Pros | Cons | Example |
|---|---|---|---|---|
| **Traditional / On-premise BI** | Servers and software hosted in the organization's own data center (DW + ETL + BI server) | Full control; data security in-house | High cost, slow scaling, maintenance | SQL Server + SSIS + SSAS + SSRS |
| **Cloud BI** | BI delivered as a service on the cloud (SaaS/PaaS) | Elastic scaling, lower upfront cost, fast setup, remote access | Internet dependency, data residency/security concerns, subscription costs | Power BI Service, Tableau Cloud, Looker, Snowflake |
| **Hybrid BI** | Mix of on-premise and cloud | Flexibility, gradual migration, sensitive data stays local | More complex management | On-prem DW + cloud dashboards via gateway |
| **Data Lake / Lakehouse Architecture** | Raw + structured data in a lake with warehouse-like features | Handles big/unstructured data, ML-friendly | Needs governance (avoid "data swamp") | Databricks, Microsoft Fabric |
| **Real-Time / Streaming Architecture** | Event streaming pipelines for instant analytics | Immediate insight | Complex, costly | Kafka + Spark + Grafana |
| **Embedded BI** | BI embedded inside other applications/portals | Seamless user experience | Customization effort | Power BI Embedded in a customer portal |
| **Mobile BI** | Designed for mobile delivery | Anywhere access | Screen/security limits | Power BI Mobile |

**Warehouse-based architecture approaches:**
- **Inmon (top-down / Corporate Information Factory):** build a normalized **enterprise data warehouse first**, then dependent data marts.
- **Kimball (bottom-up / dimensional):** build **dimensional data marts first** (star schemas with **conformed dimensions**), which together form the warehouse (**bus architecture**).
- **Hybrid:** combination of both.

**Framework note:** A **BI framework** = architecture + **process** (lifecycle) + **governance** + **people/roles** + **tools** + **metrics**, giving a structured way to plan and run BI.

---

# 1.7 BI Tools and Technologies

## 1.7.1 Introduction to BI Tools
**BI tools** are software applications used to **collect, process, analyze, and visualize data**. They range from spreadsheets to enterprise platforms. **Selection factors:** cost, ease of use, scalability, integration, security, support, cloud vs on-premise, and user skills.

**Gartner/Forrester view:** modern BI tools are called **"Analytics and BI platforms"** and are grouped as **Leaders, Challengers, Visionaries, Niche players**. (Check the latest rankings; positions change yearly.)

## 1.7.2 Tableau
- **What:** Leading **visual analytics** platform (owned by Salesforce); drag-and-drop dashboards.
- **Products:** Desktop, Server, Cloud, Public (free, public data), Prep (data prep), Mobile.
- **Strengths:** best-in-class visualization and exploration, strong community, handles large data (Hyper engine), maps, calculations (LOD).
- **Limitations:** high cost; weaker data modeling/prep than some rivals.
- **Use:** exploratory analysis, executive dashboards, data storytelling.

## 1.7.3 Microsoft Power BI
- **What:** Microsoft's **self-service BI and analytics platform**.
- **Components:** Desktop (authoring, free), Service (cloud), Mobile, Gateway, Report Builder, Embedded.
- **Strengths:** low cost, Power Query (ETL), data modeling + **DAX**, Excel/Teams/Azure integration, AI features (Q&A, Copilot), frequent updates.
- **Limitations:** Desktop is Windows-only; DAX learning curve; size limits in lower licenses.
- **Use:** business dashboards, enterprise reporting, Microsoft-centered organizations.

## 1.7.4 Qlik Sense
- **What:** Self-service analytics with a unique **associative engine** (click a value → related data highlighted, unrelated greyed out).
- **Strengths:** free-form data exploration, in-memory speed, scripting for ETL, **Insight Advisor** (AI), embedded analytics.
- **Limitations:** higher cost; scripting learning curve; smaller community than Tableau/Power BI.
- **Use:** data discovery, finding hidden relationships. (Predecessor: **QlikView**.)

## 1.7.5 Looker
- **What:** **Google Cloud's BI platform** (Looker; plus the free **Looker Studio** for simple dashboards).
- **Key idea:** **LookML**, a modeling language that defines metrics once, giving a **governed semantic layer** ("single source of truth").
- **Strengths:** cloud-native, works with BigQuery/Snowflake/etc., strong governance, embedded analytics.
- **Limitations:** LookML needs developers; less drag-and-drop freedom; Google-centric.
- **Use:** data-driven digital companies, embedded dashboards for customers.

## 1.7.6 SAP BusinessObjects
- **What:** Enterprise BI suite from **SAP** (acquired Business Objects in 2007).
- **Components:** **Web Intelligence (ad hoc reports), Crystal Reports (pixel-perfect), Lumira/Analysis for Office, Universe (semantic layer), BI Launch Pad.** SAP also offers **SAP Analytics Cloud**.
- **Strengths:** deep SAP ERP integration, strong enterprise reporting and governance.
- **Limitations:** complex, costly, older interface compared with newer self-service tools.
- **Use:** large enterprises on SAP, formal/standardized reporting.

## 1.7.7 Oracle Analytics
- **What:** Oracle's analytics platform (**Oracle Analytics Cloud/Server**, evolved from **OBIEE**, Oracle BI Enterprise Edition).
- **Strengths:** integration with **Oracle databases, Fusion/ERP**, augmented analytics (auto-insights, NLP), enterprise semantic model, strong security.
- **Limitations:** best within Oracle ecosystem; licensing complexity.
- **Use:** Oracle-based enterprises; finance, supply chain, HR analytics.

## 1.7.8 Microsoft Excel
- **What:** The world's most-used **spreadsheet**; a "personal BI" tool.
- **BI features:** formulas, **PivotTables/PivotCharts**, charts, **Power Query** (ETL), **Power Pivot** (data model + DAX), slicers, sparklines, conditional formatting, **What-If analysis (Goal Seek, Scenarios, Solver)**, "Analyze Data" (AI insights).
- **Strengths:** familiar, cheap, flexible for small/medium data.
- **Limitations:** row limits, error-prone, poor governance and collaboration, not real-time.
- **Use:** ad hoc analysis, prototyping, finance, small business reporting.

## 1.7.9 Features and Applications of BI Tools

**Common features:** data connectivity, data prep/modeling, reports and dashboards, visualization library, drill-down/filter/slicers, OLAP, scheduling and alerts, collaboration/sharing, mobile access, security (RLS), AI/NLP assistance, embedding.

**Quick comparison**

| Tool | Best at | Typical user | Cost level | Notable feature |
|---|---|---|---|---|
| **Tableau** | Visual exploration | Analysts, design-focused teams | High | Beautiful, flexible visuals |
| **Power BI** | All-round, value for money | Business users, Microsoft shops | Low-medium | Power Query + DAX |
| **Qlik Sense** | Data discovery | Analysts | Medium-high | Associative engine |
| **Looker** | Governed metrics, cloud | Data teams, product companies | Medium-high | LookML semantic layer |
| **SAP BusinessObjects** | Enterprise reporting | Large SAP enterprises | High | Crystal Reports, Universe |
| **Oracle Analytics** | Oracle ecosystem | Oracle enterprises | High | Auto-insights, OBIEE heritage |
| **Excel** | Quick, small-scale analysis | Everyone | Low | PivotTables, formulas |

**Applications:** sales/finance/HR dashboards, KPI monitoring, forecasting, customer analytics, supply-chain and inventory analysis, executive reporting, risk and fraud monitoring, regulatory reporting, marketing analytics.

---

# 1.8 BI Process and Working Mechanism

```
 1 Collect → 2 Integrate → 3 Clean → 4 Store → 5 Process → 6 Analyze
                                                               │
 9 Decide ← 8 Distribute ← 7 Visualize ←──────────────────────┘
        └──────── actions produce new data → back to step 1 ────────┘
```

| # | Step | What happens | ShopEasy example | Tools |
|---|---|---|---|---|
| **1.8.1** | **Data Collection** | Gather data from internal/external sources (databases, files, APIs, sensors, web) | Daily sales from POS, stock from Excel, website visits | POS/ERP, APIs, Google Analytics, forms |
| **1.8.2** | **Data Integration** | Combine data from multiple sources into one consistent structure; resolve conflicts | Merge sales + inventory + customer data using ProductID/CustomerID | SSIS, Talend, Informatica, Power Query |
| **1.8.3** | **Data Cleaning** | Remove duplicates, fix errors/nulls/formats, standardize, validate | "KTM" and "Kathmandu" unified; negative quantity corrected | OpenRefine, Power Query, Python pandas |
| **1.8.4** | **Data Storage** | Load into data warehouse/marts/lake with proper schema and metadata | Star schema: `Fact_Sales` + Product, Branch, Customer, Date | SQL Server, Snowflake, BigQuery |
| **1.8.5** | **Data Processing** | Aggregate, calculate measures/KPIs, build cubes, index, optimize | Compute Total Sales, Profit %, YoY growth; pre-aggregate by month | SQL, SSAS, DAX, Spark |
| **1.8.6** | **Data Analysis** | Query, OLAP, statistics, mining, forecasting to find patterns/insight | Market basket finds phone + cover bought together; forecast December demand | SQL, OLAP, Python/R, WEKA |
| **1.8.7** | **Data Visualization** | Present results visually: charts, dashboards, maps, scorecards | Sales dashboard with trend line, branch map, KPI cards | Power BI, Tableau, Excel |
| **1.8.8** | **Information Distribution** | Deliver insights to the right people at the right time (scheduling, alerts, sharing) | Morning email report; Teams alert for low stock; mobile dashboard | Power BI Service, Tableau Server, email, Teams |
| **1.8.9** | **Decision-Making** | Managers interpret insights, choose and implement actions; measure outcomes | Offer weekend accessory discount; reorder stock; track results | Dashboards, what-if, scorecards, Power Automate |

**Working mechanism in one line:** *Collect → integrate → clean → store → process → analyze → visualize → distribute → decide, then **monitor results** (feedback) and repeat.*

---

# 1.9 Advantages of BI

| Advantage | Explanation | Example |
|---|---|---|
| **Better Decision-Making** | Timely, accurate, fact-based information reduces guesswork | Choosing which products to stock using sales data |
| **Improved Productivity** | Automated reporting frees staff for analysis; faster information access | Analysts save 2 days/week not building Excel reports |
| **Increased Efficiency** | Streamlines processes; finds bottlenecks and waste | Optimizing delivery routes |
| **Cost Reduction** | Identifies waste, lowers inventory and operating costs, prevents fraud losses | Reduce overstock; detect duplicate payments |
| **Improved Customer Satisfaction** | Understand needs, personalize service, resolve issues faster | Targeted offers; fewer stock-outs |
| **Competitive Advantage** | Faster response to market changes; unique insights | Dynamic pricing based on demand |
| **Better Forecasting** | Predict demand, sales, and trends from history | Forecast festival-season demand |
| **Improved Business Performance** | KPI tracking and accountability improve profit, growth, and quality | Branch performance transparency |

Others: single version of truth, better collaboration, early risk detection, regulatory compliance support.

---

# 1.10 Disadvantages and Limitations of BI

| Limitation | Explanation | Mitigation |
|---|---|---|
| **High Implementation Cost** | Software licenses, hardware/cloud, consultants, training, maintenance | Phased rollout, cloud/open-source, ROI analysis |
| **Data Quality Problems** | Incomplete, inconsistent, or wrong data gives wrong insights ("GIGO") | Data cleansing, governance, validation |
| **Security and Privacy Risks** | Central data store attractive to attackers; sensitive/personal data exposure | RLS, encryption, access control, compliance |
| **Technical Complexity** | Complex architecture, ETL, modeling, many tools; needs skilled staff | Training, consultants, simpler self-service tools |
| **Employee Training Requirements** | Users need skills to use tools and interpret data; time and cost | Role-based training, BI champions |
| **Integration Challenges** | Legacy systems, different formats, silos make integration hard | ETL/API tools, standards, MDM |
| **Dependence on Data** | Insights are only as good as available data; may ignore qualitative factors, intuition, context; risk of over-reliance or misinterpretation | Combine data with expert judgment; validate insights |

Others: resistance to change, user adoption problems, scope creep, information overload, vendor lock-in, long payback.

---

# 1.11 Business Intelligence vs Related Concepts

## BI vs Business Analytics (BA)
| Basis | Business Intelligence | Business Analytics |
|---|---|---|
| **Focus** | **Descriptive**: what happened and what is happening | **Predictive and prescriptive**: what will happen and what to do |
| **Time** | Past and present | Future-oriented |
| **Methods** | Reporting, dashboards, OLAP, KPIs | Statistical modeling, data mining, ML, optimization |
| **Users** | Business managers and general users | Analysts, statisticians, data scientists |
| **Data** | Mostly structured, from warehouse | Structured + unstructured, broader |
| **Question** | "What happened?" | "Why? What next? What should we do?" |
| **Tools** | Power BI, Tableau, SSRS | R, Python, SAS, SPSS |
*(In practice they overlap; BA is often viewed as an advanced extension of BI.)*

## BI vs Data Analytics
| Basis | BI | Data Analytics |
|---|---|---|
| **Scope** | Broad **business-wide system** (data → decision), with infrastructure | Process of **examining data to draw conclusions** |
| **Goal** | Monitor performance and support decisions | Discover insights and answer specific questions |
| **Nature** | Ongoing, structured, standardized reporting | Often project-based, exploratory |
| **Data** | Mostly historical, structured | Structured and unstructured |
| **Approach** | Dashboards, KPIs, reports | Cleaning, statistical analysis, modeling |
| **Users** | Managers/business users | Analysts |

## BI vs Data Science
| Basis | BI | Data Science |
|---|---|---|
| **Goal** | Describe/diagnose business performance | Predict and discover new patterns; build models and algorithms |
| **Techniques** | Reporting, OLAP, dashboards | Machine learning, deep learning, statistics, programming |
| **Data** | Mostly structured | Structured, unstructured, big data |
| **Skills** | Business and BI tools, SQL | Programming (Python/R), math, ML, domain knowledge |
| **Output** | Dashboards, reports | Predictive models, algorithms, insights |
| **Time focus** | Past/present | Future |
| **Tools** | Power BI, Tableau | Python, R, TensorFlow, Spark |

## BI vs Artificial Intelligence (AI)
| Basis | BI | AI |
|---|---|---|
| **Purpose** | Provide information to **help humans decide** | Build systems that **mimic human intelligence** and may decide/act on their own |
| **Decision role** | Human-in-the-loop | Can be autonomous (e.g., recommendation, self-driving) |
| **Method** | Data analysis and visualization | ML, deep learning, NLP, computer vision |
| **Data** | Mainly structured historical | Large, varied, often unstructured |
| **Learning** | Does not learn by itself | **Learns and improves** from data |
| **Example** | Sales dashboard | Chatbot, fraud-detection model, image recognition |
*Trend: AI is being embedded in BI (augmented analytics, Copilot).*

## BI vs Decision Support System (DSS)
| Basis | BI | DSS |
|---|---|---|
| **Scope** | Enterprise-wide, many users, broad analytics | Supports **specific, often semi-structured/unstructured decisions** |
| **Focus** | Data integration, reporting, dashboards | Models, simulations, what-if for particular decisions |
| **Data/model** | Data-driven (warehouse) | **Model-driven** (and data-driven, knowledge-driven) |
| **Users** | All management levels | Mostly middle/senior managers |
| **Origin** | 1990s, evolved from DSS/EIS | 1960s-70s |
| **Example** | Sales dashboard | Production-planning optimizer, loan-approval support system |
*(BI can be viewed as a modern, data-driven evolution of DSS.)*

## BI vs Traditional Reporting
| Basis | BI | Traditional Reporting |
|---|---|---|
| **Nature** | Interactive, exploratory | Static, fixed format |
| **Data source** | Integrated from many sources (warehouse) | Single system/spreadsheet |
| **Data timing** | Real-time/near real-time or scheduled | Periodic (weekly/monthly) |
| **User interaction** | Drill-down, filters, self-service | Read-only |
| **Insight** | Patterns, trends, predictions | Mostly raw figures/summaries |
| **Creation** | Self-service or IT with tools | IT-dependent, long turnaround |
| **Visualization** | Rich charts, dashboards | Tables, text |
| **Value** | Supports decisions | Records what happened |

### Master Comparison Snapshot
| Concept | Core question | Orientation |
|---|---|---|
| **Traditional reporting** | What are the numbers? | Past, static |
| **BI** | What happened and why? | Past/present, interactive |
| **Data analytics** | What does the data say? | Exploratory |
| **Business analytics** | What will happen / what to do? | Future, decision-focused |
| **Data science** | What patterns/models can we build? | Predictive, algorithmic |
| **AI** | Can machines learn and act? | Autonomous, learning |
| **DSS** | How to decide in this specific situation? | Model-based support |

---

# 1.12 Applications of BI in Different Industries

## Banking and Finance
- **Fraud detection** (anomaly detection on transactions)
- **Credit scoring and risk analysis**, loan default prediction
- **Customer segmentation** and cross-selling
- **Profitability analysis** (customer/product/branch), regulatory reporting
- **ATM/branch performance** and cash optimization
- *Tools:* SAS, Teradata, Cognos, Power BI

## Healthcare
- **Patient data analysis**, outcomes, readmission prediction
- **Resource and bed management**, staff scheduling
- **Disease outbreak tracking**, public health analytics
- **Cost and billing analysis**, medicine inventory
- **Hospital KPIs:** wait time, length of stay, infection rates
- *Tools:* Tableau, Power BI, R. *Note:* privacy of patient data is essential.

## Education
- **Student performance analysis**, dropout and at-risk prediction
- **Admissions and enrollment trends**
- **Attendance and result dashboards**, course/teacher evaluation
- **Resource planning** (classrooms, budgets), alumni and placement analysis
- *Tools:* Power BI, Excel, Tableau. *(E.g., a college analyzes semester-wise pass rates by subject.)*

## Retail and E-commerce
- **Sales and inventory analysis**, demand forecasting
- **Market basket analysis**, product recommendations
- **Customer segmentation (RFM)**, churn and loyalty analysis
- **Pricing and promotion optimization**, campaign ROI
- **Clickstream/funnel analysis** (cart abandonment) in e-commerce
- *Tools:* Power BI, Tableau, Google Analytics, BigQuery, Looker Studio

## Manufacturing
- **Production efficiency (OEE)** and downtime analysis
- **Quality control** (defect rate, SPC), predictive maintenance
- **Supply chain and inventory optimization**, supplier performance
- **Cost analysis and capacity planning**
- *Tools:* SAP, Qlik, Power BI, Databricks

## Telecommunications
- **Churn prediction** and retention
- **Network performance and fault monitoring**
- **Usage patterns, tariff/plan optimization**, customer segmentation
- **Fraud detection** (SIM, subscription fraud), revenue assurance
- *Tools:* SAS, Teradata, Tableau, Hadoop/Spark

## Hospitality and Tourism
- **Occupancy and room-rate (RevPAR) analysis**, **dynamic pricing**
- **Guest preference and feedback/sentiment analysis**
- **Booking trends and seasonality**, forecasting arrivals
- **Marketing and channel (OTA) performance**, menu/food-cost analysis
- *Tools:* Power BI, Tableau, Excel, Google Analytics

## Government and Public Administration
- **Budget and expenditure monitoring**, tax collection and **evasion detection**
- **Public service performance dashboards**, citizen feedback
- **Census and demographic analysis**, urban planning
- **Crime analysis/public safety**, disaster management, health and education statistics
- **Transparency and open data** portals
- *Tools:* Power BI, Tableau, QGIS (GIS), Excel

### Industry Summary Table
| Industry | Key BI use | Typical KPI |
|---|---|---|
| Banking/Finance | Fraud, risk, segmentation | NPA ratio, fraud loss, CLV |
| Healthcare | Patient outcomes, resources | Bed occupancy, readmission rate |
| Education | Student performance | Pass rate, dropout rate |
| Retail/E-commerce | Sales, inventory, recommendation | Sales growth, stock turnover, conversion |
| Manufacturing | Production, quality | OEE, defect rate |
| Telecom | Churn, network | Churn rate, ARPU, call drop rate |
| Hospitality/Tourism | Pricing, occupancy | Occupancy %, RevPAR, ADR |
| Government | Budget, service delivery | Revenue collection, service turnaround |

---

# Quick Revision Sheet

**BI** = technologies + processes to turn raw data into insight for better decisions. **Evolution:** Devens (1865) → Luhn (1958) → MIS/DSS/EIS → Data warehouse → Dresner coins "BI" (1989) → OLAP (1993) → Self-service (2010s) → AI/augmented (2020s).

**Components:** Data sources → Integration (ETL) → Storage (DW/marts/lake) → Analysis (OLAP/mining) → Presentation (dashboards/reports) + governance/security.

**Types:** Descriptive (what), Diagnostic (why), Predictive (what will), Prescriptive (what should we do), Real-time, Self-service, Mobile.

**Categories:** Strategic (top mgmt, long term) · Tactical (middle mgmt) · Operational (daily) · Analytical (deep analysis) · Collaborative (shared).

**Architecture layers:** Sources → Integration → Storage → Analysis → Presentation. **Types:** On-premise, Cloud, Hybrid, Lakehouse, Real-time, Embedded, Mobile. **Approaches:** Inmon (top-down), Kimball (bottom-up).

**Process (9 steps):** Collect → Integrate → Clean → Store → Process → Analyze → Visualize → Distribute → Decide.

**Tools:** Tableau, Power BI, Qlik Sense, Looker, SAP BusinessObjects, Oracle Analytics, Excel.

**BI vs:** BA (BI = descriptive; BA = predictive/prescriptive) · Data analytics (broader system vs process) · Data science (reports vs models) · AI (assist vs learn/act) · DSS (enterprise data-driven vs specific model-driven) · Traditional reporting (static vs interactive).

**Possible exam questions**
1. Define BI. Explain its characteristics, objectives, and components.
2. Trace the evolution/history of BI.
3. Explain the role/importance of BI in decision-making, strategic planning, and performance measurement.
4. Explain the types of BI (descriptive, diagnostic, predictive, prescriptive) with examples.
5. Explain the categories of BI (strategic, tactical, operational, analytical, collaborative).
6. Explain BI architecture with a diagram; describe each layer.
7. Explain the BI process/working mechanism step by step.
8. Describe any four BI tools with features, strengths, and limitations.
9. Differentiate BI from business analytics / data science / AI / DSS / traditional reporting.
10. Discuss advantages and limitations of BI.
11. Explain applications of BI in banking, healthcare, retail, education, or manufacturing.

---
*End of Unit 1 notes.*
