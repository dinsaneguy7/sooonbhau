# UNIT 5: BI TOOLS AND TECHNOLOGIES — Complete Notes

> Business Intelligence | BIM | Tribhuvan University
> Covers every topic in the unit outline (5.1 → 5.8) **plus** a complete end-to-end map of BI tools, from OLTP to post-decision monitoring.

---

## Table of Contents

- [PART 0: The Complete BI Tool Map (OLTP → Decision → Post-Decision)](#part-0-the-complete-bi-tool-map)
- [5.1 Introduction to BI Tools and Technologies](#51-introduction-to-bi-tools-and-technologies)
- [5.2 Categories of BI Tools](#52-categories-of-bi-tools)
- [5.3 Tableau](#53-tableau)
- [5.4 Microsoft Power BI](#54-microsoft-power-bi)
- [5.5 OLAP](#55-olap-online-analytical-processing)
- [5.6 BI Reporting and Analysis](#56-bi-reporting-and-analysis)
- [5.7 BI Tools Comparison](#57-bi-tools-comparison)
- [5.8 Practical Implementation of BI Tools](#58-practical-implementation-of-bi-tools)
- [Quick Revision Sheet](#quick-revision-sheet)

---

# PART 0: The Complete BI Tool Map

> This part answers: **"Which tool is used at which step, and which tools do many steps at once?"**
> Product names and features change often; the *categories and roles* are what matter for exams.

## 0.1 The Big Picture: Data Journey from OLTP to Post-Decision

```
 ┌────────┐  ┌────────┐  ┌───────┐  ┌─────────┐  ┌──────────┐  ┌─────────┐
 │ 1.OLTP │→ │2.INGEST│→ │3.CLEAN│→ │4.STORE  │→ │5.MODEL / │→ │6.ANALYZE│
 │ SOURCE │  │ETL/ELT │  │PREP   │  │DW/LAKE  │  │OLAP/SEM. │  │& CALC   │
 └────────┘  └────────┘  └───────┘  └─────────┘  └──────────┘  └────┬────┘
                                                                     ▼
 ┌────────────┐  ┌─────────┐  ┌─────────┐  ┌────────┐  ┌───────────────────┐
 │10.MONITOR /│← │9.ACT    │← │8.DECIDE │← │7.DELIVER│← │ 6b. VISUALIZE /   │
 │ FEEDBACK   │  │(post-   │  │         │  │& SHARE  │  │ REPORT / DESCRIBE │
 │(post-dec.) │  │decision)│  │         │  │         │  │                   │
 └─────┬──────┘  └─────────┘  └─────────┘  └────────┘  └───────────────────┘
       └────────────── feeds new data back to OLTP (closed loop) ───────────┘
```

## 0.2 Running Example (follow it through every stage)

> **"ShopEasy"**, a retail chain. A customer buys a laptop for Rs. 80,000 at the billing counter.
> The sale becomes a row in a database → flows to the warehouse → appears in a dashboard → the manager notices laptop sales are falling in one branch → decides to give a discount → afterwards the team monitors whether sales recover.

---

## 0.3 Stage-by-Stage: Purpose, Example, Tools

### STAGE 1: OLTP / Source Systems (where data is born)

**What:** Operational systems that record day-to-day transactions (INSERT/UPDATE/DELETE, fast, normalized).

**ShopEasy example:** The POS system saves `Sale_ID=1001, Product=Laptop, Qty=1, Amount=80000, Branch=Biratnagar, Date=2026-12-01`.

| Source type | Tools / examples |
|---|---|
| **Relational DB (OLTP)** | MySQL, PostgreSQL, Oracle Database, Microsoft SQL Server, MariaDB, IBM Db2 |
| **NoSQL DB** | MongoDB, Cassandra, Redis, Firebase |
| **ERP** | SAP ERP/S4HANA, Oracle ERP, Microsoft Dynamics 365, Odoo, ERPNext |
| **CRM** | Salesforce, HubSpot, Zoho CRM, Dynamics CRM |
| **POS / Retail / Banking** | Odoo POS, Square, core banking systems, ATM switch |
| **Files / Spreadsheets** | Excel, CSV, Google Sheets, text/XML/JSON files |
| **Web / App / Social** | Google Analytics, Facebook/Meta Ads, website logs, mobile app events, REST APIs |
| **IoT / Streaming** | Sensors, Apache Kafka, MQTT, Azure Event Hubs |

---

### STAGE 2: Data Ingestion / Integration (ETL / ELT)

**What:** Extract data from sources, move it to a central place (Extract → Transform → Load, or Extract → Load → Transform).

**ShopEasy example:** Every night at 2 AM, a job copies all new sales rows from the POS database into the staging area.

| Category | Tools |
|---|---|
| **Enterprise ETL** | Informatica PowerCenter/IDMC, IBM DataStage, Oracle Data Integrator, SAP Data Services |
| **Microsoft** | **SSIS**, Azure Data Factory, **Power Query**, Microsoft Fabric Data Factory |
| **Open source** | Talend Open Studio, Pentaho Data Integration (Kettle), **Apache NiFi**, Apache Airflow (orchestration), Airbyte, Apache Spark |
| **Cloud / managed ELT** | Fivetran, Stitch, AWS Glue, Google Cloud Dataflow, Matillion |
| **Streaming / real-time** | Apache Kafka, Apache Flink, Spark Streaming, Debezium (CDC) |
| **Code-based** | Python (pandas, SQLAlchemy), SQL scripts |
| **Self-service prep** | Tableau Prep, Alteryx Designer, Power BI Dataflows |

---

### STAGE 3: Data Cleaning / Preparation / Quality

**What:** Fix missing values, duplicates, inconsistent formats; standardize and validate.

**ShopEasy example:** "Biratnagar", "BIRATNAGAR", and "Biratngr" are standardized to "Biratnagar"; a negative quantity is flagged.

| Category | Tools |
|---|---|
| **Interactive cleaning** | **OpenRefine**, Power Query, Tableau Prep, Alteryx, Trifacta/Designer Cloud |
| **Data quality & profiling** | Talend Data Quality, Informatica Data Quality, Great Expectations, Deequ, Ataccama |
| **Code-based** | Python **pandas**, R **dplyr/tidyr**, SQL |
| **Spreadsheet** | Excel (Remove Duplicates, Text-to-Columns, Flash Fill, Find & Replace) |
| **Master data / governance** | Informatica MDM, Profisee, Collibra |

---

### STAGE 4: Data Storage (Staging, ODS, Warehouse, Data Mart, Lake, Lakehouse)

**What:** Store integrated, historical data for analysis.

**ShopEasy example:** Cleaned sales data goes into a **Sales Fact table** with **Date, Product, Branch, Customer dimension tables** in the warehouse.

| Storage type | Tools |
|---|---|
| **Staging / ODS** | SQL Server, PostgreSQL, Oracle (temporary landing area) |
| **Cloud data warehouse** | **Snowflake**, **Google BigQuery**, **Amazon Redshift**, **Azure Synapse Analytics**, Databricks SQL |
| **Enterprise/on-prem DW** | **Teradata**, Oracle Exadata, IBM Db2 Warehouse, SAP HANA/BW, Microsoft SQL Server |
| **Data lake** | Hadoop HDFS, **Amazon S3**, Azure Data Lake Storage (ADLS), Google Cloud Storage |
| **Lakehouse** | **Databricks (Delta Lake)**, Apache Iceberg, Apache Hudi, **Microsoft Fabric (OneLake)** |
| **Data marts** | Departmental schemas in any DW |
| **Metadata / catalog** | Microsoft Purview, Collibra, Alation, Apache Atlas, AWS Glue Data Catalog |

---

### STAGE 5: Data Modeling and OLAP / Semantic Layer

**What:** Organize data into **facts, dimensions, relationships, hierarchies, and measures** so business users can analyze it easily. Pre-aggregate it into **OLAP cubes** for speed.

**ShopEasy example:** A cube with dimensions *Time × Product × Branch* and measure *Sales Amount*, so a manager can drill from Year → Month → Day.

| Category | Tools |
|---|---|
| **Cube / OLAP engines** | **SQL Server Analysis Services (SSAS)** (Multidimensional and Tabular), Oracle Essbase, IBM Cognos TM1, SAP BW, Apache Kylin, Mondrian |
| **Real-time OLAP** | Apache Druid, ClickHouse, Apache Pinot |
| **BI built-in semantic models** | **Power BI data model** (VertiPaq engine), Tableau data model/relationships, **Looker (LookML)**, Qlik associative model, MicroStrategy schema |
| **Transformation-as-code** | **dbt** (data build tool) |
| **Modeling/diagram tools** | ER/Studio, erwin, MySQL Workbench, draw.io, dbdiagram.io |

---

### STAGE 6: Analysis, Calculation, and Advanced Analytics

**What:** Compute numbers, KPIs, statistics, forecasts, and models.

**ShopEasy example:** Calculate *Total Sales*, *Profit %*, *Year-over-Year Growth*; forecast next month's sales; cluster customers; predict who will churn.

| Task | Tools |
|---|---|
| **Query & calculation (numbers)** | **SQL** (any database), **Excel formulas/PivotTables**, **DAX** (Power BI), **Tableau calculated fields**, Google Sheets |
| **Statistics** | R, Python (SciPy, statsmodels), SPSS, Stata, Minitab, **SAS** |
| **Data mining (GUI)** | **WEKA, RapidMiner, KNIME, Orange**, SAS Enterprise Miner, IBM SPSS Modeler |
| **Machine learning / predictive** | Python (**scikit-learn, TensorFlow, PyTorch, XGBoost**), R (caret), Azure ML, Amazon SageMaker, Google Vertex AI, DataRobot, H2O.ai |
| **Big data processing** | Apache Spark, Hadoop, Databricks |
| **Notebooks** | Jupyter, Google Colab, Databricks Notebooks, RStudio |
| **Forecasting / optimization** | Excel Forecast Sheet / Solver, Prophet, Tableau forecasting, Power BI forecast line |

**Four kinds of analytics (with examples and tools):**

| Type | Question | ShopEasy example | Tools |
|---|---|---|---|
| **Descriptive** | What happened? | Laptop sales fell 20% in November | SQL, Excel, Power BI, Tableau |
| **Diagnostic** | Why did it happen? | A competitor opened nearby; stock-outs | Drill-down, Power BI Decomposition Tree / Key Influencers, Tableau Explain Data, correlation |
| **Predictive** | What will happen? | Expect another 10% drop next month | Python/R, SAS, Azure ML, forecasting, Weka, RapidMiner |
| **Prescriptive** | What should we do? | Offer 10% discount + festival bundle | Excel Solver, optimization, simulation, what-if, Anaplan, decision engines |

---

### STAGE 6b: Visualization, Reporting, and "Describing" the Numbers

This stage has **three separate jobs**. Different tools specialize in each.

#### (i) MAKING / CREATING charts, dashboards, and reports

| Category | Tools |
|---|---|
| **Self-service BI & dashboards** | **Power BI**, **Tableau**, **Qlik Sense/QlikView**, Looker, **Looker Studio**, Domo, Sisense, Zoho Analytics, ThoughtSpot, SAP Analytics Cloud, MicroStrategy, IBM Cognos Analytics, Oracle Analytics |
| **Open-source BI** | **Apache Superset**, **Metabase**, Redash, Grafana, Pentaho BI, BIRT |
| **Spreadsheets** | **Microsoft Excel** (charts, PivotCharts, Sparklines), Google Sheets |
| **Code-based charts** | Python (**Matplotlib, Seaborn, Plotly, Altair, Bokeh**), R (**ggplot2, Shiny**), JavaScript (**D3.js, Chart.js, Highcharts, ECharts**) |
| **Paginated/pixel-perfect reports** | **SSRS**, Power BI Report Builder, Crystal Reports, JasperReports, BIRT, Oracle BI Publisher |
| **Infographic/design** | Canva, Adobe Illustrator, Flourish, Datawrapper, Infogram |
| **Web app dashboards** | Streamlit, Dash (Plotly), Shiny, Grafana (real-time/monitoring) |

#### (ii) VIEWING charts (consumption: the end-user side)

| Where users view | Tools |
|---|---|
| **Web browser** | Power BI Service, Tableau Cloud/Server/Public, Looker Studio, Qlik Cloud, Superset/Metabase |
| **Desktop apps** | Power BI Desktop, Tableau Desktop/Reader, Excel |
| **Mobile apps** | Power BI Mobile, Tableau Mobile, Qlik Sense Mobile |
| **Inside other apps** | Microsoft Teams, SharePoint, Slack, email subscriptions, **embedded analytics** in a company portal (Power BI Embedded, Tableau Embedded) |
| **Print / PDF / PowerPoint** | Export to PDF, PPT, image; SSRS reports |
| **Wall displays / TV** | Grafana, Power BI TV mode, Tableau on large screens |

#### (iii) DESCRIBING / EXPLAINING charts, graphs, and numbers (in words)

Tools that turn visuals/data into **plain-language insight (narratives, Q&A, AI)**:

| Capability | Tools / feature examples |
|---|---|
| **Auto-generated text summary of visuals** | Power BI **Smart Narrative**; Power BI **Copilot**; Tableau **Pulse** and Tableau AI/Agent; Qlik Insight Advisor |
| **Natural-language query ("ask in English")** | Power BI **Q&A**; ThoughtSpot Search; Qlik Insight Advisor; Looker/Gemini conversational analytics |
| **"Why did this change?" (explain outliers/drivers)** | Tableau **Explain Data**; Power BI **Key Influencers** and **Decomposition Tree**; Excel **Analyze Data** |
| **Natural Language Generation (auto-written reports)** | Arria NLG, Narrative Science/Quill (now part of Salesforce), Automated Insights Wordsmith |
| **Annotations & tooltips** | Text boxes, titles, tooltips, data labels in every BI tool |
| **General AI assistants** | Claude, ChatGPT, Gemini: paste a table/chart and ask for explanation |
| **Data storytelling** | Tableau **Stories**, Power BI **bookmarks/Storytelling with PowerPoint**, PowerPoint |

> **ShopEasy example:** Power BI Smart Narrative automatically writes: *"Laptop sales decreased by 20% in Biratnagar compared to last month, driven mostly by the Dell category."* Tableau Explain Data points to the specific branch/product causing the dip.

---

### STAGE 7: Delivery, Sharing, and Distribution

**What:** Getting insights to the right people at the right time.

| Method | Tools |
|---|---|
| **Cloud publishing** | Power BI Service, Tableau Cloud/Server, Looker Studio, Qlik Cloud |
| **Scheduling / email subscriptions** | Power BI subscriptions, Tableau subscriptions, SSRS subscriptions |
| **Collaboration channels** | Microsoft Teams, Slack, SharePoint, Google Workspace |
| **Embedding** | Power BI Embedded, Tableau Embedded, Looker embed, iFrames |
| **Access control** | Row-Level Security, Azure AD / Entra ID, SSO |

---

### STAGE 8: DECISION-MAKING

**What:** Humans (managers) use insights to choose an action. Supported by **Decision Support Systems (DSS)**, scorecards, simulations, and planning tools.

| Support type | Tools |
|---|---|
| **Dashboards / Scorecards** | Power BI, Tableau, **Balanced Scorecard** tools, QuickScore |
| **What-if / scenario analysis** | Excel (Scenario Manager, Goal Seek, Data Tables), **Power BI What-If parameters**, Tableau Parameters |
| **Planning, budgeting, forecasting (EPM/CPM)** | **Anaplan**, Oracle EPM, SAP Analytics Cloud Planning, Workday Adaptive Planning, Board |
| **Optimization / simulation** | Excel Solver, AnyLogic, Python (PuLP, SciPy) |
| **Decision engines / rules** | IBM ODM, FICO Decision Management, business rules engines |
| **Collaboration & approvals** | Teams meetings, Power Automate approvals |

> **ShopEasy example:** The manager opens the dashboard, runs a what-if (10% vs 15% discount) and chooses **10% discount + bundle offer** for Biratnagar.

---

### STAGE 9: POST-DECISION: ACTION and Execution

**What:** Turn the decision into action: update systems, trigger workflows, notify people.

| Action type | Tools |
|---|---|
| **Workflow automation** | **Power Automate**, Zapier, Make, UiPath (RPA), Apache Airflow |
| **Write-back / data entry from dashboard** | **Power Apps**, Tableau Actions/Extensions, Salesforce Flow, Retool |
| **Update source systems** | ERP/CRM updates (SAP, Odoo, Salesforce), pricing system update, POS discount configuration |
| **Notifications & alerts** | Power BI **data alerts**, Tableau **alerts/Pulse**, Grafana alerts, email/SMS/WhatsApp, Slack/Teams bots |
| **Marketing execution** | Mailchimp, HubSpot, Google Ads, Meta Ads Manager |
| **Task/project follow-up** | Jira, Asana, Trello, Microsoft Planner |

> **ShopEasy example:** Power Automate updates the discount in the POS, emails the branch manager, and posts a Teams message.

---

### STAGE 10: POST-DECISION: MONITORING, Evaluation, and Feedback Loop

**What:** Measure whether the decision worked, monitor KPIs, detect problems, and feed results back into the system (**closed-loop BI**).

| Purpose | Tools |
|---|---|
| **KPI monitoring (before vs after)** | Power BI / Tableau dashboards, scorecards, Looker Studio |
| **Real-time monitoring & alerting** | **Grafana**, Power BI streaming datasets, Datadog, Splunk, Kibana (ELK) |
| **A/B testing / impact measurement** | Optimizely, VWO, Python/R (statistical tests), Excel |
| **ML model monitoring** | MLflow, Evidently AI, Azure ML monitoring |
| **Data pipeline monitoring** | Airflow UI, Monte Carlo, Datadog, ETL job logs |
| **Data governance, lineage, audit** | Microsoft Purview, Collibra, Alation |
| **Feedback / surveys** | Google Forms, SurveyMonkey, Qualtrics |
| **Feedback into OLTP** | New sales transactions become new OLTP rows, and the cycle begins again |

> **ShopEasy example:** A before-vs-after dashboard shows laptop sales recovered +12% after the discount; a Power BI alert fires if sales dip below target again. New sales flow back into the POS (OLTP), restarting the loop.

---

## 0.4 Master Summary Table: Task → Tools

| Task | Representative tools |
|---|---|
| **Store transactions (OLTP)** | MySQL, PostgreSQL, Oracle, SQL Server, MongoDB, ERP/CRM/POS |
| **Move data (ETL/ELT)** | Informatica, Talend, SSIS, Pentaho, NiFi, ADF, Fivetran, Airflow |
| **Clean data** | OpenRefine, Power Query, Tableau Prep, Alteryx, pandas |
| **Store for analytics** | Snowflake, BigQuery, Redshift, Synapse, Teradata, S3/ADLS, Databricks |
| **Model / OLAP** | SSAS, Essbase, Kylin, Power BI model, LookML, dbt |
| **Calculate numbers** | SQL, Excel formulas, DAX, Tableau calcs, Python, R |
| **Statistics & mining** | R, SAS, SPSS, Weka, RapidMiner, KNIME, Orange |
| **Predict (ML)** | scikit-learn, TensorFlow, Azure ML, SageMaker, Vertex AI |
| **MAKE charts** | Power BI, Tableau, Excel, Qlik, Looker Studio, Matplotlib, ggplot2, Plotly |
| **VIEW charts** | Power BI Service/Mobile, Tableau Cloud/Server/Reader, browser, Teams, PDF |
| **DESCRIBE charts/numbers** | Smart Narratives, Copilot, Tableau Pulse/Explain Data, Q&A, NLG, AI assistants |
| **Paginated reports** | SSRS, Report Builder, Crystal Reports, JasperReports |
| **Plan / what-if / decide** | Excel Solver/Scenarios, Anaplan, SAC Planning, Power BI What-If |
| **Act / automate** | Power Automate, Power Apps, Zapier, UiPath |
| **Alert & monitor** | Power BI alerts, Tableau Pulse, Grafana, Datadog |
| **Govern & audit** | Purview, Collibra, Alation |

---

## 0.5 Tools That Intersect: One Tool, Many Jobs

Legend: **●** = strong capability **◐** = partial/basic **○** = not its job

| Tool | ETL / Prep | Store | Model / OLAP | Calc | Stats / ML | Create charts | View / Share | Describe (AI) | Alert / Act |
|---|---|---|---|---|---|---|---|---|---|
| **Microsoft Excel** | ◐ (Power Query) | ◐ (small data) | ◐ (Power Pivot) | ● (formulas) | ◐ | ● | ◐ | ◐ (Analyze Data) | ○ |
| **Power BI** | ● (Power Query) | ◐ (in-memory model) | ● (VertiPaq model) | ● (DAX) | ◐ (AI visuals) | ● | ● (Service/Mobile) | ● (Smart Narrative, Copilot) | ● (alerts, Automate) |
| **Tableau** | ◐ (Prep) | ◐ (Hyper extract) | ◐ | ● (calcs, LOD) | ◐ (forecast, cluster) | ● | ● (Cloud/Server) | ● (Explain Data, Pulse) | ◐ (alerts) |
| **Qlik Sense** | ● (load script) | ◐ (in-memory) | ● (associative) | ● | ◐ | ● | ● | ● (Insight Advisor) | ◐ |
| **Looker / Looker Studio** | ○ | ○ | ● (LookML) | ● | ○ | ● | ● | ◐ | ◐ |
| **Python** | ● (pandas) | ○ | ◐ | ● | ● | ● (code) | ◐ (Streamlit/Dash) | ○ | ◐ |
| **R** | ● (dplyr) | ○ | ○ | ● | ● | ● (ggplot2) | ◐ (Shiny) | ○ | ○ |
| **KNIME / RapidMiner** | ● | ◐ | ○ | ● | ● | ◐ | ◐ | ○ | ◐ |
| **SAS** | ● | ◐ | ◐ | ● | ● | ● | ● | ◐ | ◐ |
| **SQL Server stack** (SSIS+SSAS+SSRS) | ● | ● | ● | ● | ◐ | ◐ | ● | ○ | ◐ |
| **Microsoft Fabric** | ● | ● (OneLake) | ● | ● | ● | ● (Power BI) | ● | ● (Copilot) | ● |
| **Snowflake** | ● (ELT) | ● | ◐ | ● (SQL) | ◐ (Cortex ML) | ◐ (Snowsight) | ◐ | ◐ | ◐ |
| **Databricks** | ● | ● | ◐ | ● | ● | ◐ | ◐ | ◐ | ◐ |
| **MicroStrategy / SAP Analytics Cloud / Cognos** | ◐ | ◐ | ● | ● | ◐ | ● | ● | ● | ◐ |
| **Superset / Metabase** | ○ | ○ | ◐ | ● (SQL) | ○ | ● | ● | ○ | ◐ |

### How these multi-purpose tools do many jobs

**1. Microsoft Excel (the "Swiss army knife")**
- *Calculate:* formulas (SUM, VLOOKUP/XLOOKUP, IF), PivotTables for summarizing.
- *Prepare:* Power Query imports and cleans data from files, databases, and the web.
- *Model:* Power Pivot builds relationships and DAX measures (the same engine as Power BI).
- *Chart/Describe:* charts, sparklines, slicers; "Analyze Data" suggests insights.
- *Limit:* weak on very large data, no real-time collaboration/security at BI scale.

**2. Power BI (all-in-one Microsoft BI)**
- **Power Query** → ETL/cleaning, **Data Model + DAX** → modeling and calculation, **Visuals** → charts, **Power BI Service** → publish, view, share, schedule refresh, alerts, **Smart Narrative/Copilot** → describe, **Power Automate/Power Apps** visuals → act.
- A single `.pbix` file contains data connection + cleaning steps + model + measures + visuals.

**3. Tableau**
- **Tableau Prep** → clean/combine; **Data Source tab** → joins/relationships; **Hyper extract engine** → fast storage; **calculated fields/LOD** → calculation; **worksheets/dashboards/stories** → create; **Tableau Cloud/Server** → view and share; **Explain Data/Pulse** → describe.
- Strongest at *visual exploration*; lighter on data modeling than Power BI.

**4. Qlik Sense**
- **Load script** → ETL; **associative in-memory engine** → every click re-associates all data and highlights related (green), unrelated (grey) values; **Insight Advisor** → AI chart suggestion and natural-language Q&A.

**5. Python / R (code-based, most flexible)**
- Python can **extract** (requests, SQLAlchemy), **clean** (pandas), **calculate** (NumPy), **model/predict** (scikit-learn), **visualize** (Matplotlib/Plotly), and **deploy as a web app** (Streamlit/Dash). R does the same with dplyr, caret, ggplot2, Shiny.
- Needs coding skill but covers the entire pipeline.

**6. KNIME / RapidMiner / Alteryx (visual workflow tools)**
- Drag-and-drop **nodes/operators** for ETL, cleaning, machine learning, and basic charts; they sit **between ETL tools and data-science tools**.

**7. SQL Server Microsoft stack (classic on-premise BI)**
- **SSIS** (ETL) → **SQL Server** (DW) → **SSAS** (OLAP cube/tabular model) → **SSRS** (reports) → **Power BI** (dashboards). A full chain from one vendor.

**8. Microsoft Fabric (newest unified Microsoft platform)**
- Combines Data Factory (ingest), OneLake (storage), Synapse engines (warehouse/lakehouse/real-time), Data Science, **Power BI** (visuals), and **Copilot** (AI) in one SaaS platform.

**9. Snowflake / BigQuery / Databricks (cloud data platforms)**
- Primarily **storage + processing** (also ELT with SQL, and increasingly built-in ML and basic dashboards); usually feed Power BI/Tableau/Looker for visualization.

**10. Looker (Google)**
- **LookML** defines a governed **semantic layer** (metrics defined once), then dashboards read from it; gives "single source of truth" metrics across the company.

> **Exam tip:** A one-line answer to "which tool does everything?" is: *no single tool is best at every stage, but **Power BI (with Fabric), Qlik, SAS, and SAP Analytics Cloud** come closest; most organizations combine specialized tools (ETL tool + warehouse + BI tool).*

---

# 5.1 Introduction to BI Tools and Technologies

## 5.1.1 Meaning of BI Tools
**BI tools** are **software applications** that collect, integrate, analyze, and present business data so users can make informed decisions. They convert **raw data → information → insight → action**.

*Examples:* Power BI, Tableau, Qlik Sense, Looker, Excel, SSRS.

## 5.1.2 Definition of BI Technologies
**BI technologies** are the **set of technologies, methods, and architectures** (data warehousing, ETL, OLAP, data mining, reporting, dashboards, analytics, cloud, AI) that support the entire BI process, from collecting data to delivering insight.

> "BI technologies are the **tools, applications, and practices** used to collect, integrate, analyze, and present business information to support better business decision-making."

## 5.1.3 Objectives of BI Tools
- Provide **timely, accurate, single-source** information
- Support **faster, data-driven decisions**
- Enable **self-service analysis** without IT dependency
- **Monitor performance** (KPIs)
- **Discover patterns, trends, and problems**
- **Automate reporting** and reduce manual effort
- Improve **efficiency, profitability, and competitiveness**

## 5.1.4 Importance of BI Tools
- Handle **large and growing data volumes**
- Convert data into **insights quickly**
- **Reduce cost and time** of manual reports in Excel
- Improve **accuracy** (one version of truth)
- Provide **competitive advantage**
- Make analytics available to **non-technical** users
- Enable **real-time monitoring** and early problem detection
- Support **strategic, tactical, and operational** decisions

## 5.1.5 Characteristics of BI Tools
- **User-friendly** (drag-and-drop, GUI)
- **Scalable** to large data
- **Integrates** with many data sources
- **Interactive** (filter, drill-down)
- **Secure** (roles, row-level security)
- **Fast** (in-memory, caching)
- **Shareable** (web, mobile)
- **Customizable** and extensible
- Supports **real-time or scheduled** refresh

## 5.1.6 Features of BI Tools
- Data connectivity (files, databases, cloud, APIs)
- Data preparation and modeling
- Reporting and dashboards
- OLAP/multidimensional analysis
- Ad hoc querying and **self-service**
- Data visualization (rich chart library)
- Alerts and notifications
- Scheduling and automated refresh
- Collaboration and sharing, mobile access
- Security and governance
- **AI features:** natural-language Q&A, auto-insights, forecasting

## 5.1.7 Functions of BI Tools
| Function | Description | Example tool |
|---|---|---|
| **Data integration** | Combine data from sources | Power Query, Informatica |
| **Data storage / warehousing** | Central historical store | Snowflake, SQL Server |
| **Data analysis** | Query, aggregate, calculate | SQL, DAX, Excel |
| **Reporting** | Produce structured reports | SSRS, Power BI |
| **Visualization** | Charts and dashboards | Tableau, Power BI |
| **OLAP** | Multidimensional analysis | SSAS, Essbase |
| **Data mining / predictive** | Find patterns, forecast | Weka, RapidMiner, Python |
| **Performance management** | KPI/scorecard tracking | Power BI scorecards |
| **Alerting & distribution** | Notify and share | Power BI, Tableau subscriptions |

## 5.1.8 Types of BI Tools
By **function**: data integration, data warehousing, data mining, visualization, reporting, OLAP, predictive analytics, self-service BI (detailed in 5.2).

By **deployment**: **Desktop** (Power BI Desktop, Tableau Desktop), **Server/On-premise**, **Cloud/SaaS** (Power BI Service, Tableau Cloud, Looker), **Mobile**, **Embedded**.

By **licensing**: **Commercial/Paid** (Tableau, Power BI Pro, Qlik, SAS) vs **Open-source** (Superset, Metabase, Pentaho, KNIME).

By **user type**: **IT-centric/enterprise BI** (SSRS, Cognos, MicroStrategy) vs **self-service BI** (Power BI, Tableau, Qlik Sense).

## 5.1.9 Applications of BI Tools
| Domain | Applications and tools |
|---|---|
| **Retail** | Sales dashboards, inventory, market basket analysis (Power BI, Tableau) |
| **Banking & Finance** | Risk, fraud detection, profitability (SAS, Cognos) |
| **Healthcare** | Patient flow, hospital KPIs (Tableau, Power BI) |
| **Education** | Student performance, attendance, admissions (Power BI, Excel) |
| **Telecom** | Churn prediction, usage analysis |
| **Manufacturing** | Quality, production, supply chain (SAP, Qlik) |
| **Marketing** | Campaign ROI, customer segmentation (Looker Studio) |
| **HR** | Attrition, headcount, productivity |
| **Government** | Budget tracking, census, service delivery |

---

# 5.2 Categories of BI Tools

## 5.2.1 Data Integration Tools
Move and combine data from sources into a target. 

- **ETL Tools:** extract → transform → load. *Examples:* **Informatica, Talend, SSIS, Pentaho, Apache NiFi, Azure Data Factory, Fivetran**.
- **Data Cleaning Tools:** fix errors, duplicates, formats. *Examples:* **OpenRefine, Power Query, Alteryx, Trifacta, Talend Data Quality**, pandas.
- **Data Transformation Tools:** reshape, merge, aggregate, derive. *Examples:* **dbt, Power Query, Tableau Prep, Spark, SQL**.

*Example task:* Merge `Customers.xlsx` and `Orders.csv`, standardize dates, remove duplicates, load to a warehouse.

## 5.2.2 Data Warehousing Tools
- **Cloud Data Warehouses:** **Snowflake, Google BigQuery, Amazon Redshift, Azure Synapse, Databricks SQL**. Elastic, pay-as-you-go.
- **Enterprise Data Warehouses (on-prem):** **Teradata, Oracle Exadata, IBM Db2 Warehouse, SAP BW/HANA**. High performance, high cost.
- **Database Platforms:** **SQL Server, Oracle, PostgreSQL, MySQL**, used to build smaller warehouses/marts.

## 5.2.3 Data Mining Tools
- **Classification Tools:** build models that predict categories. *Examples:* **WEKA, RapidMiner, KNIME, Orange**, Python scikit-learn (decision tree, SVM, naive Bayes), SAS Enterprise Miner.
- **Clustering Tools:** group similar records. *Examples:* **Orange, WEKA, KNIME, RapidMiner**, scikit-learn (K-Means, DBSCAN).
- **Association Mining Tools:** frequent itemsets and rules. *Examples:* **WEKA (Apriori), R `arules`, Python `mlxtend`, Orange, RapidMiner, KNIME**.

## 5.2.4 Data Visualization Tools
- **Charting Tools:** create individual charts. *Examples:* Excel, Matplotlib, Plotly, ggplot2, Datawrapper, Highcharts.
- **Dashboard Tools:** interactive multi-visual views. *Examples:* **Power BI, Tableau, Qlik Sense, Looker Studio, Domo, Grafana, Superset**.
- **Reporting Tools:** formatted documents. *Examples:* **SSRS, Crystal Reports, JasperReports, Power BI Paginated Reports**.

## 5.2.5 Reporting Tools
Generate **structured, formatted, often scheduled** reports (invoices, statements, financial reports, pixel-perfect/paginated).
*Examples:* **SSRS, Crystal Reports, JasperReports, BIRT, Oracle BI Publisher, IBM Cognos Reporting, Power BI Report Builder.**

## 5.2.6 OLAP Tools
Provide **multidimensional analysis** (slice, dice, drill, roll-up, pivot).
*Examples:* **SSAS, Oracle Essbase, IBM Cognos TM1, SAP BW, Apache Kylin, Mondrian/Pentaho, Excel PivotTables on cubes.**

## 5.2.7 Predictive Analytics Tools
Forecast and predict outcomes using statistics/ML.
*Examples:* **SAS, IBM SPSS, R, Python, RapidMiner, KNIME, Azure ML, Amazon SageMaker, Google Vertex AI, DataRobot, H2O.ai**, Tableau/Power BI forecasting.

## 5.2.8 Self-Service BI Tools
Let **business users create their own reports without IT**: easy, drag-and-drop, governed.
*Examples:* **Power BI, Tableau, Qlik Sense, Looker Studio, Zoho Analytics, ThoughtSpot, Domo, Metabase.**

| Category | Typical user | Example tools |
|---|---|---|
| Data integration | Data engineer | Informatica, SSIS, Talend |
| Warehousing | DBA / architect | Snowflake, Teradata |
| Data mining | Data scientist | WEKA, RapidMiner |
| Visualization | Analyst | Tableau, Power BI |
| Reporting | IT / report developer | SSRS, Crystal |
| OLAP | Analyst / manager | SSAS, Essbase |
| Predictive | Data scientist | SAS, Python |
| Self-service | Business user | Power BI, Tableau, Qlik |

---

# 5.3 Tableau

## 5.3.1 Introduction to Tableau
**Tableau** is a leading **visual analytics and BI platform** that lets users **connect to data, explore it with drag-and-drop, and build interactive visualizations and dashboards** without writing code. It is known for fast, beautiful, exploratory visual analysis.

## 5.3.2 Definition of Tableau
> Tableau is a **data visualization and business intelligence software** that helps people see and understand data by converting raw data into **interactive, shareable dashboards**.

## 5.3.3 History and Evolution
| Year | Milestone |
|---|---|
| **1999-2003** | Research at **Stanford University** (Pat Hanrahan, Chris Stolte) on *Polaris*, a visual query tool; **Tableau Software founded in 2003** (with Christian Chabot) |
| **2005** | Tableau Desktop/Server begin gaining traction |
| **2010** | **Tableau Public** launched (free, public sharing) |
| **2013** | Company goes public (IPO) |
| **2018** | **Tableau Prep** introduced for data preparation |
| **2019** | **Acquired by Salesforce** |
| **2022** | Tableau Online renamed **Tableau Cloud** |
| **2023-24+** | AI features such as **Tableau Pulse** and generative AI assistants |

## 5.3.4 Features of Tableau
- **Drag-and-drop** interface
- Connects to **many data sources** (files, databases, cloud)
- **Live and extract** connections
- **Rich visualizations** and interactive dashboards
- **Calculated fields, LOD expressions, table calculations**
- **Filters, parameters, actions, sets, groups, hierarchies**
- **Maps and geographic** analysis
- **Forecasting, trend lines, clustering**
- Real-time analysis; mobile-friendly
- **Sharing/collaboration** via Server/Cloud/Public
- Strong **security and governance** options

## 5.3.5 Characteristics of Tableau
- Highly **visual and intuitive**
- **Fast** (in-memory Hyper engine)
- **Scalable**
- **Flexible**: from small files to big data
- Works for **non-technical and technical** users
- Strong **community** and learning resources
- Emphasis on **exploratory analysis**

## 5.3.6 Components of Tableau

| Component | Purpose |
|---|---|
| **Tableau Desktop** | Main **authoring** tool: connect data, build worksheets, dashboards, stories. (Paid; Windows/Mac) |
| **Tableau Server** | **On-premise** server to **publish, share, and manage** workbooks securely within the organization |
| **Tableau Cloud** | **Hosted (SaaS)** version of Server, managed by Tableau/Salesforce |
| **Tableau Public** | **Free** platform to publish visualizations **publicly** on the web (not for private data) |
| **Tableau Prep** | **Data preparation** tool (Prep Builder/Conductor) to clean, combine, and reshape data visually |

Others: Tableau Reader (view-only), Tableau Mobile, Tableau Bridge (connects Cloud to on-prem data), Tableau Pulse.

## 5.3.7 Tableau Interface

```
┌─────────────────────────── Menu Bar ──────────────────────────────┐
│ File Data Worksheet Dashboard Story Analysis Map Format Server ... │
├─────────────────────────── Toolbar ────────────────────────────────┤
│ Undo Redo Save | Add data source | Sort | Show Me | Fit            │
├──────────────┬──────────────────────────────────┬──────────────────┤
│ Data Pane    │  Pages Shelf   | Filters Shelf    │  Marks Card      │
│ (Dimensions, │  Columns Shelf ▭▭▭▭▭▭▭▭▭▭        │  (Color, Size,   │
│  Measures)   │  Rows Shelf    ▭▭▭▭▭▭▭▭▭▭        │  Label, Detail,  │
│ Analytics    │  ┌──────── View / Canvas ───────┐ │  Tooltip, Shape) │
│ Pane         │  │      (chart appears here)    │ │                  │
│              │  └──────────────────────────────┘ │                  │
└──────────────┴──────────────────────────────────┴──────────────────┘
        Sheet tabs: [Data Source] [Sheet 1] [Dashboard 1] [Story 1]
```

| Element | Purpose |
|---|---|
| **Menu Bar** | All commands (File, Data, Worksheet, Dashboard, Analysis, Map, Format) |
| **Toolbar** | Quick buttons: undo/redo, save, add data source, sort, **Show Me**, presentation mode |
| **Data Pane** | Lists **data sources, dimensions, measures, sets, parameters** (fields to drag) |
| **Analytics Pane** | Drag-in analytical objects: **Constant/Average line, Trend line, Forecast, Cluster, Box plot, Reference band** |
| **Columns Shelf** | Fields placed here form the **columns (X-axis)** of the view |
| **Rows Shelf** | Fields placed here form the **rows (Y-axis)** of the view |
| **Marks Card** | Controls **how marks look**: mark type (bar, line, circle), **Color, Size, Label, Detail, Tooltip, Shape, Path/Angle** |
| **Filters Shelf** | Drag fields here to **filter** the data shown |
| **Pages Shelf** | Create **animation/pages** by a field (e.g., play sales month by month) |

Also: **Show Me** panel (suggests chart types), **Sheet tabs** at the bottom.

## 5.3.8 Connecting Data in Tableau
Steps: **Open Tableau → Connect pane → choose source → select table(s) → Data Source tab → go to Sheet**.

| Source | How / notes |
|---|---|
| **Excel** | Connect → Microsoft Excel; pick sheets; drag to canvas; join/relate sheets |
| **CSV / Text Files** | Connect → Text file; Tableau detects delimiter and headers |
| **Databases** | MySQL, SQL Server, Oracle, PostgreSQL; enter server, credentials |
| **Cloud data sources** | Google Sheets, Google BigQuery, Amazon Redshift, Snowflake, Salesforce, Azure SQL |
| **Others** | PDF, JSON, spatial files (shapefile), Tableau Server data sources |

**Combining tables:** **Relationships** (flexible, logical layer, newer) and **Joins** (inner, left, right, full outer), **Unions** (stack), **Data blending** (combine different data sources on common fields).

## 5.3.9 Tableau Data Connections

| Aspect | Live Connection | Extract Connection |
|---|---|---|
| **Meaning** | Queries the source database **in real time** | Takes a **snapshot copy** (`.hyper`) stored locally/on server |
| **Data freshness** | Always up-to-date | As of last refresh (refresh scheduled) |
| **Speed** | Depends on database performance | Usually **faster** (optimized Hyper engine) |
| **Offline use** | Needs connection | Works **offline** |
| **Load on source DB** | Higher | Lower (only at refresh) |
| **Volume** | Good for very large databases that are well-tuned | Can filter/aggregate to reduce size |
| **Use when** | Real-time dashboards, powerful DB | Slow source, offline, performance/portability needed |

**Live vs Extract: the choice** depends on freshness vs performance needs.

## 5.3.10 Tableau Data Concepts

**Dimensions vs Measures**
- **Dimensions** = **qualitative/categorical** fields (Customer Name, Region, Product, Date). Used to **slice/group** data. Shown as **blue** pills when discrete.
- **Measures** = **quantitative numeric** fields that can be aggregated (Sales, Profit, Quantity). Aggregated with SUM, AVG, COUNT, etc.

**Discrete vs Continuous** (shown by pill color)
- **Discrete (Blue)** = distinct, individual values; **creates headers/labels** (e.g., Region: East, West).
- **Continuous (Green)** = unbroken range; **creates axes** (e.g., Sales 0 → 100,000; a continuous timeline).
- *Example:* Date as **discrete (months as separate labels)** vs **continuous (a smooth timeline)**.
- *Memory aid:* **B**lue = **B**ox/header (discrete); **G**reen = **G**raph axis (continuous).

**Data Types** (icons): **Text/String (Abc)**, **Number (#)** (whole or decimal), **Date (calendar)**, **Date & Time (clock)**, **Boolean (T/F)**, **Geographic (globe)**.

**Hierarchies:** ordered levels for **drill-down** (e.g., Year > Quarter > Month > Day; Country > State > City). Built-in for dates and geography; can create custom (Category > Sub-Category > Product) by dragging one field onto another in the Data pane.

## 5.3.11 Tableau Visualization

Each chart is built on the **Rows/Columns shelves + Marks card** (or via **Show Me**).

| Chart | How to build | Example |
|---|---|---|
| **Bar Chart** | Dimension → Columns/Rows, Measure → the other; mark type Bar | `Category` (Columns) × `SUM(Sales)` (Rows) |
| **Line Chart** | Continuous Date → Columns, Measure → Rows | `MONTH(Order Date)` × `SUM(Sales)` |
| **Pie Chart** | Marks card → Pie; Dimension on **Color**, Measure on **Angle** | Sales share by Segment |
| **Scatter Plot** | One measure on Columns, another on Rows; add Dimension to **Detail**/Color | `SUM(Sales)` vs `SUM(Profit)` by Customer; add Trend line |
| **Histogram** | Right-click a measure → Create **Bins** → bin on Columns, `COUNT` on Rows | Distribution of order values |
| **Heatmap** | Dimensions on Rows and Columns; Measure on **Color**; Mark type Square | Sales by Region × Month |
| **Map** | Double-click a Geographic field (Latitude/Longitude auto-generated); Measure on Color/Size | Sales by State |
| **Tree Map** | Dimension(s) on Marks (Detail/Color), Measure on **Size**; mark type Square or Show Me → Treemap | Sales by Category > Sub-Category |

## 5.3.12 Tableau Calculations

**Calculated Fields:** create new fields from existing ones: Analysis → Create Calculated Field.
```
Profit Ratio = SUM([Profit]) / SUM([Sales])
```

**Aggregate Functions** (summarize): `SUM()`, `AVG()`, `COUNT()`, `COUNTD()` (distinct), `MIN()`, `MAX()`, `MEDIAN()`.
```
Avg Order Value = SUM([Sales]) / COUNTD([Order ID])
```

**String Functions:** `LEFT()`, `RIGHT()`, `MID()`, `UPPER()`, `LOWER()`, `LEN()`, `CONTAINS()`, `REPLACE()`, `TRIM()`, `SPLIT()`.
```
Full Name = [First Name] + " " + [Last Name]
```

**Date Functions:** `TODAY()`, `NOW()`, `YEAR()`, `MONTH()`, `DATEADD()`, `DATEDIFF()`, `DATETRUNC()`, `DATEPART()`, `DATENAME()`.
```
Delivery Days = DATEDIFF('day', [Order Date], [Ship Date])
```

**Logical Functions:** `IF … THEN … ELSEIF … ELSE … END`, `IIF()`, `CASE`, `AND/OR/NOT`, `ISNULL()`.
```
Profit Status = IF [Profit] > 0 THEN "Profit" ELSE "Loss" END
```

**Table Calculations:** computed **on the aggregated results in the view** (after the query): `RUNNING_SUM()`, `RANK()`, `WINDOW_AVG()`, `LOOKUP()`, `PERCENT_OF_TOTAL`, `INDEX()`, `SIZE()`, **Quick Table Calculations** (right-click a measure: Running Total, Difference, % Difference, Percent of Total, Rank, Moving Average, Year-over-Year Growth).
```
Running Total Sales = RUNNING_SUM(SUM([Sales]))
```

**LOD (Level of Detail) expressions** (advanced): `{FIXED [Customer]: SUM([Sales])}`, `INCLUDE`, `EXCLUDE`: calculate at a level independent of the view.

## 5.3.13 Tableau Filters

**Order of operations** (top to bottom, the order Tableau applies them):

```
1. Extract Filters
2. Data Source Filters
3. Context Filters
4. Dimension Filters      (and Set / Top-N filters)
5. Measure Filters
6. Table Calculation Filters  (applied last, hide marks only)
```

| Filter | Description | Example |
|---|---|---|
| **Extract Filter** | Limits data **while creating an extract** (smaller/faster `.hyper`) | Only keep data from 2023 onward |
| **Data Source Filter** | Restricts data at the **data source level** for all sheets | Exclude "Test" region everywhere |
| **Context Filter** | Makes a filter **independent and runs first**, so other filters (e.g., Top N) apply only to the context result | Context: Region = East; then Top 5 Customers within East |
| **Dimension Filter** | Filters on a **dimension** (select values, wildcard, condition, top/bottom) | Category = "Furniture" |
| **Measure Filter** | Filters on **aggregated measure** (sum, avg, range, at least/at most) | `SUM(Sales) > 50,000` |
| **Table Calculation Filter** | Filters **after** the view is computed (based on a table calc, e.g., RANK ≤ 10); hides marks without removing data from calculations | `RANK(SUM(Sales)) <= 5` |

Also: **Date filters** (relative, range), **Top N filters**, **Quick filters** (show filter to users), **Apply to Worksheets**.

## 5.3.14 Tableau Dashboard

**Dashboard Creation (steps):** Build worksheets → **New Dashboard** → drag sheets to the canvas → arrange → add objects/filters/actions → format → publish.

**Dashboard Layout**
- **Size:** Fixed size, Range, or **Automatic** (responsive); Device Layouts (desktop/tablet/phone)
- **Tiled** (grid; elements don't overlap) vs **Floating** (free placement; can overlap)
- **Layout containers:** **Horizontal** and **Vertical** containers organize and resize items; the **Item Hierarchy** panel shows structure

**Dashboard Objects:** Sheets, **Text**, **Image**, **Web Page**, **Blank** (spacer), **Navigation buttons**, **Download** button, **Extension**, **Containers**, **Legends/Filters**.

**Actions** (interactivity; Dashboard → Actions)
- **Filter action** (click one chart to filter others)
- **Highlight action**
- **URL action** (open web page)
- **Go to Sheet action** (navigation)
- **Parameter action**, **Set action**

**Filters:** show filter controls on the dashboard (single/multiple value, dropdown, slider); apply to **selected worksheets**.

**Formatting:** fonts, colors, borders, background, padding, titles, tooltips, alignment; use consistent theme.

## 5.3.15 Tableau Stories
A **Story** is a **sequence of sheets or dashboards** arranged as **story points** to **narrate insights** step by step (like a presentation).
- Create via **Story → New Story**; drag sheets/dashboards into story points; add captions; use navigator style.
- Used for **data storytelling** to leadership (context → trend → cause → recommendation).

## 5.3.16 Tableau Reports
Tableau **"reports" are worksheets/dashboards/workbooks** (interactive). Static outputs: **Export to PDF, Image, PowerPoint, Crosstab/CSV**, **Print**, **email subscriptions** (Server/Cloud), **Packaged workbook (.twbx)**. For pixel-perfect paginated output, tools like SSRS/Power BI Paginated are better.

## 5.3.17 Publishing and Sharing
- **Publish to Tableau Server/Cloud:** Server → Publish Workbook / Publish Data Source; set permissions.
- **Tableau Public:** free, public (not for confidential data).
- **Share options:** link, embed (iframe/Embedding API), subscriptions (email), export (PDF/PPT/PNG), Tableau Mobile, packaged workbook (`.twbx`).
- **File types:** `.twb` (workbook, no data), `.twbx` (packaged workbook with data), `.tds/.tdsx` (data source), `.hyper` (extract).
- **Governance:** projects, permissions, row-level security, scheduled extract refresh.

## 5.3.18 Advantages of Tableau
- Excellent **interactive visualization** and flexible design
- **Easy drag-and-drop**; quick learning curve for basics
- Connects to **many sources**; handles large data
- **Fast performance** with Hyper extracts
- Strong **community**, training, and free Tableau Public
- Powerful **analytics** (LOD, forecast, clustering, Explain Data)
- Good **mobile** and **embedding** support

## 5.3.19 Disadvantages of Tableau
- **High cost** (per-user licenses)
- **Limited data preparation/modeling** compared with Power BI (needs Prep)
- **Steeper curve** for advanced calculations (LOD, table calcs)
- **Limited collaboration/version control** features in some editions
- Customization limits outside the design framework
- Needs good hardware for large data on Desktop
- Weaker for **pixel-perfect paginated reporting**

## 5.3.20 Applications of Tableau
Sales and marketing analysis, **financial dashboards**, **healthcare** analytics, **education** (student analytics), supply chain/logistics, **public sector/NGO** data stories, HR analytics, customer analytics, **data journalism**.

---

# 5.4 Microsoft Power BI

## 5.4.1 Introduction to Power BI
**Power BI** is Microsoft's **business analytics platform** to **connect, clean, model, visualize, and share** data through interactive reports and dashboards. It tightly integrates with Excel, Azure, Teams, and the wider Microsoft ecosystem.

## 5.4.2 Definition of Power BI
> Power BI is a **collection of software services, apps, and connectors** that work together to turn **unrelated sources of data into coherent, visually immersive, and interactive insights.**

## 5.4.3 History and Evolution
| Year | Milestone |
|---|---|
| **2010-2011** | Origins in **Project Crescent** (SQL Server 2012) and Excel add-ins: **Power Pivot, Power Query, Power View, Power Map** |
| **2013** | **Power BI for Office 365** launched |
| **2015** | **Power BI Desktop** and the new Power BI Service released (generally available **July 2015**) |
| **2016-2017** | Power BI Pro, **Premium**, Report Server, Power BI Embedded matures |
| **2019+** | Dataflows, AI visuals, paginated reports, **Premium Per User** |
| **2023** | **Microsoft Fabric** unifies data + analytics with Power BI; **Copilot** AI introduced |

## 5.4.4 Objectives of Power BI
- Provide **self-service BI** to every user
- **Connect to any data** easily
- Create **interactive visuals** and dashboards
- Enable **sharing and collaboration** across the organization
- Provide **enterprise-grade security** and governance
- Support **real-time** monitoring
- Offer **low-cost** BI with strong Microsoft integration

## 5.4.5 Features of Power BI
- Hundreds of **data connectors**
- **Power Query** for data prep; **DAX** for calculations
- Rich built-in and **custom visuals** (AppSource marketplace)
- **Q&A** natural-language queries, **AI visuals** (Key Influencers, Decomposition Tree, Smart Narrative), **Copilot**
- **Drill-down / drill-through**, bookmarks, tooltips
- **Row-Level Security**
- **Scheduled refresh**, DirectQuery, live connection
- **Alerts**, subscriptions, **Teams/Excel/SharePoint integration**
- **Mobile apps**, **embedding**, **paginated reports**

## 5.4.6 Characteristics of Power BI
- **Low cost** and easy to start (free Desktop)
- **Integrated** with Microsoft tools
- **Scalable** from individual to enterprise
- **Frequent updates** (monthly releases)
- **Self-service and governed**
- **Cloud and on-premise** hybrid support
- Large, active **community**

## 5.4.7 Components of Power BI

| Component | Description |
|---|---|
| **Power BI Desktop** | **Free Windows application** for **authoring**: connect data, transform (Power Query), model, write DAX, build reports (`.pbix`) |
| **Power BI Service** | **Cloud (SaaS)** at app.powerbi.com: **publish, share, collaborate, dashboards, scheduled refresh, apps, workspaces, alerts, security** |
| **Power BI Mobile** | iOS/Android/Windows apps to **view** reports and dashboards, get alerts |
| **Power BI Gateway** | Bridge between **on-premises data** and cloud service for **scheduled refresh/DirectQuery**: **On-premises data gateway** (standard) and **personal mode** |
| **Power BI Report Builder** | Tool for authoring **paginated (pixel-perfect) reports** (like SSRS), good for printing/invoices |
| **Power BI Embedded** | Azure/Fabric service for **embedding** reports into **custom apps/websites** for external customers |

Others: **Power BI Report Server** (on-premises hosting), **Dataflows**, **Datamarts**, **Deployment pipelines**.

## 5.4.8 Power BI Architecture

```
 ┌───────────────┐   ┌──────────────┐   ┌──────────────┐   ┌────────────┐
 │ DATA SOURCES  │ → │ POWER QUERY  │ → │ DATA MODEL   │ → │ DAX ENGINE │
 │ Excel, SQL,   │   │ (ETL: clean, │   │ (tables,     │   │ (measures, │
 │ Web, Cloud    │   │  transform)  │   │ relationships│   │ calc cols) │
 └───────────────┘   └──────────────┘   │ VertiPaq)    │   └─────┬──────┘
                                        └──────────────┘         ▼
                      ┌────────────────────────────────┐   ┌──────────────┐
                      │ POWER BI SERVICE (cloud)       │ ← │ VISUALIZATION│
                      │ publish/share/refresh/security │   │ LAYER        │
                      └────────────────────────────────┘   │ (reports)    │
                                                           └──────────────┘
```

| Layer | Role |
|---|---|
| **Data Sources** | Excel, CSV, SQL Server, web, cloud services, APIs |
| **Power Query** | **Extract and transform** data (ETL step) using the M language |
| **Data Model** | Tables, relationships, hierarchies stored in the **VertiPaq** in-memory columnar engine |
| **DAX Engine** | Evaluates **measures and calculated columns/tables** |
| **Visualization Layer** | Report canvas where visuals are built |
| **Power BI Service** | Publish, schedule refresh, share, secure, and consume |

## 5.4.9 Power BI Interface

- **Ribbon:** top tabs (**Home, Insert, Modeling, View, Optimize, Help**, plus contextual Format/Data-drill tabs). Contains *Get Data, Transform Data, New measure, Publish*.
- **Left navigation icons (views):**
  - **Report View:** canvas to design pages and visuals
  - **Table View (Data View):** see data in tables (after loading)
  - **Model View:** see tables and **relationships**, set properties
  - (also **DAX Query View**, **TMDL view** in newer versions)
- **Panes (right):**
  - **Filters Pane:** visual-, page-, and report-level filters
  - **Visualizations Pane:** choose visual type, drag fields into wells (Axis, Legend, Values), **Format** options
  - **Data Pane (Fields):** tables, columns, measures
- **Canvas** (center), **Page tabs** (bottom).

## 5.4.10 Connecting Data in Power BI
**Home → Get Data → choose source → Load or Transform Data.**

| Source | Notes |
|---|---|
| **Excel** | Select workbook and sheets/tables |
| **CSV / Text Files** | Delimited files; set delimiter/encoding |
| **SQL Server** | Server + database; choose **Import** or **DirectQuery** |
| **Web Data** | From URL: HTML tables, APIs, JSON |
| **Cloud Sources** | SharePoint, Google Analytics, Salesforce, Azure SQL, BigQuery, Snowflake, Dataverse |

**Connection modes:** **Import** (data copied into model; fastest, scheduled refresh), **DirectQuery** (queries source live; large/real-time data), **Live Connection** (to a published semantic model or SSAS), **Composite model** (mix).

## 5.4.11 Power Query

**Meaning:** **Power Query** is the **data connection and transformation (ETL) engine** in Power BI/Excel, built on the **M language**, with a GUI (Power Query Editor).

| Task | Description and examples |
|---|---|
| **Data Import** | Get Data from many sources |
| **Data Cleaning** | Remove blanks/errors/duplicates, replace values, trim/clean text, change data types, promote headers, fill down |
| **Data Transformation** | Split/merge columns, pivot/unpivot, group by, add custom/conditional column, extract date parts |
| **Data Filtering** | Filter rows (e.g., Region = "East"; remove nulls; keep top N) |
| **Data Merging** | **Merge Queries** = **join** tables horizontally (Left Outer, Inner, Right Outer, Full Outer, Left Anti, Right Anti) on matching columns; adds columns |
| **Data Appending** | **Append Queries** = **stack (union)** tables vertically; adds rows (e.g., monthly files into one table) |
| **Applied Steps** | **Recorded sequence of transformations** in the right pane; each step can be edited/reordered/deleted; **re-runs automatically on refresh**; written as M code |

*Example M code (Advanced Editor):*
```
let
  Source = Excel.Workbook(File.Contents("C:\Sales.xlsx"), null, true),
  SalesSheet = Source{[Item="Sales",Kind="Sheet"]}[Data],
  Promoted = Table.PromoteHeaders(SalesSheet),
  Typed = Table.TransformColumnTypes(Promoted, {{"Amount", type number}}),
  Cleaned = Table.RemoveRowsWithErrors(Typed)
in
  Cleaned
```

## 5.4.12 Data Modeling in Power BI

**Tables:** *Fact tables* (transactions/measures, e.g., Sales) and *Dimension tables* (descriptive, e.g., Product, Customer, Date/Calendar).

**Relationships:** links between tables via **key columns** (e.g., `Sales[ProductID]` → `Product[ProductID]`). Created in **Model View** by dragging, or auto-detected. A relationship lets filters on one table flow to another.

**Cardinality** (how rows relate):

| Type | Meaning | Example |
|---|---|---|
| **One-to-One (1:1)** | Each row in A matches **at most one** row in B and vice versa | Employee ↔ Employee_Passport_Details |
| **One-to-Many (1:*)** | One row in the "one" side matches **many** rows on the "many" side (**most common**) | One Product → many Sales rows; **Dimension (1) → Fact (*)** |
| **Many-to-Many (*:*)** | Many rows in A match many in B; use cautiously (often need a **bridge table**) | Students ↔ Courses |

**Cross-Filter Direction:**
- **Single:** filter flows from the "one" side (dimension) to the "many" side (fact) (recommended default)
- **Both (bidirectional):** filters flow both ways; use carefully, can cause ambiguity and slowness
- Also: **active vs inactive** relationships (one active per pair; use `USERELATIONSHIP()` for inactive, e.g., Order Date vs Ship Date).

**Star Schema** (recommended in Power BI): one central **fact** table with **dimension tables** directly connected (denormalized). Simple, fast, easy DAX.
**Snowflake Schema:** dimensions further normalized into sub-dimensions (e.g., Product → Subcategory → Category); more joins, can reduce size but slower/complex. *Best practice: flatten to star schema where possible.*

```
        Dim_Date                 Dim_Customer
            \                      /
             \                    /
             Fact_Sales ────── Dim_Product
```
*Tip:* Mark a **Date table** (Table tools → Mark as date table) for time-intelligence functions.

## 5.4.13 DAX (Data Analysis Expressions)

**Meaning:** **DAX** is the **formula/expression language** used in Power BI, Power Pivot, and SSAS Tabular for **calculations and queries** on the data model.

**Features:** works on **columns and tables**; **context-aware**; includes **time-intelligence**, **filter**, **aggregation**, **logical**, **text**, **date** functions; **optimized for relational models**; similar syntax to Excel formulas.

**DAX Syntax**
```
Measure Name = FUNCTION( Table[Column], ... )
```
Example: `Total Sales = SUM(Sales[Amount])`
- **Name** (left) `=` **formula** (right)
- Column reference: `TableName[ColumnName]`; Measure reference: `[MeasureName]`
- Text in quotes `"..."`; comments `//` or `/* */`; variables with `VAR … RETURN`.

### Calculated Columns vs Measures vs Calculated Tables

| Basis | **Calculated Column** | **Measure** | **Calculated Table** |
|---|---|---|---|
| **What** | New **column** added to a table | A **calculation** computed on the fly | A **new table** created by a DAX expression |
| **Evaluated** | **Row by row** (row context) at **refresh time** | **At query time** in the visual's **filter context** | At refresh time |
| **Stored in model?** | **Yes** (uses memory) | **No** (calculated dynamically) | Yes |
| **Responds to slicers/filters?** | **No** (static per row) | **Yes** (dynamic aggregation) | No |
| **Use for** | Row-level attributes, categories, slicers/axes | **Totals, ratios, KPIs, YTD, %** | Date/calendar tables, bridge tables, summaries |
| **Example** | `Profit = Sales[Amount] - Sales[Cost]` | `Total Profit = SUM(Sales[Profit])` | `Calendar = CALENDAR(DATE(2020,1,1), DATE(2026,12,31))` |

### Row Context, Filter Context, Context Transition
- **Row Context:** "the **current row**" being evaluated. Exists in **calculated columns** and **iterator functions** (`SUMX`, `AVERAGEX`, `FILTER`). Lets the formula refer to that row's values.
  `Line Total = Sales[Qty] * Sales[Price]` *(row context: computed per row)*
- **Filter Context:** the **set of filters** applied to the data when a measure is evaluated (from slicers, filters, rows/columns of a visual, relationships, and `CALCULATE`). It determines **which rows are visible** to the aggregation.
  *Example:* The measure `[Total Sales]` shows different values per Region in a matrix because each cell has a different filter context (Region = East, West…).
- **Context Transition:** converting **row context → filter context**. Happens when a **measure** (or `CALCULATE`) is evaluated inside a row context: each current row's values become filters.
  *Example (in a calculated column of Customer table):* `Customer Sales = CALCULATE(SUM(Sales[Amount]))` turns each customer row into a filter so the total is **that customer's** sales. (Without CALCULATE, `SUM` would give the grand total in every row.)

### DAX Functions

| Function | Purpose | Example |
|---|---|---|
| **SUM()** | Sum a column | `Total Sales = SUM(Sales[Amount])` |
| **AVERAGE()** | Average of a column | `Avg Sale = AVERAGE(Sales[Amount])` |
| **COUNT()** | Count numeric (non-blank) values | `Qty Count = COUNT(Sales[Qty])` |
| **COUNTROWS()** | Count rows in a table | `Order Count = COUNTROWS(Sales)` |
| **CALCULATE()** | **Evaluate an expression in a modified filter context** (the most important DAX function) | `East Sales = CALCULATE(SUM(Sales[Amount]), Sales[Region]="East")` |
| **FILTER()** | Returns a **filtered table** (iterator); used inside CALCULATE | `High Sales = CALCULATE(SUM(Sales[Amount]), FILTER(Sales, Sales[Amount] > 10000))` |
| **IF()** | Conditional logic | `Status = IF([Total Sales] > 100000, "High", "Low")` |
| **RELATED()** | **Fetch a value from the "one" side** table via relationship (used in row context on the "many" side) | `Cat = RELATED(Product[Category])` (in Sales table) |
| **ALL()** | **Removes filters** from a table/column (returns all rows); used for grand totals and % of total | `% of Total = DIVIDE([Total Sales], CALCULATE([Total Sales], ALL(Sales)))` |

Other useful: `DIVIDE()` (safe division), `SUMX()`, `DISTINCTCOUNT()`, `SWITCH()`, `VALUES()`, `ALLSELECTED()`, `RELATEDTABLE()`, **Time intelligence:** `TOTALYTD()`, `SAMEPERIODLASTYEAR()`, `DATEADD()`.

*Example set:*
```DAX
Total Sales      = SUM(Sales[Amount])
Total Profit     = SUM(Sales[Profit])
Profit Margin %  = DIVIDE([Total Profit], [Total Sales])
Sales LY         = CALCULATE([Total Sales], SAMEPERIODLASTYEAR('Calendar'[Date]))
YoY Growth %     = DIVIDE([Total Sales] - [Sales LY], [Sales LY])
Sales % of All   = DIVIDE([Total Sales], CALCULATE([Total Sales], ALL(Product)))
```

## 5.4.14 Power BI Visualizations

| Visual | Use | Example |
|---|---|---|
| **Bar Chart** (clustered/stacked) | Horizontal comparison across categories | Sales by Product |
| **Column Chart** | Vertical comparison; time periods | Sales by Quarter |
| **Line Chart** | Trend over time | Monthly revenue |
| **Pie Chart** | Part-to-whole, few categories | Sales share by Segment |
| **Donut Chart** | Pie with hole; part-to-whole | Market share |
| **Table** | Detailed rows/columns | Order list |
| **Matrix** | **Pivot-table-like** table with row/column groups, subtotals, **drill** | Region × Month sales |
| **Card** | **Single number** | Total Sales: 5.2M |
| **KPI Visual** | Value vs **target** with trend and status color | Sales vs Target |
| **Map** | Geographic data (Map, Filled map, Azure map) | Sales by district |
| **Slicer** | **On-canvas filter** control | Year, Region |

Others: Area, Scatter, Treemap, Funnel, Gauge, Waterfall, Ribbon, **Decomposition Tree**, **Key Influencers**, **Smart Narrative**, Q&A, custom visuals from AppSource.

## 5.4.15 Filters and Slicers

**Filter levels (Filters pane):**
| Level | Applies to |
|---|---|
| **Visual-level** | Only the selected visual |
| **Page-level** | All visuals on the current page |
| **Report-level** | All pages in the report |
| **Drillthrough filters** | Target page for drill-through |

**Basic Filtering:** select values via checkboxes (list), simple "select all / multiple".
**Advanced Filtering:** conditions with **AND/OR** (e.g., "Sales ≥ 5000 AND < 20000"; "Product contains 'Laptop'"; "is not blank"); **Top N** filtering; **Relative date** filtering (last 30 days, this month).

**Slicer Types:** **List** (vertical/horizontal tiles), **Dropdown**, **Between (numeric range slider)**, **Date range / Relative date / Relative time**, **Before/After**, **Hierarchy slicer**, **Single select vs multi-select**, **Search box**. Slicers can be **synced across pages** (View → Sync slicers) and can **interact/cross-filter** with visuals (**Edit interactions**).

*Filter vs Slicer:* **Slicers are visible to the report user**; **filters are mostly set by the author** in the Filters pane (though users can interact).

## 5.4.16 Power BI Reports
**Meaning:** A **report** is a **multi-page collection of visuals** based on **one dataset (semantic model)**, created in Power BI Desktop or the Service. It is **interactive** (unlike a static document).

- **Report Creation:** Get data → Transform → Model → Add visuals (drag fields) → Format → Add slicers → Save `.pbix`.
- **Multiple Report Pages:** tabs at the bottom (Overview, Sales, Customers, Details); **page navigation buttons**, **bookmarks**, **page tooltip pages**.
- **Formatting:** theme/colors, titles, data labels, axes, conditional formatting (color scales, data bars, icons), alignment, consistent layout, mobile layout.
- **Drill-Down:** move **down a hierarchy within the same visual** (Year → Quarter → Month → Day); toggle with arrows (↓, ⇊, ↑) in visual header. Requires a hierarchy on the axis.
- **Drill-Through:** **jump to another detail page filtered by the selected item** (right-click a data point → Drill through → "Product Details"). Set up by placing a field in the **Drill-through** well of the target page.
- **Report Publishing:** Home → **Publish** → choose Workspace in Power BI Service; then share, create app, schedule refresh, **Publish to web** (public, use cautiously), or embed.

## 5.4.17 Power BI Dashboards
**Meaning:** A **dashboard** is a **single page (canvas) in the Power BI Service** made of **tiles** pinned from one or more reports/datasets; a **high-level monitoring view**. **Created in the Service only (not in Desktop).**

- **Dashboard Creation:** In the Service: open a report → **Pin visual** (or Pin live page) → choose **new/existing dashboard**. Or **Create → Dashboard**, then **Add tile** (text, image, web content, video, streaming data).
- **Tiles:** each pinned visual/object is a tile; resizable/movable; clicking opens the source report. Types: visual tile, text box, image, video, web content, **real-time streaming tile**.
- **Pinning Visuals:** hover on a visual → pin icon; **Pin live page** (entire report page, live-updating).
- **Dashboard Sharing:** Share button (give access to specific people), **publish as App** to wide audience, **embed**, **subscribe via email**, **data alerts** on card/gauge/KPI tiles. Recipients typically need **Pro/PPU license** (or content in **Premium/Fabric capacity**).
- **Q&A box** on dashboards: ask questions in natural language.

### Dashboard vs Report in Power BI
| Basis | Report | Dashboard |
|---|---|---|
| **Pages** | **Multiple pages** | **Single page** |
| **Created in** | **Desktop** or Service | **Service only** |
| **Data sources** | **One dataset** per report | **Multiple** reports/datasets (tiles) |
| **Interactivity** | **High** (filters, slicers, drill) | **Limited** (click tile → open report) |
| **Purpose** | **Detailed exploration and analysis** | **Monitoring/overview at a glance** |
| **Alerts** | No | **Yes** (data alerts on tiles) |
| **Visuals** | Many, formatted freely | Pinned snapshots/live tiles |
| **Mobile layout** | Yes | Yes |

## 5.4.18 Power BI Data Refresh
Keeps reports up-to-date.

| Mode | Refresh behavior |
|---|---|
| **Import** | Data cached in the model: **manual or scheduled refresh** (Pro: up to **8 times/day**; Premium/PPU: up to **48 times/day**) |
| **DirectQuery** | No stored data; queries sent on demand; visuals refresh automatically (or page refresh) |
| **Live Connection** | Reads from a published semantic model/SSAS |
| **Streaming datasets** | Real-time push |

**Requirements:** credentials set in dataset settings; **Gateway** for on-premises sources; **Incremental refresh** (refresh only new/changed partitions); **Refresh failure notifications**; **Automatic page refresh** for DirectQuery.

## 5.4.19 Power BI Security

**Row-Level Security (RLS):** restricts **which rows (data)** each user can see.
- **Static RLS:** roles with fixed DAX filters, e.g., role "East Manager": `[Region] = "East"`.
- **Dynamic RLS:** uses the logged-in user: `[ManagerEmail] = USERPRINCIPALNAME()`, so each manager sees their own branch.
- Steps: Modeling → **Manage roles** → define DAX filter → publish → in Service **assign members** to roles → test with **View as**.

**Object-Level Security (OLS):** hides **entire tables or columns** (and their metadata) from certain roles (e.g., hide `Salary` column from non-HR). Configured with external tools (Tabular Editor) and roles.

Other security: workspace roles (Admin/Member/Contributor/Viewer), sensitivity labels, Azure AD/Entra ID authentication, MFA, conditional access, audit logs.

## 5.4.20 Advantages of Power BI
- **Low cost**; free Desktop; affordable Pro
- **Easy to learn**, familiar to Excel users
- Strong **Microsoft integration** (Excel, Teams, Azure, SharePoint, Dynamics)
- Powerful **data modeling + DAX**
- Frequent updates and a big **community**
- **AI features** (Q&A, Key Influencers, Copilot)
- **Cloud, mobile, embedded** options
- Good **security** (RLS)

## 5.4.21 Disadvantages of Power BI
- **Desktop is Windows-only**
- **DAX has a learning curve** (context concepts)
- **Data/size limits** in lower license tiers (e.g., dataset size limits)
- **Visual customization** is less flexible than Tableau
- Sharing requires **Pro/Premium licenses** for viewers
- Performance depends on model design
- Frequent changes can confuse users; limited version control

## 5.4.22 Applications of Power BI
Sales and finance dashboards, **HR analytics**, **education** (results and attendance dashboards), healthcare, retail inventory, manufacturing/supply chain, **marketing campaign analytics**, government/NGO reporting, IT operations monitoring, project/portfolio tracking.

---

# 5.5 OLAP (Online Analytical Processing)

## 5.5.1 Introduction to OLAP
OLAP is the technology that lets users **analyze large volumes of data quickly from multiple perspectives (dimensions)**. Introduced by **E.F. Codd (1993)**. It sits **on top of the data warehouse** and powers pivot tables, dashboards, and ad-hoc analysis.

## 5.5.2 Meaning of OLAP
OLAP provides **fast, interactive, multidimensional analysis** of summarized and historical data, answering questions like *"Show laptop sales by branch by month, then drill into a particular week."*

## 5.5.3 Definition of OLAP
> "OLAP is a category of software technology that enables analysts, managers, and executives to **gain insight into data through fast, consistent, interactive access to a wide variety of possible views of information** transformed from raw data to reflect the real dimensionality of the enterprise." (OLAP Council)

**FASMI test** (Nigel Pendse): **F**ast, **A**nalysis, **S**hared, **M**ultidimensional, **I**nformation.

## 5.5.4 Objectives of OLAP
- Enable **fast multidimensional analysis**
- Support **complex analytical queries** and ad-hoc exploration
- Provide **different views** (by time, product, region)
- Allow **drill/roll** across hierarchy levels
- Support **forecasting, trend analysis, budgeting**
- Reduce dependence on IT for reports

## 5.5.5 Importance of OLAP
- Converts warehouse data into **business-friendly views**
- **Interactive speed** for decision-makers
- Enables **what-if and comparative analysis**
- Foundation for **dashboards and BI**
- Supports **strategic decisions** (planning, budgeting)
- Hides technical complexity (users think in business terms)

## 5.5.6 Characteristics of OLAP
- **Multidimensional** view of data
- **Fast query response** (pre-aggregation)
- **Read-intensive**, mostly non-updated (historical)
- **Summarized** (aggregated) data
- **Hierarchies** and **drill** capability
- **Multi-user** and secure
- **Time-intelligent** (YTD, YoY)
- Handles **complex calculations**

## 5.5.7 Features of OLAP
- Multidimensional data model (cube)
- Slice, dice, drill, roll-up, pivot
- **Aggregation and calculated measures**
- **Hierarchical navigation**
- Fast response, caching, indexes, partitions
- **Time-series** analysis
- Integration with Excel/BI tools (PivotTables)
- Security, **write-back** (in some tools, for planning)

## 5.5.8 Components of OLAP

| Component | Meaning | Example |
|---|---|---|
| **Facts** | **Numeric measurements** of business events (central table) | Sales transactions |
| **Dimensions** | **Perspectives/categories** for analysis | Time, Product, Branch, Customer |
| **Measures** | **Numeric values aggregated** from facts | Sales Amount, Quantity, Profit |
| **Hierarchies** | **Levels within a dimension** | Year > Quarter > Month > Day |
| **OLAP Cube** | **Multidimensional structure** combining dimensions and measures | Sales cube |

## 5.5.9 OLAP Cube

- **Meaning:** a **multidimensional data structure** (not limited to 3 dimensions; "cube" is a metaphor) that stores **pre-aggregated measures** organized by dimensions for **instant retrieval**.
- **Structure:**
```
              Time (Q1, Q2, Q3, Q4)
               ┌────────────────────┐
              /│  cell: Sales of    /│
   Product   / │  Laptop, Kathmandu/ │
  (Laptop,  /  │  in Q2 = 4.2M    /  │
   Phone,  ┌────────────────────┐   │
   TV)     │                    │  /  Branch
           │                    │ /   (Kathmandu, Pokhara, Biratnagar)
           └────────────────────┘
```
- **Dimensions:** the axes (Time, Product, Location).
- **Measures:** the numeric values inside (Sales, Units).
- **Cells:** each **intersection** of one member from every dimension holds the measure value (e.g., Laptop × Biratnagar × Q2 = Rs. 4.2M).
- **Multidimensional Analysis:** viewing/slicing the same data across any combination of dimensions without re-querying raw data.

*Apex cuboid* = total of everything; *base cuboid* = most detailed level; a full cube is a **lattice of cuboids** (all aggregate combinations).

## 5.5.10 OLAP Operations

*Running example: Sales cube with Time (Year > Quarter > Month), Location (Country > Province > City), Product (Category > Item).*

| Operation | Meaning | Example |
|---|---|---|
| **Roll-Up** (drill-up, aggregation) | Move **up a hierarchy** (or remove a dimension) to **less detail** | Monthly sales → Quarterly → Yearly; City → Province → Country |
| **Drill-Down** | Move **down a hierarchy** to **more detail** | Yearly → Quarterly → Monthly → Daily; Country → Province → City |
| **Slice** | **Select ONE value on ONE dimension**, giving a **sub-cube** (one fewer dimension) | `Time = Q1` → all products × locations for Q1 only |
| **Dice** | **Select values on TWO or more dimensions** (a smaller sub-cube) | `Time = Q1 or Q2` AND `Location = Kathmandu or Pokhara` AND `Product = Laptop or Mobile` |
| **Pivot (Rotate)** | **Rotate axes** to view data from a different perspective (swap rows and columns) | Swap Product (rows) and Location (columns) → Location (rows) and Product (columns) |

*Analogy:* Slice = cut one **piece of bread** from the loaf; Dice = cut a **small cube** out of it.

## 5.5.11 Types of OLAP

### A. MOLAP (Multidimensional OLAP)
- **Meaning:** Data (detail + aggregates) is stored in a **proprietary multidimensional array/cube structure**, separate from the warehouse.
- **Architecture:** `Data warehouse / source → ETL → Cube storage (MOLAP server) → Client tools`. Queries go straight to the cube.
- **Characteristics:** pre-calculated aggregations, sparse-array compression, fast, limited by cube size.
- **Advantages:** **Very fast query performance**; excellent for complex calculations; efficient storage via compression of dense data; good slice/dice.
- **Disadvantages:** **Limited data volume** (cube explosion); **cube must be processed/refreshed** (latency, extra step); needs **extra storage** (duplicate data); proprietary formats; not good for very high-cardinality data.
- *Examples:* **SSAS Multidimensional (MOLAP mode), Essbase, IBM Cognos TM1, Power BI Import mode (similar idea)**.

### B. ROLAP (Relational OLAP)
- **Meaning:** Uses a **relational database** (star/snowflake schema); OLAP operations are **translated to SQL queries** on the fly.
- **Architecture:** `Relational DW → ROLAP server (generates SQL, may use aggregate tables) → Client tools`. No separate cube storage.
- **Characteristics:** data stays in RDBMS; dynamic aggregation; scalable; depends on SQL performance.
- **Advantages:** handles **very large data volumes**; **no data duplication**, near real-time; uses existing RDBMS skills and security; easily scalable.
- **Disadvantages:** **slower queries** (SQL joins/aggregations at run time); limited complex calculations; SQL generation can be inefficient; performance depends on aggregate tables and indexing.
- *Examples:* **MicroStrategy, Mondrian (Pentaho), SSAS ROLAP mode, Oracle OLAP (relational), Power BI DirectQuery / Tableau live connection (similar idea)**.

### C. HOLAP (Hybrid OLAP)
- **Meaning:** **Combines MOLAP and ROLAP**: **summarized/aggregated data in a cube (MOLAP)** and **detailed data in the relational DB (ROLAP)**.
- **Architecture:** `Relational DW (details) + MOLAP cube (aggregates)`; queries on summaries go to the cube; drill-through to detail goes to the relational DB.
- **Characteristics:** balance of speed and scalability; flexible.
- **Advantages:** **Fast for summaries** + **scalable for detail**; less storage than full MOLAP; better data volume capacity than MOLAP.
- **Disadvantages:** **More complex** to design and manage; detail queries slower than pure MOLAP; two systems to maintain; possible inconsistencies between layers.
- *Examples:* **SSAS HOLAP mode, Oracle OLAP, SAP BW**.

### D. DOLAP (Desktop OLAP)
- **Meaning:** A **small cube/dataset downloaded and analyzed locally on the user's desktop (client)**, often in a **file** (e.g., `.cub`).
- **Characteristics:** **personal, portable**, works **offline**; data limited to what fits on the client; no real-time server connection.
- **Applications:** analysts working offline or traveling; **small departmental analysis**; personal "what-if" analysis; **Excel PivotTables with offline cube files**, early Cognos PowerPlay cubes, **Excel Power Pivot (local model)**.
- **Limits:** small data volume, limited security/sharing, data may become outdated.

### OLAP Types Comparison

| Basis | MOLAP | ROLAP | HOLAP | DOLAP |
|---|---|---|---|---|
| **Storage** | Multidimensional cube | Relational tables | Cube (summary) + relational (detail) | Local client file |
| **Query speed** | **Fastest** | Slowest | Fast (summaries) | Fast (small data) |
| **Data volume** | Limited | **Very large** | Large | Very small |
| **Data latency** | Needs cube refresh | **Near real-time** | Mixed | Stale (offline) |
| **Storage need** | High (extra copy) | Low | Medium | Low (client) |
| **Complexity** | Medium | Medium | **High** | Low |
| **Examples** | SSAS (MOLAP), Essbase | MicroStrategy, Mondrian | SSAS HOLAP | Excel local cube |

## 5.5.12 Advantages of OLAP
- **Fast, interactive analysis**
- **Multidimensional views** for deeper insight
- Easy **trend/comparative** analysis
- Supports **complex calculations** and **forecasting**
- **Business-friendly** (no SQL needed)
- Consolidated, **consistent** view
- Supports **planning and budgeting**
- Reduces load on operational systems

## 5.5.13 Disadvantages of OLAP
- **High implementation cost and complexity**
- **Cube processing/refresh latency**; not always real-time
- **Data redundancy** and storage (MOLAP)
- **Limited scalability** in MOLAP for huge/high-cardinality data
- **Dimension changes** require redesign/reprocessing
- Needs **skilled** designers
- Not suited for **transaction processing**
- Dependent on **quality of the warehouse data**

## 5.5.14 Applications of OLAP
- **Sales analysis** by product/region/time
- **Financial reporting**, budgeting, consolidation, forecasting
- **Marketing**: campaign and customer analysis, market basket
- **Production/inventory** analysis
- **Healthcare** utilization, **telecom** call analysis, **banking** profitability, **education** result analysis
- **Management reporting** and KPI analysis

## 5.5.15 OLAP vs OLTP

| Basis | **OLAP** | **OLTP** |
|---|---|---|
| **Full form** | Online Analytical Processing | Online Transaction Processing |
| **Purpose** | **Analysis and decision support** | **Day-to-day transactions** |
| **Data** | **Historical, summarized, integrated** | **Current, detailed, operational** |
| **Source** | Data warehouse / cubes | Operational databases |
| **Operations** | Mostly **read** (SELECT, aggregates) | **INSERT, UPDATE, DELETE** and read |
| **Queries** | Complex, long-running | Simple, short, fast |
| **Schema** | **Star/snowflake** (denormalized) | **Normalized** (3NF) |
| **Users** | Analysts, managers, executives | Clerks, cashiers, customers |
| **Data size** | GB → TB/PB | MB → GB |
| **Response time** | Seconds to minutes | Milliseconds |
| **Transactions** | Few | Millions |
| **Design focus** | Query speed on large data | Transaction speed and integrity |
| **Backup** | Occasional | Frequent, critical |
| **Examples** | Sales trend analysis, SSAS, Essbase | ATM withdrawal, POS billing, ticket booking |

---

# 5.6 BI Reporting and Analysis

## 5.6.1 Meaning of BI Reporting
**BI reporting** is the process of **collecting, organizing, and presenting business data** in structured formats (tables, charts, summaries) so that stakeholders can **monitor performance, understand results, and act**.

*Tools:* Power BI, Tableau, Excel, SSRS, Crystal Reports, JasperReports, Looker.

## 5.6.2 Types of Reports

| Report | Purpose | Audience | Example | Typical tools |
|---|---|---|---|---|
| **Operational Reports** | Support **day-to-day operations**; detailed, current | Supervisors, staff | Daily sales report, inventory levels, today's orders, attendance | SSRS, Power BI, Excel |
| **Analytical Reports** | **Analyze data** to find patterns/causes (drill-down, comparisons) | Analysts | Sales trend analysis by product and region; customer segmentation | Power BI, Tableau, OLAP tools |
| **Strategic Reports** | **High-level, long-term**; KPIs vs goals | Executives, board | Market share, 5-year growth, balanced scorecard | Dashboards, scorecards |
| **Financial Reports** | Show **financial position and performance** (often regulated, formal) | Management, auditors, regulators, investors | Profit & Loss, Balance Sheet, Cash Flow, budget vs actual | SAP, Tally, SSRS, Excel, Power BI |
| **Ad Hoc Reports** | **On-demand, one-time**, user-defined to answer a **specific question** | Any business user | "Show customers who bought laptops in Biratnagar last month" | Self-service BI, Excel, SQL |

## 5.6.3 Report Generation Process

```
Define Requirements → Identify Data Sources → Extract/Prepare Data → Build Data Model
   → Design Report (layout, visuals) → Add Calculations/Filters → Test & Validate
        → Publish / Distribute → Collect Feedback → Maintain & Refresh
```

1. **Define purpose, audience, KPIs, and format**
2. **Identify and connect to data sources**
3. **Extract, clean, and transform** data
4. **Model data** (tables, relationships, measures)
5. **Design the report**: layout, charts, tables, formatting
6. **Add filters, parameters, drill options**
7. **Test and validate** accuracy
8. **Publish and share**
9. **Schedule refresh/distribution**
10. **Gather feedback and improve**

## 5.6.4 Automated Reporting
Reports are **generated and updated automatically** without manual work using **scheduled refresh, pipelines, and triggers**.
- **Benefits:** saves time, reduces errors, ensures timeliness and consistency.
- **Tools:** **Power BI scheduled refresh + subscriptions**, **Power Automate**, Tableau extract refresh + subscriptions, **SSRS subscriptions**, Excel Power Query refresh with macros/Power Automate, Python scripts with cron/Airflow, Looker scheduled deliveries.
- *Example:* Every Monday at 8 AM, the sales report refreshes and is emailed as PDF to all branch managers.

## 5.6.5 Interactive Reporting
Reports that let users **explore** rather than just read: **filters, slicers, drill-down/through, cross-highlighting, tooltips, parameters, bookmarks, natural-language Q&A**.
- *Example:* Click "Pokhara" in a bar chart and all visuals update to show only Pokhara.
- *Tools:* Power BI, Tableau, Qlik Sense, Looker Studio.
- *Contrast:* **Static reports** (PDF, printed) cannot be explored.

## 5.6.6 Report Scheduling
Setting **when** reports run/refresh/are sent (daily, weekly, monthly, event-triggered).
- **Components:** data refresh schedule, delivery schedule, time zone, recipients, format (PDF/Excel/link), failure notification.
- **Examples:** Power BI dataset refresh (up to 8/day Pro; 48/day Premium); SSRS subscription (standard/data-driven); Tableau Server extract schedules and subscriptions; Looker Studio scheduled email.
- **Best practice:** schedule **off-peak hours**; refresh data **before** the report delivery time.

## 5.6.7 Report Sharing and Distribution
| Method | Examples |
|---|---|
| **Link sharing / workspace access** | Power BI Service, Tableau Cloud, Looker Studio share link |
| **Apps / portals** | Power BI Apps, SharePoint, intranet portals |
| **Email subscriptions / attachments** | PDF, PPT, Excel attachments |
| **Collaboration tools** | Microsoft Teams, Slack |
| **Embedded** | Embedded in websites/apps (Power BI Embedded, Tableau Embedded) |
| **Export / print** | PDF, Excel, CSV, PowerPoint, printed |
| **Mobile** | Power BI Mobile, Tableau Mobile |
| **Public web (careful)** | Publish to web, Tableau Public |

**Considerations:** **security** (RLS, permissions), **governance**, **licensing**, **version control**, **audience-appropriate format**, **data privacy**.

---

# 5.7 BI Tools Comparison

## Tableau vs Power BI

| Basis | Tableau | Power BI |
|---|---|---|
| **Vendor** | Salesforce | Microsoft |
| **Strength** | **Visual exploration and design flexibility** | **Data modeling, Microsoft integration, affordability** |
| **Ease of learning** | Easy basics; advanced is harder | Easy for Excel users; DAX harder |
| **Cost** | **Higher** per user | **Lower** (free Desktop, low-cost Pro) |
| **Data prep** | Tableau Prep (separate) | **Power Query built-in** |
| **Calculation language** | Calculated fields, LOD, table calcs | **DAX** + M |
| **Data modeling** | Relationships (lighter) | **Strong** (star schema, DAX) |
| **Visual customization** | **Very high** | High (less pixel control) |
| **Data volume** | Good (Hyper extracts) | Good (VertiPaq; limits by tier) |
| **Platform** | Windows + **Mac** desktop | Desktop **Windows only** (Service is web) |
| **Ecosystem** | Salesforce, multi-cloud | Excel, Azure, Teams, SharePoint, Fabric |
| **Sharing** | Server/Cloud/Public | Service/Apps/Embedded |
| **Free option** | Tableau Public (public data only) | Power BI Desktop (free) |
| **Best for** | Data exploration, storytelling, large organizations needing design | Business dashboards, Microsoft shops, budget-conscious |

## Power BI vs Excel

| Basis | Power BI | Excel |
|---|---|---|
| **Primary purpose** | BI/analytics and dashboards | Spreadsheet/calculation |
| **Data volume** | **Millions+ rows** (compressed model) | Limited (≈1M rows/sheet) |
| **Data sources** | Many connectors, scheduled refresh | Many, but manual refresh mainly |
| **Visualization** | Rich, interactive | Basic charts |
| **Modeling** | Relationships, DAX | Power Pivot/formulas |
| **Sharing** | Cloud service, apps, security | File sharing |
| **Real-time/automation** | Yes | Limited |
| **Learning curve** | Medium | Low |
| **Best for** | Dashboards, enterprise reporting | Ad hoc calc, small data, quick analysis |

## Tableau vs Excel

| Basis | Tableau | Excel |
|---|---|---|
| **Purpose** | Visual analytics | Spreadsheet and calculation |
| **Data size** | **Large** | Limited |
| **Visuals** | **Advanced, interactive** | Basic |
| **Speed of building visuals** | Fast drag-and-drop | Manual chart setup |
| **Calculations** | Strong (LOD) but different style | **Highly flexible** cell formulas |
| **Cost** | High | Low (with Office) |
| **Collaboration** | Server/Cloud | OneDrive/file share |
| **Best for** | Exploration, dashboards | Quick, small, financial calculations |

## Power BI vs Qlik Sense

| Basis | Power BI | Qlik Sense |
|---|---|---|
| **Core engine** | VertiPaq columnar, relationship-based filter flow | **Associative engine**: click shows related (white/green) and unrelated (grey) values |
| **Data loading** | Power Query (GUI) | **Load script** (powerful, scriptable) + GUI |
| **Calculation language** | DAX | **Qlik expressions/Set Analysis** |
| **Cost** | Lower | Higher |
| **Ecosystem** | Microsoft | Independent, multi-cloud |
| **Ease of use** | Easier for Excel users | Moderate; scripting needed for advanced |
| **Exploration** | Filter-based | **Free-form associative exploration** (finds hidden relationships) |
| **AI** | Copilot, Q&A | Insight Advisor |

## Desktop BI vs Cloud BI

| Basis | Desktop BI | Cloud BI |
|---|---|---|
| **Deployment** | Installed on the PC (Power BI Desktop, Tableau Desktop) | Web/SaaS (Power BI Service, Tableau Cloud, Looker Studio) |
| **Access** | Local machine | Anywhere via browser/mobile |
| **Collaboration** | Limited (file sharing) | **High** (shared workspaces) |
| **Scalability** | Limited by PC | **Elastic** |
| **Maintenance** | User manages | Vendor manages |
| **Security/governance** | Local | Centralized, role-based |
| **Cost model** | Per license | Subscription/usage |
| **Offline use** | Yes | Mostly no |
| **Use** | **Authoring/design** | **Sharing, consumption, enterprise delivery** |

## Paid BI Tools vs Open-Source BI Tools

| Basis | Paid (Commercial) | Open-Source |
|---|---|---|
| **Examples** | Tableau, Power BI Pro, Qlik, SAS, MicroStrategy, Cognos | **Apache Superset, Metabase, Redash, Pentaho CE, KNIME, BIRT, Grafana, JasperReports Community** |
| **Cost** | License/subscription | Free (but hosting/support cost) |
| **Support** | Vendor support, SLAs | Community; paid support optional |
| **Features** | Polished, rich, AI, enterprise governance | Good, fewer advanced features |
| **Ease of use** | Generally easier, better UI | May need technical setup |
| **Customization** | Limited to vendor features | **Full source code control** |
| **Scalability/security** | Enterprise-ready | Depends on setup |
| **Updates** | Regular | Community-driven |
| **Best for** | Enterprises needing support/features | Startups, learning, budget-limited, custom needs |

## Advantages and Limitations of Each

| Tool | Advantages | Limitations |
|---|---|---|
| **Tableau** | Best-in-class visuals; intuitive exploration; big community; Tableau Public | Expensive; weaker modeling; limited prep without Prep |
| **Power BI** | Cheap; Excel/Microsoft integration; Power Query + DAX; Copilot/AI; frequent updates | Desktop Windows-only; DAX learning curve; size limits in lower tiers |
| **Excel** | Familiar; flexible formulas; quick; cheap | Row limit; error-prone; poor collaboration and governance |
| **Qlik Sense** | Associative exploration; strong scripting; good for data discovery | Higher cost; scripting learning curve; smaller community |
| **Looker / Looker Studio** | Governed semantic layer (LookML); Google integration; Looker Studio is free | LookML needs developers; Studio has limited modeling; Google-centric |
| **SSRS / Crystal Reports** | **Pixel-perfect paginated** reports; scheduling | Less interactive, older style |
| **Apache Superset / Metabase** | Free, open-source, SQL-friendly, easy to embed | Fewer advanced features; need setup/maintenance |
| **SAS** | Powerful analytics, trusted in regulated industries | Very expensive; proprietary language |
| **Python/R** | Unlimited flexibility, free, advanced analytics | Needs coding skills; no built-in enterprise sharing |
| **Grafana** | Excellent real-time monitoring/alerting | Not for business ad-hoc reporting |

---

# 5.8 Practical Implementation of BI Tools

**Scenario / dataset:** *ShopEasy Retail Sales.* Tables: `Sales.csv` (OrderID, OrderDate, ProductID, CustomerID, BranchID, Qty, Amount, Cost), `Products.xlsx` (ProductID, Name, Category, Brand), `Customers.xlsx` (CustomerID, Name, Segment, City), `Branches.csv` (BranchID, Branch, Province).

Both **Power BI** and **Tableau** steps are shown.

## Step 1: Importing Dataset
- **Power BI:** Home → Get Data → Text/CSV (Sales) and Excel (Products, Customers) → **Transform Data** (open Power Query).
- **Tableau:** Connect → Text file (Sales) → add Excel files; Tableau lays them out on the Data Source canvas.
- *Check:* row counts, correct delimiter, headers promoted.

## Step 2: Understanding Data
- Inspect columns, data types, ranges, nulls, distinct counts, relationships among tables.
- **Power BI:** Power Query → View → **Column quality / Column distribution / Column profile**.
- **Tableau:** Data Source tab → preview rows; check types (icons); **Data → View Data**.
- Identify **facts** (Sales) and **dimensions** (Products, Customers, Branches, Date). Define the **business questions** (top products? weak branches? monthly trend? profit margin?).

## Step 3: Data Cleaning
- Remove duplicates (`Remove Rows → Remove Duplicates`), delete rows with null/error in key columns, replace values (`Biratngr` → `Biratnagar`), trim/clean text, fix data types (OrderDate → Date; Amount → Decimal), filter test records, handle missing values (replace null Qty with 0 or remove).
- **Tableau:** Tableau Prep (Clean step) or Data Interpreter, rename fields, change data types, **Group/Edit Aliases** for inconsistent values.

## Step 4: Data Transformation
- Create new columns (`Profit = Amount - Cost`, `Year`, `Month`, `Order Month Name`)
- **Merge** product details into Sales if needed; **Append** monthly files into one table
- Pivot/unpivot, split columns (full address), group by (monthly totals)
- **Power BI:** Add Column → Custom/Conditional/Date; **Applied Steps** record every step.
- **Tableau:** Calculated fields; Prep flows (Join, Union, Pivot, Aggregate).
- Create a **Calendar/Date table** (Power BI: `Calendar = CALENDARAUTO()`).

## Step 5: Data Modeling
- Organize into a **star schema**: `Sales` (fact) with `Products`, `Customers`, `Branches`, `Calendar` (dimensions).
- Ensure each dimension has a **unique key**; remove unnecessary columns; set **data categories** (City, Country); create **hierarchies** (Category > Product; Year > Month > Day).

## Step 6: Creating Relationships
- **Power BI:** Model View → drag `Products[ProductID]` to `Sales[ProductID]` (**one-to-many, single direction**); similarly Customers, Branches, and `Calendar[Date]` to `Sales[OrderDate]` (mark Calendar as date table).
- **Tableau:** On the Data Source canvas, drag tables together and set **Relationships** on key fields (or Joins).
- *Validate:* clicking a Product in a slicer should filter Sales.

## Step 7: Creating Calculated Fields / Measures
**Power BI (DAX):**
```DAX
Total Sales      = SUM(Sales[Amount])
Total Cost       = SUM(Sales[Cost])
Total Profit     = [Total Sales] - [Total Cost]
Profit Margin %  = DIVIDE([Total Profit], [Total Sales])
Total Orders     = DISTINCTCOUNT(Sales[OrderID])
Avg Order Value  = DIVIDE([Total Sales], [Total Orders])
Sales LY         = CALCULATE([Total Sales], SAMEPERIODLASTYEAR('Calendar'[Date]))
YoY Growth %     = DIVIDE([Total Sales] - [Sales LY], [Sales LY])
```
**Tableau (calculated fields):**
```
Profit        = SUM([Amount]) - SUM([Cost])
Profit Margin = [Profit] / SUM([Amount])
Avg Order Val = SUM([Amount]) / COUNTD([OrderID])
```

## Step 8: Creating Charts
| Question | Chart | Fields |
|---|---|---|
| Monthly sales trend | **Line chart** | Month (axis), Total Sales (values) |
| Sales by category | **Bar/column chart** | Category, Total Sales |
| Share of segments | **Donut/pie** | Segment, Total Sales |
| Branch performance | **Map / bar** | Province/Branch, Total Sales, Profit |
| Relationship between sales and profit | **Scatter** | Sales (X), Profit (Y), Product (detail) |
| Region × Month intensity | **Heatmap/matrix** | Branch × Month, color = Sales |
| Headline numbers | **Cards / KPI visual** | Total Sales, Profit, Orders |
| Category > Product share | **Treemap** | Category, Product, size = Sales |

## Step 9: Creating Interactive Dashboards
- **Power BI:** Place cards at the top, line chart + bar chart in the middle, map/matrix at the bottom; add **slicers** (Year, Branch, Category); enable **cross-filtering**; add **drill-down** and **drill-through** pages, **tooltips**, **bookmarks/buttons**; apply a **consistent theme**.
- **Tableau:** New Dashboard → drag worksheets → set **Filter actions** (click to filter), **Highlight actions**, add filters/legends → set size → format.
- Pin visuals to a **Power BI dashboard** in the Service for monitoring tiles.

## Step 10: Applying Filters
- **Visual-level** (Top 10 products), **page-level** (Year = 2026), **report-level** (exclude test branch).
- **Slicers** for user-driven filtering (Year, Branch, Category).
- **Tableau:** Dimension/measure/context filters; Top N; relative date filters.
- **Security filters:** RLS so each Branch Manager sees only their branch.

## Step 11: Generating Reports
- Build multi-page report: **Overview → Product Analysis → Customer Analysis → Branch Analysis → Details**.
- Add titles, notes, last refresh date; export to **PDF/PowerPoint/Excel**; create **paginated report** if a printable format is needed (Power BI Report Builder/SSRS); configure **subscriptions/scheduled email**.

## Step 12: Publishing Reports
- **Power BI:** Home → Publish → choose **Workspace** → in Service set **scheduled refresh** (gateway if on-premises), **share/app**, **RLS roles**, **alerts**, **pin to dashboard**.
- **Tableau:** Server → Publish Workbook → Tableau Cloud/Server (set permissions, extract refresh schedule) or Tableau Public (non-sensitive data only).

## Step 13: Interpreting Business Insights
Read the visuals and convert them into **findings and actions**:

| Observation (what the data shows) | Interpretation (why) | Business action |
|---|---|---|
| Laptop sales fell 20% in Biratnagar in November | Competitor opened nearby; stock shortage | Discount offer, restock, local promotion |
| Mobile accessories have low sales but **high profit margin** | Under-promoted high-margin items | Bundle with phones, feature in marketing |
| 80% of revenue comes from 20% of customers (Pareto) | Loyal premium segment | Loyalty program, retain top customers |
| December sales peak every year (seasonality) | Festival demand | Stock up in November, plan promotions |
| Kathmandu has high sales but low profit % | High discounting/costs | Review pricing and cost structure |

**Good interpretation = observation + reason + recommended action + follow-up metric** (post-decision monitoring: did sales recover after the action?).

### Skills Checklist (Practical exam/lab)
- [ ] Import CSV/Excel into Power BI and Tableau
- [ ] Clean data in Power Query / Prep (remove duplicates, fix types)
- [ ] Build relationships (star schema)
- [ ] Write 5 DAX measures / 5 Tableau calculated fields
- [ ] Create 6+ chart types; add slicers/filters
- [ ] Build a one-page interactive dashboard
- [ ] Publish and set refresh/sharing; apply RLS
- [ ] Write a short insight summary with recommendations

---

# Quick Revision Sheet

**BI tool chain (memorize):**
`OLTP (MySQL, Oracle, SQL Server, ERP/CRM/POS)` → `ETL/ELT (Informatica, Talend, SSIS, Pentaho, NiFi, ADF, Fivetran)` → `Clean (OpenRefine, Power Query, Prep, pandas)` → `Store (Snowflake, BigQuery, Redshift, Synapse, Teradata, S3/Lakehouse)` → `Model/OLAP (SSAS, Essbase, Power BI model, LookML)` → `Analyze (SQL, Excel, DAX, Python, R, SAS, Weka, RapidMiner, KNIME)` → `Visualize/Report (Power BI, Tableau, Qlik, Looker, Excel, SSRS)` → `Describe (Smart Narrative, Copilot, Explain Data, Q&A)` → `Deliver (Service, Cloud, Teams, email, embed)` → **Decide** (what-if, Anaplan, Solver, scorecards) → **Act** (Power Automate, Power Apps, ERP/CRM updates) → **Monitor** (alerts, Grafana, KPI dashboards) → feeds back to OLTP.

**Tableau:** Desktop, Server, Cloud, Public, Prep | Shelves: Rows, Columns, Marks, Filters, Pages | Blue = Discrete, Green = Continuous | Live vs Extract | Filter order: Extract → Data Source → Context → Dimension → Measure → Table calc | Dashboard, Story, Actions.

**Power BI:** Desktop, Service, Mobile, Gateway, Report Builder, Embedded | Power Query (M) → Data Model → DAX → Visuals → Service | Views: Report, Table, Model | Relationships: 1:1, 1:*, *:* | Calculated column (row context, stored) vs Measure (filter context, dynamic) | CALCULATE, FILTER, ALL, RELATED | RLS/OLS | Dashboard (Service, tiles) vs Report (pages).

**OLAP:** Cube = Dimensions + Measures + Cells | Operations: Roll-up, Drill-down, Slice (1 dim), Dice (2+ dims), Pivot | Types: **MOLAP (fast, cube)**, **ROLAP (scalable, SQL)**, **HOLAP (hybrid)**, **DOLAP (desktop)** | OLAP = analysis; OLTP = transactions.

**Reports:** Operational, Analytical, Strategic, Financial, Ad hoc | Automated, Interactive, Scheduled, Distributed.

**Possible exam questions**
1. What are BI tools? Explain their categories with examples.
2. Explain the BI architecture/tool chain from OLTP to decision-making with tools.
3. Explain Tableau's components and interface (shelves, Marks card).
4. Differentiate between live and extract connections; explain Tableau's filter order of operations.
5. Differentiate between dimensions/measures and discrete/continuous in Tableau.
6. Explain Power BI architecture and components.
7. What is Power Query? Differentiate merge and append.
8. Differentiate calculated column and measure; explain row context, filter context, and context transition.
9. Explain DAX functions (CALCULATE, FILTER, ALL, RELATED) with examples.
10. Differentiate Power BI report vs dashboard; explain RLS.
11. Explain OLAP operations with an example; differentiate MOLAP, ROLAP, HOLAP, DOLAP.
12. Differentiate OLAP vs OLTP.
13. Explain types of BI reports; explain automated reporting and scheduling.
14. Compare Tableau vs Power BI; Power BI vs Excel; Desktop vs Cloud BI; paid vs open-source BI tools.
15. Explain the practical steps to build a BI dashboard from a dataset.

---
*End of Unit 5 notes.*
