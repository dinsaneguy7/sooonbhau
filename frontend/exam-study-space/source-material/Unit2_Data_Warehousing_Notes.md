# UNIT 2: DATA WAREHOUSING — Complete Notes

> Business Intelligence | BIM | Tribhuvan University
> Covers every topic in the unit outline: 2.1 → 2.10

---

## Table of Contents

1. [Introduction to Data Warehousing](#21-introduction-to-data-warehousing)
2. [Data Warehouse Concepts](#22-data-warehouse-concepts)
3. [Types of Data Warehouse](#23-types-of-data-warehouse)
4. [Data Warehouse Architecture](#24-data-warehouse-architecture)
5. [ETL (Extract, Transform, Load)](#25-etl-extract-transform-load)
6. [Data Modeling for BI](#26-data-modeling-for-bi)
7. [Data Warehouse Development Process](#27-data-warehouse-development-process)
8. [Advantages of Data Warehousing](#28-advantages-of-data-warehousing)
9. [Disadvantages of Data Warehousing](#29-disadvantages-of-data-warehousing)
10. [Data Warehouse vs Database](#210-data-warehouse-vs-database)

---

# 2.1 Introduction to Data Warehousing

## 2.1.1 Meaning of Data

**Data** is a collection of raw facts, figures, symbols, or observations that have no meaning by themselves until they are processed.

- Examples: `25`, `"Ram"`, `Rs. 5000`, `12-Jan-2026`
- When data is processed and given context, it becomes **information**.
- When information is analyzed and applied, it becomes **knowledge**.

| Level | Example |
|---|---|
| Data | 5000, 4500, 6200 |
| Information | Monthly sales of a shop were Rs. 5000, 4500, 6200 |
| Knowledge | Sales dip in the second month, so run a promotion then |

**Types of data:**
- **Structured**: organized in rows and columns (SQL tables, Excel).
- **Semi-structured**: has tags or keys but no rigid schema (JSON, XML).
- **Unstructured**: no predefined format (images, videos, emails, social media posts).

## 2.1.2 Meaning of Database

A **database** is an organized collection of related data stored electronically so it can be easily accessed, managed, and updated. It is managed by a **DBMS** (Database Management System) such as MySQL, Oracle, SQL Server, PostgreSQL.

- Designed mainly for **day-to-day transactions** (OLTP: Online Transaction Processing).
- Examples: a bank's account records, a school's student records, a shop's billing system.
- Stores **current**, detailed data; optimized for fast insert, update, and delete.

## 2.1.3 Meaning of Data Warehouse

A **data warehouse (DW)** is a large, centralized repository that collects and stores data from **multiple heterogeneous sources** in an organization, cleans and integrates it, and keeps it (including history) specifically for **analysis, reporting, and decision-making**.

Think of it as a **"single source of truth"** for the whole organization.

```
 Sales DB ──┐
 HR DB   ───┤
 Finance DB ┼──►  [ DATA WAREHOUSE ]  ──►  Reports, Dashboards, OLAP, Data Mining
 CRM    ────┤
 Web logs ──┘
```

## 2.1.4 Definition of Data Warehouse

> **Bill Inmon (the "Father of Data Warehousing"):**
> "A data warehouse is a **subject-oriented, integrated, time-variant, and non-volatile** collection of data in support of management's decision-making process."

> **Ralph Kimball:**
> "A data warehouse is a **copy of transaction data specifically structured for query and analysis**."

Key idea: a data warehouse is built for **reading and analyzing**, not for processing everyday transactions.

## 2.1.5 Evolution of Data Warehousing

| Period | Development |
|---|---|
| **1960s** | Mainframes, file-based systems, batch reports. Dartmouth and General Mills develop the terms *dimensions* and *facts*. |
| **1970s** | Relational model (E.F. Codd). Early DBMS. Reports run directly on operational systems. |
| **1980s** | Decision Support Systems (DSS) and Executive Information Systems (EIS). The concept of a separate "business data warehouse" appears (IBM researchers Barry Devlin and Paul Murphy). |
| **1990s** | Bill Inmon publishes *Building the Data Warehouse* (1992). Ralph Kimball publishes *The Data Warehouse Toolkit* (1996). OLAP tools, ETL tools, and data marts become popular. |
| **2000s** | Enterprise DW matures. Appliances (Teradata, Netezza). BI dashboards. Real-time warehousing emerges. |
| **2010s** | Big Data (Hadoop), **Data Lakes**, and **cloud data warehouses** (Amazon Redshift, Google BigQuery, Snowflake). |
| **2020s** | **Data Lakehouse**, ELT, real-time/streaming analytics, AI/ML integration, serverless warehouses. |

**Why it evolved:** running heavy analytical queries on operational databases slowed down business transactions, and data was scattered across many systems. The warehouse separated the two workloads.

## 2.1.6 Characteristics of Data Warehouse

Bill Inmon's four classic characteristics:

### 1. Subject-Oriented
Data is organized around **major business subjects** (Customer, Product, Sales, Supplier) rather than around applications or processes (billing, inventory).
- Focuses on *analysis of a subject*, not day-to-day operations.
- Example: A "Sales" subject gathers all sales data regardless of which system produced it.
- Irrelevant operational details are excluded.

### 2. Integrated
Data from different sources is combined into one **consistent** format.
- Resolves differences in naming (`cust_id`, `customer_no`, `CID`), formats (`M/F` vs `Male/Female`), units (kg vs lb), and data types.
- Example: Gender stored as `1/0` in one system and `M/F` in another becomes `M/F` everywhere in the DW.

### 3. Time-Variant
Data is stored with a **time dimension** so that **historical** data is available (typically 5-10 years or more).
- Every record is associated with a date/time.
- Enables trend analysis, year-over-year comparison, forecasting.
- Operational DBs keep only current data; a DW keeps history.

### 4. Non-Volatile
Once data is loaded, it is **not changed or deleted** by users; it is only **read** (and periodically appended).
- No frequent insert/update/delete as in OLTP.
- Preserves history and gives consistent results for repeated queries.
- Only two operations are mainly performed: **initial loading** and **read access**.

> **Memory trick: "SITN"** — Subject-oriented, Integrated, Time-variant, Non-volatile.

## 2.1.7 Features of Data Warehouse

- Centralized, large-volume storage
- Supports complex queries and **OLAP** (multidimensional analysis)
- Stores **historical** and summarized data
- Uses **denormalized / dimensional** structure for fast reading
- **High query performance** through indexing, partitioning, aggregation
- Data cleansing and quality assurance built in
- Supports **data mining**, reporting, and dashboards
- Separate from operational systems (no impact on OLTP performance)
- Maintains **metadata** (data about data)
- Supports security and access control
- Scalable (especially cloud DWs)

## 2.1.8 Objectives of Data Warehousing

1. Provide a **single, consistent view** of organizational data.
2. Support **faster and better decision-making**.
3. Integrate data from multiple, heterogeneous sources.
4. Store and preserve **historical data** for trend analysis.
5. Improve **data quality and consistency**.
6. Separate analytical workload from operational workload.
7. Enable **self-service reporting** and analytics for business users.
8. Provide a foundation for **BI, OLAP, and data mining**.
9. Reduce time needed to produce reports.

## 2.1.9 Functions of Data Warehouse

| Function | Description |
|---|---|
| **Data extraction** | Collecting data from various sources |
| **Data cleaning** | Removing errors, duplicates, inconsistencies |
| **Data transformation** | Converting into a common format/structure |
| **Data loading** | Putting data into the warehouse |
| **Data storage** | Organizing and storing integrated, historical data |
| **Data integration** | Merging data from different sources |
| **Metadata management** | Maintaining definitions, lineage, rules |
| **Query and reporting** | Providing access for analysis |
| **Data access / OLAP** | Slice, dice, drill-down, roll-up |
| **Security and backup** | Protecting and recovering data |
| **Data archiving** | Moving old data to cheaper storage |

## 2.1.10 Importance of Data Warehouse in BI

Business Intelligence needs **clean, integrated, historical data**. The data warehouse is the **foundation** of BI.

- **Foundation for BI tools**: dashboards (Power BI, Tableau), reports, and OLAP cubes all read from the DW.
- **Single source of truth** → everyone sees the same numbers.
- **Trend and pattern discovery** from historical data.
- **Better strategic planning** (forecasting, KPIs, performance tracking).
- **Improved customer insight** (segmentation, buying behavior).
- **Competitive advantage** through faster, evidence-based decisions.
- **Fast query response** for large analytical queries.
- **Supports advanced analytics**: data mining, predictive modelling, machine learning.

```
Sources → ETL → DATA WAREHOUSE → BI Tools → Decisions
```

---

# 2.2 Data Warehouse Concepts

## 2.2.1 Operational Database

A database that supports the **day-to-day operations** of a business (OLTP systems).

- Stores **current, detailed** data
- **Normalized** (to avoid redundancy)
- Optimized for **fast read/write of small transactions**
- Many concurrent users (clerks, tellers, cashiers)
- Examples: ATM transactions, online order entry, hotel booking, POS billing

## 2.2.2 Analytical Database

A database designed for **querying and analysis** (OLAP systems) rather than transactions.

- Stores **historical, summarized, integrated** data
- **Denormalized** (star/snowflake schemas)
- Optimized for **complex read-heavy queries**
- Fewer users (managers, analysts)
- A data warehouse is the primary type of analytical database.

## 2.2.3 Data Mart

A **smaller, subject-specific subset** of a data warehouse that serves a particular department or business function (Sales, Marketing, Finance, HR).

- Faster and cheaper to build than a full DW.
- Focused on a single group of users.
- Can be **dependent** (fed from the EDW), **independent** (fed directly from sources), or **hybrid**.

```
            ┌─► Sales Data Mart
   EDW  ────┼─► Marketing Data Mart
            └─► Finance Data Mart
```

## 2.2.4 Enterprise Data Warehouse (EDW)

A **centralized warehouse for the entire organization** that integrates data from all business units and provides a unified view across the enterprise.

- Large, complex, covers all subjects
- Serves as the source for data marts
- Governed centrally

## 2.2.5 Operational Data Store (ODS)

An **intermediate database** that integrates **current (near real-time)** data from multiple operational sources for **operational reporting** before it goes to the DW.

- Holds **current or very recent data** (hours/days), not long history
- Data **can be updated**, unlike a DW
- Used for real-time/operational reporting and as a **staging area** for the DW
- Example: a call center viewing a customer's latest transactions across systems

## 2.2.6 Metadata

**Metadata = "data about data."** It describes the structure, meaning, origin, and rules of warehouse data. It is the **"map" or "catalog"** of the warehouse.

| Type | Description | Example |
|---|---|---|
| **Technical metadata** | Table/column names, data types, indexes, ETL mappings, schedules | `Sales.Amount DECIMAL(10,2)` |
| **Business metadata** | Business definitions, rules, ownership, KPIs | "Net Sales = Gross Sales - Returns" |
| **Operational metadata** | Load times, job status, record counts, errors, usage | "Load finished 2:00 AM, 1.2M rows" |

**Importance:** helps users find and understand data, supports ETL development, data lineage, data governance, and impact analysis.

## 2.2.7 Data Repository

A **general term for a storage location** where data is collected and managed. It can be a database, data warehouse, data mart, data lake, or file system.

- Provides centralized storage, easier backup, and consistent access.
- A data warehouse is a *type* of data repository designed for analytics.

## 2.2.8 Data Lake

A **centralized repository that stores vast amounts of raw data in its native format**, whether structured, semi-structured, or unstructured, until it is needed.

- Uses **schema-on-read** (structure applied when data is read)
- Stores logs, images, videos, IoT data, social media, JSON, CSV, etc.
- Low-cost storage (Hadoop HDFS, Amazon S3, Azure Data Lake)
- Used by data scientists for machine learning and exploration
- Risk: can become a **"data swamp"** if not governed

## 2.2.9 Data Lakehouse

A **modern architecture combining the best of data lakes and data warehouses**: the low-cost, flexible storage of a lake with the structure, ACID transactions, and performance of a warehouse.

- One platform for BI, analytics, and AI/ML
- Supports structured and unstructured data
- Examples/technologies: Databricks (Delta Lake), Apache Iceberg, Apache Hudi, Snowflake
- Reduces data duplication and the need for separate lake + warehouse systems

## 2.2.10 Data Warehouse Lifecycle

The stages through which a DW project goes from idea to operation (Kimball-style lifecycle):

```
1. Project Planning
2. Business Requirements Definition
3. Technical Architecture Design
4. Product Selection and Installation
5. Dimensional Modeling
6. Physical Design
7. ETL Design and Development
8. BI Application Specification & Development
9. Deployment
10. Maintenance and Growth
        ▲_________ Project Management (throughout) _________▲
```

Simplified view: **Plan → Analyze → Design → Build (ETL) → Test → Deploy → Maintain/Evolve**. The cycle is **iterative**; new business needs lead to new increments.

---

# 2.3 Types of Data Warehouse

## 2.3.1 Enterprise Data Warehouse (EDW)

**Meaning:** A centralized warehouse that stores integrated data from across the whole organization and provides decision support for all departments.

**Characteristics**
- Organization-wide scope
- Integrates all subject areas
- Detailed and summarized data
- Centrally managed and governed
- Feeds data marts

**Advantages**
- Single, consistent version of the truth
- Enterprise-wide analysis and cross-department reporting
- Strong data governance and security
- Eliminates data silos

**Limitations**
- Very expensive and time-consuming to build
- Complex to design and maintain
- Needs strong top-management commitment
- Slow to respond to changing departmental needs

## 2.3.2 Data Mart

**Meaning:** A subset of a data warehouse focused on one department or subject.

**Characteristics**
- Small, subject-specific
- Faster response for its users
- Built from the EDW (dependent) or sources (independent)
- Limited data volume

**Advantages**
- Quick and low-cost to build
- Better performance for focused queries
- Easy to understand and use
- Departmental control and customization

**Limitations**
- Narrow scope; limited cross-department view
- Independent marts can cause **data silos** and inconsistent definitions
- Duplication of data and effort
- Hard to integrate later if poorly planned

## 2.3.3 Virtual Data Warehouse

**Meaning:** A set of **views over operational databases** that gives the appearance of a warehouse without physically moving or copying the data (also called *data federation / virtualization*).

**Characteristics**
- No separate physical storage of integrated data
- Queries run against the source systems in real time
- Fast to set up; minimal storage
- Depends on source system performance

**Applications**
- Quick prototyping before a full DW
- Real-time reporting on current data
- Small organizations with limited budget
- Combining data across systems for ad-hoc analysis

*Drawback:* heavy queries slow down operational systems; no historical storage.

## 2.3.4 Data Warehouse vs Data Lake

| Basis | Data Warehouse | Data Lake |
|---|---|---|
| **Data type** | Structured (processed) | Structured, semi-, and unstructured (raw) |
| **Schema** | **Schema-on-write** (defined before loading) | **Schema-on-read** (defined when read) |
| **Processing** | ETL | ELT |
| **Users** | Business analysts, managers | Data scientists, engineers, analysts |
| **Purpose** | BI, reporting, dashboards | ML, exploration, big data analytics |
| **Cost** | Higher storage cost | Low-cost storage |
| **Flexibility** | Less flexible, structured | Highly flexible |
| **Data quality** | High, curated | Varies; raw |
| **Performance** | Fast for structured queries | Depends on processing |
| **Examples** | Teradata, Redshift, Snowflake | Hadoop HDFS, Amazon S3, Azure Data Lake |

---

# 2.4 Data Warehouse Architecture

## 2.4.1 Meaning of Data Warehouse Architecture

The **overall design/structure** that defines how data flows from sources into the warehouse and out to users: its **components, layers, and their interactions**. A good architecture ensures scalability, performance, security, and data quality.

## 2.4.2 Components of Architecture

```
┌───────────────────────────────────────────────────────────┐
│ PRESENTATION LAYER   Reports | Dashboards | OLAP | Mining │
├───────────────────────────────────────────────────────────┤
│ DATA ACCESS LAYER    Query tools, OLAP servers, APIs      │
├───────────────────────────────────────────────────────────┤
│ METADATA LAYER       Definitions, mappings, lineage       │
├───────────────────────────────────────────────────────────┤
│ DATA STORAGE LAYER   Warehouse | Data Marts | Cubes       │
├───────────────────────────────────────────────────────────┤
│ DATA STAGING LAYER   Extract → Clean → Transform (ETL)    │
├───────────────────────────────────────────────────────────┤
│ DATA SOURCE LAYER    ERP | CRM | Files | Web | IoT        │
└───────────────────────────────────────────────────────────┘
```

| Layer | Role |
|---|---|
| **Data Source Layer** | Origin of data: operational DBs, ERP, CRM, flat files, spreadsheets, web logs, external feeds. Heterogeneous formats. |
| **Data Staging Layer** | Temporary area where data is extracted, cleaned, transformed, and prepared. ETL happens here. Not accessible to end users. |
| **Data Storage Layer** | The core warehouse (plus data marts and cubes) storing integrated, historical data in dimensional structure. |
| **Metadata Layer** | Repository of data about data: schema, mappings, business rules, data lineage, ETL logs. |
| **Data Access Layer** | Tools/interfaces that retrieve data: SQL queries, OLAP servers (ROLAP/MOLAP/HOLAP), APIs, connectors. |
| **Presentation Layer** | Front-end tools users see: dashboards, reports, charts, ad-hoc query, data mining tools (Power BI, Tableau). |

## 2.4.3 Types of Data Warehouse Architecture

### A. Single-Tier Architecture
- Aims to **minimize data storage** by removing redundancy.
- Warehouse is essentially a **virtual layer over operational data**; no separation between operational and analytical processing.
- **Rarely used in practice.**

```
Operational Data ──► [Middleware / Virtual DW] ──► Users
```

### B. Two-Tier Architecture
- Separates **data sources** from the **warehouse** (client-server style).
- Tier 1: Source systems + staging/warehouse. Tier 2: Users/analysis tools connect directly to warehouse.
- Better than single-tier, but suffers scalability and connectivity issues with many users.

```
Sources ──► [Staging + Data Warehouse] ──► Front-end tools
  (Tier 1)           (Tier 1/DB)            (Tier 2)
```

### C. Three-Tier Architecture (most widely used)

```
        ┌──────────────────────────────────────────┐
 TOP    │ Front-end: Query, Reports, Analysis,     │
 TIER   │ Data Mining tools                         │
        └────────────────────▲─────────────────────┘
                             │
        ┌────────────────────┴─────────────────────┐
 MIDDLE │ OLAP Server (ROLAP / MOLAP / HOLAP)       │
 TIER   └────────────────────▲─────────────────────┘
                             │
        ┌────────────────────┴─────────────────────┐
 BOTTOM │ Data Warehouse DB Server + Data Marts     │
 TIER   │ ◄── ETL ◄── Operational sources           │
        └──────────────────────────────────────────┘
```

- **Bottom Tier:** the warehouse database server (usually a relational DB). Data is loaded via ETL; includes metadata repository and data marts.
- **Middle Tier:** the **OLAP server** that presents multidimensional views of data.
  - **ROLAP**: relational OLAP (uses relational DB)
  - **MOLAP**: multidimensional OLAP (uses cubes)
  - **HOLAP**: hybrid
- **Top Tier:** the **front-end client layer**: query/reporting tools, analysis tools, data mining tools, dashboards.

## 2.4.4 Architecture Workflow

1. **Identify and connect to data sources** (databases, files, apps).
2. **Extract** data into the **staging area**.
3. **Clean and transform** (remove errors, standardize, integrate).
4. **Load** into the data warehouse (and data marts).
5. **Store** with metadata documenting everything.
6. **Access** through OLAP servers/query engines.
7. **Present** via reports, dashboards, and analysis tools.
8. **Users make decisions**; feedback leads to new requirements.

## 2.4.5 Advantages of Each Architecture

| Architecture | Advantages |
|---|---|
| **Single-tier** | Simple, minimal storage, low cost |
| **Two-tier** | Separates analytical from operational data; simple to implement; good for small organizations |
| **Three-tier** | Highly scalable; better performance; flexible; supports many users; separation of concerns; easy maintenance |

## 2.4.6 Disadvantages of Each Architecture

| Architecture | Disadvantages |
|---|---|
| **Single-tier** | No separation of workloads; poor performance; no history; not suitable for decision support |
| **Two-tier** | Limited scalability; connectivity and performance problems with many users |
| **Three-tier** | More complex and costly to design and manage; needs more hardware/skills |

## 2.4.7 Comparison of Architectures

| Basis | Single-Tier | Two-Tier | Three-Tier |
|---|---|---|---|
| **Layers** | 1 | 2 | 3 (bottom, middle, top) |
| **Separation of OLTP/OLAP** | No | Partial | Yes |
| **Scalability** | Very low | Limited | High |
| **Performance** | Poor | Moderate | Good |
| **Complexity / cost** | Lowest | Medium | Highest |
| **OLAP server** | None | None / client side | Dedicated middle tier |
| **Use** | Rare/prototype | Small business | Enterprise standard |

---

# 2.5 ETL (Extract, Transform, Load)

## 2.5.1 Introduction to ETL

ETL is the **process that moves data from source systems into the data warehouse**. It is the "plumbing" of data warehousing and typically consumes **60-80% of a DW project's effort**.

```
 SOURCES ──► EXTRACT ──► [STAGING] ──► TRANSFORM ──► LOAD ──► DATA WAREHOUSE
```

## 2.5.2 Definition of ETL

**ETL (Extract, Transform, Load)** is a data integration process that **extracts** data from multiple sources, **transforms** it into a consistent, clean, and usable format, and **loads** it into a target data warehouse or repository.

## 2.5.3 Objectives of ETL

- Collect data from heterogeneous sources
- Improve **data quality** (clean, validate)
- Integrate data into a **consistent format**
- Apply **business rules**
- Load data efficiently into the DW
- Maintain history and support incremental updates
- Automate and schedule recurring data pipelines

## 2.5.4 Characteristics of ETL

- **Automated and repeatable** (scheduled jobs)
- Handles **large volumes** of data
- **Data quality focused**
- Supports **multiple source types**
- Includes **error handling, logging, and auditing**
- Scalable and performance-tuned
- Maintains **data lineage** and metadata
- Supports **batch** (and increasingly real-time) processing

## 2.5.5 Components of ETL

| Component | Purpose |
|---|---|
| **Source systems** | Where data originates |
| **Extraction module** | Reads/pulls data |
| **Staging area** | Temporary workspace between source and DW |
| **Transformation engine** | Cleans, converts, integrates |
| **Loading module** | Writes data into the DW |
| **Metadata repository** | Mappings, rules, lineage |
| **Scheduler / workflow manager** | Automates and orders jobs |
| **Error handling & logging** | Tracks failures and audit trails |

## 2.5.6 Extract

**Meaning of Extraction:** Reading and collecting the required data from one or more source systems without disturbing their normal operation.

**Data Sources:** relational databases (Oracle, MySQL), ERP/CRM systems, flat files (CSV, TXT), spreadsheets, XML/JSON, web services/APIs, web logs, social media, IoT/sensors.

| Type | Description | Use |
|---|---|---|
| **Full Extraction** | Entire dataset is extracted every time | Small sources; first-time load |
| **Incremental Extraction** | Only new/changed data since last extraction (using timestamps, version numbers, flags) | Large sources; regular refresh |
| **Change Data Capture (CDC)** | Detects and captures **inserts, updates, deletes** as they happen (via database logs, triggers, or timestamps) so only changes are moved | Near real-time, efficient loads |

**Extraction Methods:**
- **Logical extraction:** *full* or *incremental*.
- **Physical extraction:** *online* (directly from source) or *offline* (from exported files/dumps).
- Techniques: timestamp comparison, triggers, log-based CDC, snapshot comparison, API calls, file transfer.

## 2.5.7 Transform

**Meaning of Transformation:** Applying rules and functions to convert extracted data into the right **format, structure, and quality** for the warehouse. The most complex step.

| Operation | Explanation | Example |
|---|---|---|
| **Data Cleaning** | Fix errors, handle missing values, remove noise | Replace NULL age with average; fix "Kathmndu" to "Kathmandu" |
| **Data Filtering** | Select only required rows/columns | Keep only 2020+ records |
| **Data Validation** | Check data meets rules/constraints | Age between 0-120; valid email format |
| **Data Standardization** | Uniform formats/codes/units | Dates to `YYYY-MM-DD`; "Nepal"/"NEP"/"NP" to "Nepal" |
| **Data Normalization** | Scale values to a common range (or organize to reduce redundancy) | Scale salary to 0-1 |
| **Data Aggregation** | Summarize detail data | Daily sales to monthly total |
| **Data Deduplication** | Remove duplicate records | Two entries of same customer merged |
| **Data Formatting** | Change data types/layout | String to date; split full name into first/last |
| **Data Integration** | Combine data from multiple sources | Join CRM customer with billing data |
| **Data Enrichment** | Add value from external/derived data | Add region from postal code; compute age from DOB |

Other common transformations: **derivation** (calculated fields), **splitting/merging fields**, **sorting**, **lookups/joins**, **surrogate key generation**, **pivoting**.

## 2.5.8 Load

**Meaning of Loading:** Writing the transformed data into the target data warehouse (fact and dimension tables).

| Type | Description |
|---|---|
| **Initial Load** | First-time population of the DW with all historical data |
| **Full Load** | Entire target is erased and reloaded each time (simple, but slow for big data) |
| **Incremental Load** | Only new/changed records are added/updated (faster, preferred) |
| **Batch Loading** | Data loaded at scheduled intervals (nightly, weekly) in bulk |
| **Real-Time Loading** | Data loaded continuously/near-instantly as it arrives (streaming) |

**Load strategies:** insert-only (append), update existing, **upsert** (update + insert), refresh.

## 2.5.9 ETL Process and Steps

1. **Identify sources** and requirements
2. **Extract** data into staging
3. **Profile and analyze** data quality
4. **Clean** data
5. **Transform** (standardize, derive, aggregate, integrate)
6. **Validate** results against rules
7. **Load** into dimension tables, then fact tables
8. **Verify** counts and quality (reconciliation)
9. **Log, audit, and handle errors**
10. **Schedule and monitor** the job; maintain metadata

> **Tip:** Dimension tables are loaded **before** fact tables so foreign keys exist.

## 2.5.10 ETL Tools

| Tool | Description |
|---|---|
| **Informatica PowerCenter** | Leading enterprise ETL tool; strong in performance, metadata management, scalability; commercial |
| **Talend** | Open-source/commercial; drag-and-drop; generates Java code; good for big data and cloud |
| **Microsoft SSIS** (SQL Server Integration Services) | Microsoft's ETL; tightly integrated with SQL Server; visual designer |
| **Pentaho (Kettle / PDI)** | Open-source; visual design; includes reporting/BI suite |
| **Apache NiFi** | Open-source; flow-based, real-time data routing and streaming; web UI; strong for IoT and data flows |

Others: IBM DataStage, Oracle Data Integrator, AWS Glue, Azure Data Factory, Fivetran, dbt.

## 2.5.11 Advantages of ETL

- Improves **data quality and consistency**
- Automates data movement, saving time
- Integrates data from many sources
- Provides clean, analysis-ready data
- Supports compliance and auditing (lineage)
- Reduces load on source systems (processing outside them)
- Handles large volumes and complex rules

## 2.5.12 Disadvantages of ETL

- **Time-consuming and costly** to design and maintain
- Needs skilled developers
- Batch ETL can cause **data latency** (not real-time)
- Rigid: changes in source schema may break pipelines
- Transformation server can become a bottleneck
- Complex error handling and debugging

## 2.5.13 ETL vs ELT

**ELT (Extract, Load, Transform):** data is loaded **raw into the target first** and transformed **inside** the warehouse/lake using its processing power.

| Basis | ETL | ELT |
|---|---|---|
| **Order** | Extract → Transform → Load | Extract → Load → Transform |
| **Transformation location** | Separate ETL/staging server | Inside target (DW/lake) |
| **Data volume** | Small to medium | Large / big data |
| **Data type** | Mostly structured | Structured and unstructured |
| **Speed of loading** | Slower (transform first) | Faster (load raw) |
| **Schema** | Schema-on-write | Schema-on-read |
| **Storage** | Only clean data stored | Raw + transformed stored |
| **Typical platform** | Traditional on-premise DW | Cloud DW / Data Lake (Snowflake, BigQuery) |
| **Cost** | Needs transformation infrastructure | Uses target's compute; storage cost higher |
| **Maturity** | Older, well-established | Newer, growing |

---

# 2.6 Data Modeling for BI

## 2.6.1 Meaning of Data Modeling

**Data modeling** is the process of creating a **visual/structural representation** of data: its entities, attributes, and relationships, to define how data is stored, organized, and accessed. In a DW, it designs structures that make **analysis fast and easy**.

## 2.6.2 Objectives of Data Modeling

- Define data structure clearly
- Represent business requirements accurately
- Ensure data **consistency and integrity**
- Support efficient querying and reporting
- Provide a blueprint for database/ETL development
- Improve communication between business and technical teams
- Reduce redundancy and errors

## 2.6.3 Importance of Data Modeling

- Serves as a **blueprint** for DW design
- Improves **query performance**
- Makes data easier for users to understand
- Reduces development time and cost
- Supports **scalability** and future change
- Ensures good data quality and governance
- Facilitates documentation and maintenance

## 2.6.4 Characteristics of Data Models

- **Accurate** (reflects business reality)
- **Simple and understandable**
- **Consistent** (naming and rules)
- **Flexible/extensible**
- **Complete** (covers needed data)
- **Non-redundant** (or controlled redundancy)
- **Performance-oriented**

## 2.6.5 Types of Data Models

| Model | Purpose | Details | Audience |
|---|---|---|---|
| **Conceptual** | High-level overview of business entities and relationships | Entities + relationships only; no attributes/keys detail; technology-independent (ER diagram) | Business stakeholders |
| **Logical** | Detailed structure independent of a specific DBMS | Entities, attributes, primary/foreign keys, normalization; data types optional | Analysts, architects |
| **Physical** | Actual implementation in a specific DBMS | Tables, columns, data types, indexes, partitions, constraints, storage | DBAs, developers |

```
Conceptual  ──►  Logical  ──►  Physical
 (what)          (how, abstract)  (how, actual DBMS)
```

## 2.6.6 Dimensional Modeling

A design technique (popularized by **Ralph Kimball**) that organizes data into **facts** and **dimensions** to optimize **query performance and ease of understanding** for analysis.

| Term | Meaning | Example |
|---|---|---|
| **Facts** | Numeric, measurable business events/transactions | A sale |
| **Dimensions** | Descriptive context for facts: *who, what, where, when, how* | Customer, Product, Store, Time |
| **Measures** | The numeric values within facts that are analyzed (aggregated) | Sales Amount, Quantity, Profit |
| **Attributes** | Descriptive characteristics of a dimension | Product Name, Color, Category |
| **Hierarchies** | Levels of organization within a dimension, enabling drill-down/roll-up | Year → Quarter → Month → Day; Country → Province → District → City |
| **Granularity** | The **level of detail** stored in the fact table | Per transaction line vs daily vs monthly total |

**Granularity note:** finer grain = more detail and flexibility but larger storage. Decide grain **first** when designing a fact table. Example: "one row per product per sale line item."

## 2.6.7 Types of Dimensional Schema

### 1. Star Schema
A central **fact table** surrounded by **denormalized dimension tables**, joined by foreign keys. Looks like a star.

```
            Dim_Time
               │
 Dim_Product ──┼── FACT_SALES ── Dim_Customer
               │
            Dim_Store
```
- Simple, fewer joins, fast queries
- Dimensions denormalized (some redundancy)

### 2. Snowflake Schema
Dimension tables are **normalized into multiple related sub-tables**, forming a snowflake shape.

```
 Dim_Category ── Dim_Product ──┐
                               ├── FACT_SALES ── Dim_Customer ── Dim_City ── Dim_Country
 Dim_Brand ───────────────────┘
```
- Less redundancy, saves storage
- More joins, more complex, slower queries

### 3. Fact Constellation Schema (Galaxy Schema)
**Multiple fact tables share common dimension tables.** Used for complex, multi-process warehouses.

```
 FACT_SALES ──┐              ┌── FACT_SHIPPING
              ├─ Dim_Time ───┤
              ├─ Dim_Product ┤
 FACT_SALES ──┘ Dim_Customer └── FACT_SHIPPING
```
- Models multiple business processes
- Most complex; flexible

## 2.6.8 Fact Tables

**Meaning:** The central table of a dimensional model that stores **quantitative measures** of business processes, with **foreign keys** to dimension tables.

**Characteristics**
- Contains **numeric measures** + **foreign keys**
- Very large (millions/billions of rows)
- Rows are typically **narrow** and numerous
- Defined by its **grain**
- Primary key is often a composite of foreign keys
- Mostly additive data, grows over time

**Types of Facts (measures)**
| Type | Description | Example |
|---|---|---|
| **Additive** | Can be summed across **all** dimensions | Sales amount, quantity |
| **Semi-additive** | Can be summed across **some** dimensions, not time | Account balance, inventory level |
| **Non-additive** | Cannot be summed meaningfully | Ratios, percentages, unit price |

**Types of Fact Tables**
| Type | Description | Example |
|---|---|---|
| **Transaction fact table** | One row per transaction/event at lowest grain | Each sales line item |
| **Periodic snapshot** | One row per entity per fixed period | Monthly account balance |
| **Accumulating snapshot** | One row per process lifecycle, updated as milestones occur | Order: placed → shipped → delivered |
| **Factless fact table** | Records events with **no numeric measures** | Student attendance, product promotion coverage |

## 2.6.9 Dimension Tables

**Meaning:** Tables that hold **descriptive attributes** providing context to facts; used to filter, group, and label data in reports.

**Characteristics**
- Wide (many columns), fewer rows than fact tables
- Mostly textual/descriptive attributes
- Has a **surrogate key** (primary key) as artificial identifier
- Denormalized (in star schema)
- Contains hierarchies
- Changes slowly over time

**Types of Dimensions**
| Type | Description |
|---|---|
| **Conformed dimension** | Shared consistently across multiple fact tables/data marts (e.g., Date, Customer) |
| **Junk dimension** | Combines low-cardinality flags/indicators into one table |
| **Degenerate dimension** | Dimension key stored in the fact table with no own table (e.g., invoice number) |
| **Role-playing dimension** | Same dimension used multiple times in different roles (Date as Order Date, Ship Date) |
| **Slowly Changing Dimension (SCD)** | Handles attribute changes over time (see below) |
| **Mini-dimension** | Splits rapidly changing attributes into a separate small dimension |

**Slowly Changing Dimensions (SCD)**
- **Type 0:** never changes.
- **Type 1:** overwrite old value (no history).
- **Type 2:** add new row with versioning/effective dates (**full history**).
- **Type 3:** add a new column to keep previous value (limited history).

**Dimension Hierarchies**
Organized levels in a dimension enabling **drill-down** (summary to detail) and **roll-up** (detail to summary).
- Time: Year > Quarter > Month > Week > Day
- Geography: Country > Province > District > Municipality > Ward
- Product: Category > Sub-category > Brand > Product

## 2.6.10 Comparison of Star and Snowflake Schema

| Basis | Star Schema | Snowflake Schema |
|---|---|---|
| **Structure** | Fact table + single-level denormalized dimensions | Fact table + normalized, multi-level dimensions |
| **Normalization** | Denormalized | Normalized (up to 3NF) |
| **Redundancy** | Higher | Lower |
| **Storage** | More space | Less space |
| **Joins** | Fewer | More |
| **Query performance** | Faster | Slower |
| **Complexity** | Simple, easy to understand | Complex |
| **Maintenance** | Harder to maintain data integrity updates | Easier updates (change in one place) |
| **ETL effort** | Simpler | More complex |
| **Best for** | BI/reporting, speed, simplicity | Large dimensions, storage concern |

---

# 2.7 Data Warehouse Development Process

```
Requirement Analysis → Source Identification → Data Modeling → ETL Development
        → Warehouse Design → Data Loading → Testing & Validation
                → Deployment → Maintenance
```

| Phase | Activities |
|---|---|
| **1. Requirement Analysis** | Identify business goals, KPIs, reporting needs, user expectations, scope, budget; interview stakeholders. Output: requirements document. |
| **2. Source Identification** | Locate and assess data sources; check availability, quality, formats, volume, access rights; do data profiling. |
| **3. Data Modeling** | Create conceptual, logical, and physical models; define facts, dimensions, grain, schema (star/snowflake). |
| **4. ETL Development** | Design and build extraction, transformation, and loading jobs; mapping, rules, error handling, scheduling. |
| **5. Warehouse Design** | Design physical architecture: hardware/cloud, DBMS, storage, indexing, partitioning, security, metadata, OLAP layer. |
| **6. Data Loading** | Perform initial historical load, then periodic incremental loads. |
| **7. Testing and Validation** | Verify data accuracy, completeness, ETL correctness, performance, security, user acceptance testing (UAT), reconciliation with source. |
| **8. Deployment** | Release to users; install BI tools/reports; train users; go-live. |
| **9. Maintenance** | Monitor performance, fix issues, tune, backup, apply changes/new sources, handle growth, update documentation. |

**Development approaches:** *Top-down* (Inmon: build EDW first, then marts), *Bottom-up* (Kimball: build marts first, integrate via conformed dimensions), *Hybrid*.

---

# 2.8 Advantages of Data Warehousing

| Advantage | Explanation |
|---|---|
| **Centralized Data Storage** | Data from many sources in one place; single source of truth; removes silos |
| **Historical Data Analysis** | Stores years of data for trends, comparisons, and forecasting |
| **Improved Data Quality** | Cleaning, validation, and standardization during ETL give accurate, reliable data |
| **Better Decision-Making** | Timely, accurate, integrated information supports strategic and tactical decisions |
| **Faster Analytical Queries** | Dimensional design, indexing, and separation from OLTP give high-speed queries |
| **Data Consistency** | Uniform definitions, formats, and rules across the organization |

**Additional benefits:** reduced load on operational systems, improved ROI, better customer insight, competitive advantage, supports data mining and AI, regulatory compliance and audit trail.

---

# 2.9 Disadvantages of Data Warehousing

| Disadvantage | Explanation |
|---|---|
| **High Development Cost** | Expensive hardware/software, skilled staff, ETL tools, licenses, long implementation |
| **Complex Implementation** | Requires careful planning, modeling, and integration; many projects fail or overrun |
| **Data Maintenance** | Ongoing monitoring, ETL upkeep, handling source changes, security, backups |
| **Data Integration Challenges** | Different formats, quality problems, and inconsistent definitions across sources are hard to reconcile |
| **Storage Requirements** | Huge volumes of historical and summarized data demand large, costly storage |
| **Data Latency** | Data is loaded in batches, so it may not be fully up-to-date (not real-time) |

**Others:** privacy/security risks from centralizing sensitive data, user resistance and training needs, risk of over-reliance on poor-quality data if ETL is weak.

---

# 2.10 Data Warehouse vs Database

| Basis | Database (Operational / OLTP) | Data Warehouse (Analytical / OLAP) |
|---|---|---|
| **Definition** | Organized collection of data for daily operations | Integrated repository of historical data for analysis |
| **Purpose** | Run business transactions (record, update) | Support analysis, reporting, decision-making |
| **Data Structure** | Normalized (3NF), many tables, entity-relationship | Denormalized dimensional (star/snowflake), facts and dimensions |
| **Data Processing** | OLTP: Online Transaction Processing | OLAP: Online Analytical Processing |
| **Data Nature** | Current, detailed, volatile (frequently changed) | Historical, summarized, integrated, non-volatile |
| **Query Types** | Simple, short, predefined (insert, update, delete, select) | Complex, long, ad-hoc (aggregation, joins, trend analysis), mostly read |
| **Users** | Clerks, cashiers, operational staff, many concurrent users | Managers, analysts, executives; fewer users |
| **Performance** | Optimized for fast transaction speed, high concurrency | Optimized for fast complex query on large data |
| **Data Size** | Megabytes to gigabytes | Gigabytes to terabytes/petabytes |
| **Data Sources** | Single application | Multiple heterogeneous sources |
| **Time Span** | Current (30-90 days) | Years of history |
| **Applications** | Banking, ATM, billing, reservation, inventory, school record systems | Sales trend analysis, customer segmentation, forecasting, KPI dashboards, data mining |
| **Examples** | MySQL, Oracle (as transactional DB) | Snowflake, Amazon Redshift, Google BigQuery, Teradata |

---

# Quick Revision Sheet

**Definition (Inmon):** Subject-oriented, Integrated, Time-variant, Non-volatile collection of data for decision support.

**Architecture layers:** Source → Staging → Storage → Metadata → Access → Presentation.
**3-Tier:** Bottom (DW server) → Middle (OLAP server) → Top (front-end tools).

**ETL:** Extract (full / incremental / CDC) → Transform (clean, filter, validate, standardize, aggregate, dedupe, enrich) → Load (initial / full / incremental / batch / real-time).

**ETL vs ELT:** ETL transforms before loading; ELT loads raw first, then transforms in the target.

**Models:** Conceptual → Logical → Physical.
**Schemas:** Star (simple, fast) | Snowflake (normalized, less redundancy) | Constellation (multiple facts).
**Facts:** additive, semi-additive, non-additive. **Fact tables:** transaction, periodic snapshot, accumulating snapshot, factless.
**Dimensions:** conformed, junk, degenerate, role-playing, SCD (Types 0-3).

**DW vs Lake:** DW = structured, schema-on-write; Lake = raw, schema-on-read. **Lakehouse** = both combined.

**DW vs DB:** DB = OLTP, current, normalized | DW = OLAP, historical, denormalized.

**Possible exam questions**
1. Define data warehouse. Explain its four characteristics.
2. Explain three-tier data warehouse architecture with a diagram.
3. What is ETL? Explain each phase with examples.
4. Differentiate between ETL and ELT.
5. Differentiate between star and snowflake schema with diagrams.
6. Differentiate between data warehouse and database.
7. Explain fact table, dimension table, and types of facts.
8. Compare data warehouse, data mart, data lake, and lakehouse.
9. Discuss the data warehouse development process.
10. Write the advantages and disadvantages of data warehousing.

---
*End of Unit 2 notes.*
