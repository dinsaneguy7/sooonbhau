# UNIT 3: DATA MINING — Complete Notes

> Business Intelligence | BIM | Tribhuvan University
> Covers every topic in the unit outline: 3.1 → 3.11

---

## Table of Contents

1. [Introduction to Data Mining](#31-introduction-to-data-mining)
2. [Data Mining Concepts](#32-data-mining-concepts)
3. [Data Mining Process](#33-data-mining-process)
4. [Data Preprocessing Techniques](#34-data-preprocessing-techniques)
5. [Data Mining Techniques](#35-data-mining-techniques)
6. [Types of Data Mining](#36-types-of-data-mining)
7. [Evaluation of Data Mining Models](#37-evaluation-of-data-mining-models)
8. [Data Mining Tools](#38-data-mining-tools)
9. [Advantages of Data Mining](#39-advantages-of-data-mining)
10. [Disadvantages and Limitations](#310-disadvantages-and-limitations)
11. [Comparison of Data Mining Techniques](#311-comparison-of-data-mining-techniques)

---

# 3.1 Introduction to Data Mining

## 3.1.1 Meaning of Data Mining

**Data mining** is the process of **discovering useful patterns, relationships, trends, and knowledge from large volumes of data** using statistics, machine learning, and database techniques.

The name comes from the analogy of *mining gold from rock*: the "rock" is huge raw data, and the "gold" is hidden, valuable knowledge.

Example: A supermarket analyzes millions of bills and discovers that customers who buy **bread** often also buy **butter**. It places them close together or runs a combo offer.

## 3.1.2 Definition of Data Mining

> "Data mining is the **non-trivial extraction of implicit, previously unknown, and potentially useful information** from data." — *Frawley et al.*

> "Data mining is the process of **analyzing large datasets to discover patterns and establish relationships** to solve business problems."

Key words: *large data*, *automatic/semi-automatic*, *hidden patterns*, *useful knowledge*.

## 3.1.3 History and Evolution

| Period | Stage |
|---|---|
| **1960s** | **Data collection**: computers, tapes, disks; static retrospective data |
| **1970s-80s** | **Data access**: relational databases, SQL; dynamic record-level data |
| **1990s** | **Data warehousing and decision support**: OLAP, multidimensional analysis |
| **Late 1980s-90s** | **Data mining / KDD emerges**: machine learning + statistics + databases; first KDD workshop (1989); term "Knowledge Discovery in Databases" |
| **2000s** | Web mining, text mining, commercial tools (SAS, SPSS, Weka); CRISP-DM standard (1996-2000) |
| **2010s** | **Big Data**, Hadoop/Spark, cloud mining, deep learning |
| **2020s** | AI/ML integration, AutoML, real-time and streaming mining, explainable AI |

Data mining grew from three fields: **Statistics, Machine Learning, and Database Systems**.

## 3.1.4 Objectives of Data Mining

1. Discover **hidden patterns** and relationships in data
2. **Predict** future outcomes and behavior
3. **Classify** data into meaningful groups
4. Identify **unusual** records (fraud, errors)
5. Support **decision-making** with evidence
6. Convert **raw data into knowledge**
7. Reduce risk, cost, and uncertainty
8. Improve customer understanding and business performance

## 3.1.5 Importance of Data Mining

- Handles the **explosion of data** that humans cannot analyze manually
- Gives **competitive advantage** through insight
- Enables **targeted marketing** and personalization
- Detects **fraud** and reduces losses
- Improves **forecasting** and planning
- Supports **scientific and medical discovery**
- Automates analysis, saving time and cost
- Forms the **analytical core of Business Intelligence**

## 3.1.6 Characteristics of Data Mining

- Works on **large volumes** of data
- **Automatic or semi-automatic** discovery
- Finds **hidden, non-obvious** patterns
- **Data-driven** (patterns come from data, not assumptions)
- **Interdisciplinary** (statistics + ML + databases + visualization)
- **Iterative** process
- Results must be **valid, novel, useful, understandable**
- Deals with noisy, incomplete, heterogeneous data

## 3.1.7 Features of Data Mining

- Automated prediction of trends and behaviors
- Automated discovery of previously unknown patterns
- Works with multiple data types (relational, text, spatial, web, time-series)
- Scalable to big data
- Uses algorithms from ML and statistics
- Produces models/rules that can be deployed
- Integrates with data warehouses and BI tools
- Provides visualization of results

## 3.1.8 Functions of Data Mining

| Function | Description |
|---|---|
| **Characterization** | Summarizes general features of a target class |
| **Discrimination** | Compares features of different classes |
| **Classification** | Assigns items to predefined classes |
| **Prediction / Regression** | Forecasts numeric/future values |
| **Clustering** | Groups similar items without predefined labels |
| **Association analysis** | Finds items that occur together |
| **Outlier / anomaly analysis** | Detects unusual data |
| **Trend / evolution analysis** | Studies changes over time |

## 3.1.9 Applications of Data Mining

| Field | Application |
|---|---|
| **Retail / Marketing** | Market basket analysis, customer segmentation, recommendation, campaign targeting |
| **Banking / Finance** | Credit scoring, fraud detection, loan default prediction, risk management |
| **Healthcare** | Disease diagnosis, patient outcome prediction, drug discovery |
| **Telecommunications** | Churn prediction, usage pattern analysis |
| **Education** | Predicting student performance, dropout analysis |
| **E-commerce / Web** | Product recommendations, clickstream analysis |
| **Manufacturing** | Quality control, predictive maintenance |
| **Insurance** | Claim fraud detection, premium pricing |
| **Government / Security** | Crime pattern analysis, tax evasion detection |
| **Social media** | Sentiment analysis, trend detection |

## 3.1.10 Challenges of Data Mining

- **Data quality**: noisy, incomplete, inconsistent data
- **Scalability**: very large, high-dimensional datasets
- **Heterogeneous data sources** and formats
- **Privacy and security** concerns
- **Algorithm complexity** and computational cost
- **Interpretability** of results
- **Overfitting** and false patterns
- Need for **domain expertise**
- **Ethical issues** (bias, misuse)
- Handling **real-time/streaming** data

---

# 3.2 Data Mining Concepts

## 3.2.1 Knowledge Discovery in Databases (KDD)

**KDD** is the **overall process of discovering useful knowledge from data**. Data mining is **one step** (the core step) in this process.

```
Raw Data → [Selection] → Target Data → [Preprocessing] → Clean Data
   → [Transformation] → Transformed Data → [DATA MINING] → Patterns
   → [Interpretation / Evaluation] → KNOWLEDGE
```

**KDD steps:**
1. **Data cleaning**: remove noise and inconsistencies
2. **Data integration**: combine multiple sources
3. **Data selection**: choose relevant data
4. **Data transformation**: convert into suitable forms
5. **Data mining**: apply algorithms to extract patterns
6. **Pattern evaluation**: identify truly interesting patterns
7. **Knowledge presentation**: visualize and report

## 3.2.2 Data Mining vs KDD

| Basis | Data Mining | KDD |
|---|---|---|
| **Scope** | One step (core) of KDD | Complete end-to-end process |
| **Focus** | Applying algorithms to find patterns | Entire discovery pipeline from raw data to knowledge |
| **Includes** | Modeling/pattern extraction | Selection, cleaning, transformation, mining, evaluation, presentation |
| **Output** | Patterns/models | Useful, validated knowledge |
| **Relationship** | Subset of KDD | Superset |

> Many people use both terms interchangeably, but strictly, **KDD ⊃ Data Mining**.

## 3.2.3 Data Patterns

A **pattern** is a **regularity or repeated structure** found in data.

Examples: "Customers who buy laptops often buy bags"; "Sales rise every December."

A pattern is **interesting** if it is valid, novel, potentially useful, and understandable.

## 3.2.4 Data Relationships

**Relationships** are **connections or dependencies between data items or attributes.**

- **Correlation**: positive/negative link between variables (study hours and marks)
- **Association**: items occurring together (bread → butter)
- **Causal / dependency**: one attribute influences another (price affects demand)

## 3.2.5 Data Trends

A **trend** is a **long-term direction of change** in data over time (upward, downward, seasonal, cyclical).

Example: Online shopping sales are steadily increasing every year; ice cream sales peak every summer (seasonality).

## 3.2.6 Data Anomalies

An **anomaly (outlier)** is a data point that **deviates significantly** from normal behavior.

Examples: a sudden Rs. 5,00,000 transaction on a card normally used for Rs. 2,000 purchases (possible fraud); a sensor reading of -999. Anomalies may be **errors** or **valuable signals**.

## 3.2.7 Data Knowledge

**Knowledge** is **meaningful, validated, actionable insight** obtained after patterns are evaluated and interpreted.

```
Data → Information → Knowledge → Wisdom/Decision
```

Forms of knowledge: rules, decision trees, clusters, classification models, association rules, equations.

## 3.2.8 Data Mining Tasks

Two broad categories:

**A. Descriptive tasks** (describe the data's general properties)
- Clustering
- Association rule mining
- Summarization / characterization
- Sequential pattern mining
- Anomaly detection (sometimes)

**B. Predictive tasks** (use current data to predict future/unknown values)
- Classification
- Regression / prediction
- Time-series forecasting

---

# 3.3 Data Mining Process

The most widely used standard is **CRISP-DM** (Cross-Industry Standard Process for Data Mining). The syllabus steps below map onto it.

```
 Business Understanding → Data Understanding → Data Collection
        ↑                                           ↓
 Deployment ← Evaluation ← Modeling ← Transformation ← Preprocessing
```
*The process is iterative; you often go back to earlier steps.*

## 3.3.1 Business Understanding
- Understand the **business problem, goals, and success criteria**.
- Translate business objectives into a **data mining problem** (e.g., "reduce customer churn" → classification task).
- Assess resources, risks, budget, and timeline; create a project plan.

## 3.3.2 Data Understanding
- Explore data to **get familiar with it**: structure, types, quality, volume.
- Use **descriptive statistics and visualization** (mean, median, histograms, scatter plots).
- Detect initial problems: missing values, outliers, inconsistencies.
- Form initial hypotheses.

## 3.3.3 Data Collection
- **Gather relevant data** from sources: databases, data warehouses, files, web, sensors, surveys.
- Verify availability, access rights, and relevance.
- Document sources and data formats.

## 3.3.4 Data Preprocessing
- **Clean** the data: handle missing values, noise, duplicates, outliers.
- **Integrate** multiple sources and remove redundancy.
- Ensures quality input (*"garbage in, garbage out"*). (Details in 3.4.)

## 3.3.5 Data Transformation
- Convert data into **forms suitable for mining**: normalization, aggregation, encoding, attribute construction, discretization, feature selection/reduction.

## 3.3.6 Data Mining / Modeling
- **Select appropriate technique(s)**: classification, clustering, association, regression, etc.
- **Split** data into training and testing sets.
- **Build the model** by applying algorithms; tune parameters.
- Compare multiple models.

## 3.3.7 Pattern Evaluation
- **Assess model quality** using metrics (accuracy, precision, recall, F1, ROC-AUC).
- Check whether the discovered patterns are **valid, novel, useful, and meet business goals**.
- Remove uninteresting or spurious patterns; check for overfitting.
- Decide whether to proceed or return to earlier steps.

## 3.3.8 Knowledge Presentation and Deployment
- **Present results** using visualization, reports, dashboards, rules.
- **Deploy** the model into real operations (e.g., fraud scoring system, recommendation engine).
- **Monitor and maintain** the model; retrain as data changes.
- Produce documentation and final report.

---

# 3.4 Data Preprocessing Techniques

## 3.4.1 Meaning of Data Preprocessing

**Data preprocessing** is the set of techniques used to **prepare raw data** (which is usually dirty, incomplete, and inconsistent) into a **clean, consistent, and suitable form** for data mining.

Real-world data problems: **incomplete** (missing values), **noisy** (errors/outliers), **inconsistent** (conflicting formats/names).

## 3.4.2 Importance of Data Preprocessing

- Quality of results depends on quality of data (**GIGO**: Garbage In, Garbage Out)
- Improves **accuracy** of models
- Reduces **mining time** and complexity
- Makes data **consistent and usable**
- Typically takes **60-80% of the total effort** in a mining project

## 3.4.3 Objectives of Data Preprocessing

- Remove noise, errors, and duplicates
- Handle missing values
- Resolve inconsistencies
- Integrate data from multiple sources
- Reduce data volume while retaining information
- Convert data into mining-ready format
- Improve efficiency and accuracy of mining algorithms

## 3.4.4 Data Cleaning

Detecting and correcting (or removing) corrupt or inaccurate data.

**Missing Value Handling**
| Method | Description |
|---|---|
| Ignore/delete the record | Simple; only if few missing values (loses data) |
| Fill manually | Accurate but impractical for big data |
| Fill with a global constant | e.g., "Unknown" or 0 |
| Fill with mean/median/mode | Mean for numeric, mode for categorical, median if skewed |
| Class-wise mean | Mean of records in the same class |
| Predict the value | Use regression, decision tree, or KNN to estimate |

**Duplicate Removal**: identify and delete repeated records (same customer entered twice); merge them into one.

**Noise Removal**: smooth random errors/variance in data.
- **Binning**: sort data into bins and smooth by bin mean/median/boundaries
- **Regression**: fit data to a function
- **Clustering**: values outside clusters are outliers/noise

**Outlier Detection**: methods include statistical (Z-score, IQR rule: outlier if < Q1 - 1.5×IQR or > Q3 + 1.5×IQR), clustering-based, distance-based, visualization (box plot, scatter plot).

**Inconsistent Data Correction**: fix conflicting representations (`Kathmandu`/`KTM`, `M`/`Male`, date formats); use rules, dictionaries, and reference data.

**Data Validation**: verify data against constraints and business rules (valid ranges, formats, mandatory fields, referential integrity).

## 3.4.5 Data Integration

Combining data from **multiple sources** into a coherent store.

- **Combining Multiple Sources**: databases, files, warehouses, web data merged together.
- **Schema Integration**: matching and merging different schemas (e.g., `cust_id` vs `customer_number`).
- **Entity Identification**: recognizing the same real-world entity across sources (e.g., "Bill Clinton" = "William Clinton").
- **Redundancy Removal**: eliminate duplicate/derived attributes. Detected by **correlation analysis** (correlation coefficient for numeric; chi-square test for categorical). Also resolve **data value conflicts** (units, scales: kg vs lb).

## 3.4.6 Data Transformation

Converting data into appropriate forms for mining.

| Technique | Explanation |
|---|---|
| **Normalization** | Scale attribute values into a small common range |
| **Aggregation** | Summarize data (daily sales → monthly sales) |
| **Generalization** | Replace low-level data with higher-level concepts (street → city → country; age 23 → "young") |
| **Attribute Construction** | Create new attributes from existing ones (area = length × width; BMI from height and weight) |
| **Encoding** | Convert categorical to numeric (label encoding, one-hot encoding) |

**Normalization formulas**
- **Min-Max:** v' = (v − min) / (max − min) × (new_max − new_min) + new_min → scales to [0,1]
- **Z-score:** v' = (v − mean) / standard deviation
- **Decimal scaling:** v' = v / 10^j (j = smallest integer so max(|v'|) < 1)

*Example (Min-Max):* values 200, 300, 400, 600, 1000 → min=200, max=1000. For 400: (400−200)/(1000−200) = **0.25**.

**Encoding example (one-hot):** Color = {Red, Green, Blue} → Red=[1,0,0], Green=[0,1,0], Blue=[0,0,1].

## 3.4.7 Data Reduction

Obtaining a **smaller representation** of data that gives (almost) the same analytical results.

| Technique | Explanation |
|---|---|
| **Dimensionality Reduction** | Reduce the number of attributes/variables (e.g., **PCA**, wavelet transform) |
| **Feature Selection** | Choose a subset of the most relevant attributes (filter, wrapper, embedded methods) and drop irrelevant/redundant ones |
| **Numerosity Reduction** | Replace data with smaller representations: sampling, histograms, clustering, parametric models (regression) |
| **Data Compression** | Encode data using fewer bits (lossless or lossy compression) |

Benefits: faster mining, less storage, avoids the **curse of dimensionality**, better model performance.

## 3.4.8 Data Discretization

Converting **continuous numeric attributes into discrete intervals or categories**.

- **Binning**: divide the range into bins.
  - *Equal-width:* same interval size (e.g., 0-10, 10-20)
  - *Equal-frequency (depth):* same number of values per bin
- **Histogram Analysis**: partition values into buckets and represent by bucket (equal-width or equal-frequency histograms).
- **Concept Hierarchy Generation**: replace low-level values with higher-level concepts, organized in a hierarchy (e.g., age → {young, middle-aged, senior}; city → district → province → country).

*Example:* Age 5, 17, 25, 34, 52, 70 → Child, Teen, Adult, Adult, Senior, Senior.

## 3.4.9 Data Preprocessing Workflow

```
Raw Data
   │
   ▼
1. Data Cleaning          (missing values, noise, outliers, duplicates)
   │
   ▼
2. Data Integration       (merge sources, resolve conflicts, remove redundancy)
   │
   ▼
3. Data Transformation    (normalize, aggregate, encode, construct attributes)
   │
   ▼
4. Data Reduction         (feature selection, dimensionality/numerosity reduction)
   │
   ▼
5. Data Discretization    (continuous → categories)
   │
   ▼
Clean, Reduced, Mining-Ready Data
```

---

# 3.5 Data Mining Techniques

## 3.5.1 Classification

### Meaning and Definition
**Classification** is a **supervised learning** technique that builds a model from **labeled data** to **assign new, unseen records to predefined categories (classes)**. The output is a **discrete class label**.

Example: Classify an email as *Spam / Not Spam*; a loan applicant as *Safe / Risky*; a tumor as *Benign / Malignant*.

### Characteristics
- Uses **predefined class labels**
- Output is **categorical/discrete**
- Requires **training data** with known labels
- Model is evaluated on separate **test data**
- Used for **prediction** of class membership

### Objectives
- Predict the category of new data accurately
- Understand which attributes determine the class
- Automate decision-making (approve/reject, spam/not spam)

### Supervised Learning
Learning where the algorithm is **trained on input-output pairs** (features + known label). It "learns" the mapping from input to output, then applies it to new data. *Includes classification and regression.*

### Classification Process (two steps)
```
Step 1: MODEL CONSTRUCTION (Learning)
   Training data (with labels) ──► Classification algorithm ──► Model (rules/tree/formula)

Step 2: MODEL USAGE (Classification)
   Test data ──► Model ──► Estimate accuracy
   New unseen data ──► Model ──► Predicted class
```
Steps: collect data → preprocess → split train/test → build model → evaluate → deploy.

### Training Dataset
The **portion of data (typically 70-80%) with known labels used to build/teach the model.** The algorithm learns patterns from it.

### Testing Dataset
The **separate portion (typically 20-30%) used to evaluate the model's performance** on data it has not seen. It ensures the model **generalizes** and is not just memorizing. (A *validation set* may also be used for tuning.)

### Classification Algorithms

#### (a) Decision Tree
A **tree-structured model**: internal nodes = tests on attributes, branches = outcomes, leaf nodes = class labels.

```
              Outlook?
          /      |       \
      Sunny   Overcast    Rain
       |         |          |
   Humidity?    YES        Wind?
    /    \                 /    \
 High   Normal          Strong  Weak
  NO     YES              NO    YES
```
- **Attribute selection measures:** **Information Gain** (ID3), **Gain Ratio** (C4.5), **Gini Index** (CART).
- Entropy: `Entropy(S) = − Σ pᵢ log₂ pᵢ`
- Information Gain: `Gain(S, A) = Entropy(S) − Σ (|Sᵥ|/|S|) × Entropy(Sᵥ)`
- Pruning reduces overfitting.
- **Pros:** easy to understand, handles numeric/categorical data, no scaling needed. **Cons:** prone to overfitting, unstable with small data changes.

#### (b) Naive Bayes
A **probabilistic classifier** based on **Bayes' theorem** with the "naive" assumption that features are **independent**.

`P(C|X) = [ P(X|C) × P(C) ] / P(X)`

- Choose the class with the highest posterior probability.
- **Pros:** fast, simple, works well with small data and text (spam filtering). **Cons:** independence assumption often unrealistic; zero-frequency problem (fixed by Laplace smoothing).

#### (c) K-Nearest Neighbors (KNN)
A **lazy, instance-based** learner: classifies a new point by the **majority class of its K nearest neighbors** (using distance, usually Euclidean).

`d(x, y) = √( Σ (xᵢ − yᵢ)² )`

Steps: choose K → compute distance to all training points → take K nearest → majority vote.
- **Pros:** simple, no training phase. **Cons:** slow on large data, sensitive to scale and irrelevant features, choice of K matters (use odd K).

#### (d) Logistic Regression
A **statistical model for binary classification** that estimates the **probability** of class membership using the **sigmoid function**:

`P(y=1|x) = 1 / (1 + e^−(b₀ + b₁x₁ + ... + bₙxₙ))`

Output between 0 and 1; threshold (usually 0.5) decides the class.
- **Pros:** simple, interpretable, gives probabilities. **Cons:** assumes linear relationship between features and log-odds; limited for complex non-linear data. (Despite the name, it is used for **classification**, not regression.)

#### (e) Support Vector Machine (SVM)
Finds the **optimal hyperplane that separates classes with the maximum margin**. The data points closest to the hyperplane are **support vectors**.

```
   o  o   |  margin  |  x  x
  o  o  ──┼── hyperplane ──┼──  x  x
   o      |          |    x
```
- **Kernel trick** (linear, polynomial, RBF) handles non-linear data by mapping to higher dimensions.
- **Pros:** effective in high dimensions, robust, good accuracy. **Cons:** slow for large datasets, needs kernel/parameter tuning, hard to interpret.

### Advantages (of classification)
- Predicts categories accurately
- Wide range of algorithms; many are interpretable
- Automates decisions
- Handles various data types

### Disadvantages
- Needs **labeled** training data (costly)
- Quality depends on data quality and features
- Risk of **overfitting**
- Imbalanced classes can bias results
- Some models are "black boxes"

### Applications
Spam filtering, credit scoring/loan approval, medical diagnosis, fraud detection, sentiment analysis, churn prediction, image/face recognition, student result prediction.

---

## 3.5.2 Clustering

### Meaning and Definition
**Clustering** is the process of **grouping a set of objects so that objects in the same group (cluster) are more similar to each other than to those in other groups.** There are **no predefined class labels.**

Example: Grouping customers into segments (high spenders, bargain hunters, occasional buyers) based on buying behavior.

### Characteristics
- **No predefined labels** (unsupervised)
- Maximizes **intra-cluster similarity** and minimizes **inter-cluster similarity**
- Based on a **distance/similarity measure**
- Shape, number, and size of clusters vary by algorithm
- Results may be subjective and need interpretation

### Objectives
- Discover natural groupings/structure in data
- Segment data for targeted action
- Summarize and reduce data
- Detect outliers
- Serve as preprocessing for other techniques

### Unsupervised Learning
Learning from **unlabeled data**: the algorithm finds hidden structure on its own, with no correct "answers" provided. Examples: clustering, association rules, dimensionality reduction.

### Clustering Process
1. Select/prepare data and relevant features (preprocess, normalize)
2. Choose a **similarity/distance measure** (Euclidean, Manhattan, cosine)
3. Choose a clustering algorithm and parameters (e.g., k)
4. Run the algorithm to form clusters
5. **Evaluate/validate** clusters (silhouette score, within-cluster sum of squares)
6. **Interpret** and label the clusters; apply

### Types of Clustering

| Type | Idea | Example algorithm |
|---|---|---|
| **Partitioning** | Divide data into k non-overlapping groups; each object belongs to exactly one cluster | K-Means, K-Medoids |
| **Hierarchical** | Build a tree (dendrogram) of clusters; agglomerative (bottom-up) or divisive (top-down) | AGNES, DIANA |
| **Density-Based** | Clusters are dense regions separated by sparse regions; finds arbitrary shapes; handles noise | DBSCAN, OPTICS |
| **Model-Based** | Assume a statistical model (e.g., distributions) for each cluster and fit data to it | Gaussian Mixture Model (EM), SOM |

### Clustering Algorithms

#### (a) K-Means
Partitions data into **k clusters**, each represented by its **centroid (mean)**.

**Steps:**
1. Choose k; randomly initialize k centroids
2. **Assign** each point to the nearest centroid
3. **Recompute** each centroid as the mean of its assigned points
4. Repeat steps 2-3 until centroids stop changing (convergence)

*Mini example (1-D, k=2):* Data = {2, 4, 10, 12, 3, 11}. Initial centroids 2 and 12. → Cluster A = {2, 4, 3}, Cluster B = {10, 12, 11}. New centroids: A = 3, B = 11. Reassigning gives the same clusters → **converged**.

- **Pros:** simple, fast, scalable. **Cons:** must specify k; sensitive to outliers and initial centroids; works best with spherical clusters.

#### (b) K-Medoids (PAM)
Like K-Means, but each cluster is represented by an **actual data point (medoid)** instead of the mean.
- **More robust to noise and outliers** than K-Means. **Cons:** more computationally expensive.

#### (c) DBSCAN (Density-Based Spatial Clustering of Applications with Noise)
Parameters: **ε (eps)** = neighborhood radius, **MinPts** = minimum points in the neighborhood.
- **Core point:** ≥ MinPts within ε
- **Border point:** within ε of a core point but not core itself
- **Noise point:** neither
- Clusters grow by connecting core points.
- **Pros:** no need to specify k; finds arbitrary shapes; detects outliers. **Cons:** struggles with varying densities; sensitive to ε and MinPts.

#### (d) Hierarchical Clustering
Creates a **dendrogram**.
- **Agglomerative:** start with each point as its own cluster; repeatedly **merge** the closest pair.
- **Divisive:** start with one cluster; repeatedly **split**.
- Linkage: **single** (min distance), **complete** (max), **average**.
- **Pros:** no need to fix k in advance; dendrogram is informative. **Cons:** slow for large data; merges are irreversible.

### Advantages
- No labeled data required
- Discovers hidden structure and segments
- Useful for exploration and outlier detection
- Many algorithms for different data shapes

### Disadvantages
- Number/shape of clusters is hard to determine
- Results sensitive to parameters, scaling, and distance measure
- Hard to validate (no ground truth)
- Can be computationally expensive on large data

### Applications
Customer segmentation, market research, document/news grouping, image segmentation, social network community detection, biology (gene grouping), city planning, anomaly detection, recommendation systems.

---

## 3.5.3 Association Rule Mining

### Meaning and Definition
**Association rule mining** discovers **interesting relationships (co-occurrence patterns) between items in large transaction datasets.** Classic use: **Market Basket Analysis.**

Rule form: **`A ⇒ B`** ("if A is bought, then B is likely also bought").
Example: `{Bread, Butter} ⇒ {Milk}`.

### Characteristics
- Unsupervised, descriptive
- Works on **transactional** data (itemsets)
- Produces **IF-THEN rules** with measures of strength
- Finds co-occurrence, not necessarily causation

### Objectives
- Find items frequently bought together
- Support cross-selling, product placement, promotions, and recommendations
- Understand customer buying behavior

### Association Rules
An implication `A ⇒ B` where A (antecedent) and B (consequent) are disjoint itemsets. A rule is strong if it satisfies **minimum support** and **minimum confidence**.

### Key Measures
Let N = total transactions.

| Measure | Formula | Meaning |
|---|---|---|
| **Support** | `Support(A ⇒ B) = (transactions containing A and B) / N` | How **frequently** the itemset appears (popularity) |
| **Confidence** | `Confidence(A ⇒ B) = Support(A ∪ B) / Support(A)` | How often B appears **given A** (reliability of rule) |
| **Lift** | `Lift(A ⇒ B) = Confidence(A ⇒ B) / Support(B)` | How much more likely B is bought **with A than independently** |

**Lift interpretation:** `> 1` positive association (useful); `= 1` independent; `< 1` negative association (substitutes).

**Worked example.** 5 transactions:
```
T1: Bread, Milk
T2: Bread, Butter, Milk
T3: Bread, Butter
T4: Milk, Butter
T5: Bread, Milk, Butter
```
For rule **Bread ⇒ Butter**:
- Support(Bread ∧ Butter) = 3/5 = **0.60** (T2, T3, T5)
- Support(Bread) = 4/5 = 0.80 → Confidence = 0.60/0.80 = **0.75**
- Support(Butter) = 4/5 = 0.80 → Lift = 0.75/0.80 = **0.94** (slightly < 1, so no real positive association despite high confidence)

### Frequent Itemsets
An itemset whose **support ≥ minimum support threshold**. Key property (**Apriori property**): *all subsets of a frequent itemset must also be frequent* (equivalently, if an itemset is infrequent, all its supersets are infrequent).

### Association Mining Process (two steps)
1. **Find all frequent itemsets** (support ≥ min_sup), the computationally expensive step
2. **Generate strong rules** from the frequent itemsets (confidence ≥ min_conf)

### Algorithms

#### (a) Apriori Algorithm
Uses **level-wise (breadth-first) search**: generate candidate k-itemsets from frequent (k−1)-itemsets, prune using the Apriori property, count support.

**Steps:**
1. Scan database, count 1-itemsets → keep **L₁** (frequent 1-itemsets)
2. **Join** L₁ with itself to form candidate 2-itemsets **C₂**
3. **Prune** candidates whose subsets are infrequent; scan DB to count support → **L₂**
4. Repeat to get C₃, L₃ … until no more frequent itemsets
5. Generate rules from frequent itemsets and filter by confidence

- **Pros:** simple, easy to implement. **Cons:** multiple database scans; generates many candidates; slow/memory heavy on large data.

#### (b) FP-Growth (Frequent Pattern Growth) Algorithm
**Avoids candidate generation.** Compresses the database into a compact **FP-tree** (prefix tree) and mines it recursively using a **divide-and-conquer** approach.

**Steps:**
1. Scan DB once to find frequent items and sort them by descending frequency
2. Scan again to build the **FP-tree** (shared prefixes are merged, with counts)
3. For each item, build its **conditional pattern base** and **conditional FP-tree**
4. Recursively mine to obtain frequent itemsets

- **Pros:** only **two database scans**, faster, scalable, no candidate generation. **Cons:** FP-tree can be large and complex; harder to implement.

### Advantages
- Reveals unexpected relationships
- Easy-to-understand IF-THEN rules
- Directly actionable for marketing
- Works without labeled data

### Disadvantages
- Can generate **huge numbers of rules** (many trivial)
- Computationally expensive on big data
- Shows correlation, not causation
- Threshold selection (support/confidence) is tricky
- Poor with rare items

### Applications
Market basket analysis, product placement and bundling, recommendation engines, web usage mining, medical diagnosis (symptom co-occurrence), fraud patterns, cross-selling in banking/telecom.

---

## 3.5.4 Regression

### Meaning and Definition
**Regression** is a supervised technique used to **predict a continuous numeric value** by modeling the relationship between a **dependent variable (Y)** and one or more **independent variables (X)**.

Example: Predict house price from area, location, and rooms; predict sales from advertising spend.

### Linear Regression (Simple)
Models a **straight-line relationship** between one independent variable and Y.

`Y = a + bX`  (a = intercept, b = slope)

- Slope: `b = [nΣXY − ΣXΣY] / [nΣX² − (ΣX)²]`; intercept: `a = (ΣY − bΣX)/n`
- Fitted by **least squares** (minimizing sum of squared errors).
- Example: Marks = 20 + 5 × (study hours).

### Multiple Regression
Uses **two or more independent variables**:

`Y = b₀ + b₁X₁ + b₂X₂ + … + bₙXₙ`

Example: Price = b₀ + b₁(Area) + b₂(Bedrooms) + b₃(Age of house). Watch for **multicollinearity** (highly correlated predictors).

### Nonlinear Regression
Models **curved relationships** between variables: polynomial (`Y = a + bX + cX²`), exponential, logarithmic, power models. Used when a straight line is a poor fit (e.g., population growth, learning curves).

### Evaluation metrics
**MAE**, **MSE**, **RMSE**, **R²** (proportion of variance explained; closer to 1 is better).

### Applications
Sales/revenue forecasting, price prediction (house, stock), risk assessment, demand estimation, trend analysis, medical outcome estimation, economic forecasting.

---

## 3.5.5 Anomaly Detection

### Meaning
**Anomaly (outlier) detection** identifies **data points, events, or patterns that deviate significantly from expected normal behavior.**

### Types of Anomalies
| Type | Description | Example |
|---|---|---|
| **Point anomaly** | A single record is abnormal compared to the rest | One huge credit card transaction |
| **Contextual (conditional) anomaly** | Abnormal only in a specific context | 35°C temperature is normal in summer but anomalous in winter |
| **Collective anomaly** | A group of related records is abnormal together, though individually normal | A sudden series of small repeated transfers |

### Detection Methods
- **Statistical:** Z-score, IQR, Gaussian distribution models
- **Distance-based:** KNN distance, points far from neighbors
- **Density-based:** Local Outlier Factor (LOF), DBSCAN noise points
- **Clustering-based:** points not belonging to any cluster or in tiny clusters
- **Classification-based:** supervised (labeled normal/anomaly), one-class SVM
- **Machine learning / deep learning:** Isolation Forest, autoencoders

### Applications
Fraud detection (credit card, insurance), network intrusion/cybersecurity, fault detection in machines, healthcare monitoring, data cleaning, quality control.

---

## 3.5.6 Sequential Pattern Mining

### Meaning
Discovers **frequently occurring ordered sequences of events/items over time.** Unlike association rules, **order matters**.

Example: Customers who buy a *laptop* usually buy a *laptop bag* **later**, followed by a *mouse*: `⟨Laptop → Bag → Mouse⟩`.

### Process
1. **Sort** data by customer and time to form sequences
2. **Define** minimum support
3. **Find frequent sequential patterns** (algorithms: **GSP**, **PrefixSpan**, **SPADE**)
4. **Generate rules** and evaluate/interpret

### Applications
Customer purchase behavior over time, web clickstream/navigation analysis, DNA/protein sequence analysis, stock market patterns, predictive maintenance, medical treatment sequences, recommendation systems.

---

# 3.6 Types of Data Mining

| Type | Explanation | Techniques / Examples |
|---|---|---|
| **Predictive Data Mining** | Uses historical data to **predict future or unknown values** | Classification, regression, time-series. E.g., predicting loan default, sales forecasting |
| **Descriptive Data Mining** | **Summarizes and describes** existing data to understand what is happening | Clustering, association, summarization. E.g., customer segments, market baskets |
| **Classification-Based Mining** | Assigns data to **predefined classes** (supervised) | Decision trees, SVM, Naive Bayes. E.g., spam detection |
| **Clustering-Based Mining** | Groups similar data **without predefined labels** (unsupervised) | K-Means, DBSCAN. E.g., market segmentation |
| **Association-Based Mining** | Finds **relationships/co-occurrences** among items | Apriori, FP-Growth. E.g., market basket analysis |
| **Anomaly-Based Mining** | Detects **unusual/rare** patterns | Isolation Forest, LOF. E.g., fraud detection |

*Predictive vs Descriptive is the main high-level split; the other four are specific technique-based types.*

---

# 3.7 Evaluation of Data Mining Models

## 3.7.5 Confusion Matrix (understand this first)

A table summarizing a **classifier's predictions vs actual classes** (for binary classification).

|  | **Predicted Positive** | **Predicted Negative** |
|---|---|---|
| **Actual Positive** | **TP** (True Positive) | **FN** (False Negative) |
| **Actual Negative** | **FP** (False Positive) | **TN** (True Negative) |

- **TP:** correctly predicted positive (predicted spam, is spam)
- **TN:** correctly predicted negative
- **FP (Type I error):** wrongly predicted positive (normal email marked spam)
- **FN (Type II error):** wrongly predicted negative (spam missed)

**Running example:** TP = 40, FN = 10, FP = 5, TN = 45 (total = 100).

## 3.7.1 Accuracy
Proportion of **all predictions that are correct**.

`Accuracy = (TP + TN) / (TP + TN + FP + FN)` = (40 + 45)/100 = **0.85 (85%)**

*Limitation:* misleading on **imbalanced** data (e.g., 99% negative class gives 99% accuracy by always predicting negative).

## 3.7.2 Precision
Of all **predicted positives**, how many are actually positive? (Measures **exactness**.)

`Precision = TP / (TP + FP)` = 40/45 = **0.89**

Important when **false positives are costly** (e.g., marking legitimate email as spam).

## 3.7.3 Recall (Sensitivity / True Positive Rate)
Of all **actual positives**, how many were correctly found? (Measures **completeness**.)

`Recall = TP / (TP + FN)` = 40/50 = **0.80**

Important when **false negatives are costly** (e.g., missing a disease, fraud).

## 3.7.4 F1-Score
**Harmonic mean** of precision and recall; balances both.

`F1 = 2 × (Precision × Recall) / (Precision + Recall)` = 2 × (0.89 × 0.80)/(0.89 + 0.80) ≈ **0.84**

Best for imbalanced datasets. Ranges 0 to 1 (1 = perfect).

Other: **Specificity (TNR)** = TN/(TN+FP) = 45/50 = 0.90; **FPR** = FP/(FP+TN).

## 3.7.6 ROC Curve
**Receiver Operating Characteristic** curve plots **True Positive Rate (Recall) on the Y-axis against False Positive Rate on the X-axis** at various classification thresholds.

```
TPR
1.0 |        ┌──────────  ← perfect classifier (top-left corner)
    |      ╱
    |    ╱   ← good model
    |  ╱  ╱
    |╱  ╱  ← random guess (diagonal)
    └──────────── FPR
   0                1.0
```
- Closer to the **top-left corner** = better.
- The diagonal line represents random guessing.

## 3.7.7 AUC
**Area Under the ROC Curve.** A single number summarizing performance across all thresholds.

| AUC | Interpretation |
|---|---|
| 1.0 | Perfect classifier |
| 0.9 - 1.0 | Excellent |
| 0.8 - 0.9 | Good |
| 0.7 - 0.8 | Fair |
| 0.5 | No better than random |
| < 0.5 | Worse than random |

## 3.7.8 Overfitting
The model **learns the training data too well, including noise and details**, so it performs **very well on training data but poorly on new/test data** (high variance, low bias).

- **Causes:** overly complex model, too little data, too many features, noisy data
- **Remedies:** more data, simpler model, **pruning** (trees), **cross-validation**, **regularization**, feature selection, early stopping

## 3.7.9 Underfitting
The model is **too simple to capture the underlying pattern**, so it performs **poorly on both training and test data** (high bias, low variance).

- **Causes:** too simple model, too few features, insufficient training
- **Remedies:** more complex model, add relevant features, reduce regularization, train longer

| | Underfitting | Good Fit | Overfitting |
|---|---|---|---|
| **Training error** | High | Low | Very low |
| **Test error** | High | Low | High |
| **Model complexity** | Too low | Balanced | Too high |
| **Problem** | High bias | Balanced | High variance |

**Other evaluation techniques:** hold-out split, **k-fold cross-validation**, bootstrapping.

---

# 3.8 Data Mining Tools

| Tool | Type | Key Points |
|---|---|---|
| **Python** | Programming language (open source) | Libraries: **pandas, NumPy, scikit-learn, TensorFlow/Keras, PyTorch, Matplotlib/Seaborn, mlxtend**. Highly flexible; huge community; best for custom and large-scale projects. Needs coding skills. |
| **R** | Statistical programming language (open source) | Strong in statistics and visualization (ggplot2); packages: **caret, rpart, arules, e1071**. Popular in academia and research. |
| **WEKA** | GUI-based, open source (Java, Univ. of Waikato) | Collection of ML algorithms for classification, clustering, association, preprocessing, visualization. Easy for learners; uses ARFF files. Limited for very big data. |
| **RapidMiner** | GUI, drag-and-drop workflow platform (free + commercial) | End-to-end: data prep, modeling, validation, deployment. No coding needed; AutoML features. |
| **Orange** | Visual programming, open source (Python-based) | Interactive drag-and-drop widgets; great visualization; good for teaching and quick exploration. |
| **KNIME** | GUI, open source workflow platform | Node-based workflows; integrates with Python/R/Weka; strong for data blending and big data. |
| **SAS Enterprise Miner** | Commercial enterprise software | Powerful, scalable, reliable; used in banking, healthcare, insurance; expensive licensing. |

Others: IBM SPSS Modeler, Microsoft Azure ML, Power BI/Tableau (visual analytics), Apache Spark MLlib.

---

# 3.9 Advantages of Data Mining

| Advantage | Explanation |
|---|---|
| **Pattern Discovery** | Uncovers hidden patterns and relationships that humans cannot see in large data |
| **Improved Decision-Making** | Evidence-based, data-driven decisions replace guesswork |
| **Customer Analysis** | Segmentation, behavior analysis, personalization, churn reduction, loyalty improvement |
| **Fraud Detection** | Identifies suspicious transactions and abnormal behavior quickly |
| **Business Forecasting** | Predicts sales, demand, trends, and market changes for planning |
| **Risk Identification** | Detects credit, operational, and market risks early |

**Others:** cost reduction, improved marketing ROI, faster analysis, competitive advantage, supports scientific research and healthcare.

---

# 3.10 Disadvantages and Limitations

| Limitation | Explanation |
|---|---|
| **Privacy Issues** | Mining personal data (purchases, health, location) can violate individuals' privacy; raises ethical and legal concerns |
| **Security Risks** | Large central data collections are targets for breaches, theft, and misuse |
| **High Computational Cost** | Big data and complex algorithms need powerful hardware, time, and money |
| **Data Quality Dependency** | Poor, incomplete, or biased data gives unreliable or misleading results (GIGO) |
| **Complex Algorithms** | Require skilled experts; many models are hard to understand ("black box") |
| **Incorrect Pattern Interpretation** | Correlation may be mistaken for causation; spurious patterns, overfitting, and misreading can lead to wrong decisions |

**Others:** expensive tools/training, bias and discrimination, misuse of results, integration difficulty with legacy systems.

---

# 3.11 Comparison of Data Mining Techniques

## Classification vs Clustering
| Basis | Classification | Clustering |
|---|---|---|
| **Learning type** | Supervised | Unsupervised |
| **Labels** | Predefined, known | No labels |
| **Training data** | Required (labeled) | Not needed |
| **Goal** | Assign new data to known classes | Discover natural groups |
| **Output** | Class label | Cluster groups |
| **Evaluation** | Accuracy, precision, recall | Silhouette, cohesion/separation |
| **Algorithms** | Decision tree, SVM, KNN, Naive Bayes | K-Means, DBSCAN, hierarchical |
| **Example** | Spam / not spam | Customer segmentation |

## Classification vs Regression
| Basis | Classification | Regression |
|---|---|---|
| **Output** | Discrete/categorical class | Continuous numeric value |
| **Example** | Will the customer churn? (Yes/No) | How much will the customer spend? (Rs. value) |
| **Algorithms** | Decision tree, SVM, Naive Bayes, KNN | Linear, multiple, polynomial regression |
| **Evaluation** | Accuracy, F1, confusion matrix, AUC | MAE, MSE, RMSE, R² |
| **Both are** | Supervised learning | Supervised learning |

## Supervised vs Unsupervised Learning
| Basis | Supervised | Unsupervised |
|---|---|---|
| **Data** | Labeled | Unlabeled |
| **Goal** | Predict output/label | Discover hidden structure |
| **Feedback** | Direct (correct answers known) | None |
| **Complexity** | Simpler to evaluate | Harder to evaluate |
| **Tasks** | Classification, regression | Clustering, association, dimensionality reduction |
| **Examples** | Loan approval, house price | Customer segments, market basket |

## Apriori vs FP-Growth
| Basis | Apriori | FP-Growth |
|---|---|---|
| **Approach** | Candidate generation and test (breadth-first) | Pattern growth using FP-tree (divide and conquer) |
| **Candidate generation** | Yes (many candidates) | **No** |
| **Database scans** | Multiple (one per level) | **Two** |
| **Data structure** | Candidate sets/hash tree | FP-tree (compressed) |
| **Speed** | Slower | Faster |
| **Memory** | Large for candidates | FP-tree may be large but compact |
| **Implementation** | Simple | More complex |
| **Best for** | Small datasets | Large datasets |

## Prediction vs Description
| Basis | Prediction (Predictive mining) | Description (Descriptive mining) |
|---|---|---|
| **Purpose** | Forecast future or unknown values | Summarize/understand existing data |
| **Question answered** | "What will happen?" | "What is happening / what are the patterns?" |
| **Learning** | Mostly supervised | Mostly unsupervised |
| **Techniques** | Classification, regression, forecasting | Clustering, association, summarization |
| **Output** | Models for prediction | Patterns, groups, rules |
| **Example** | Predict next month's sales | Segment customers; find items bought together |

---

# Quick Revision Sheet

**Data mining** = extracting hidden, useful patterns from large data. **KDD** = whole process; DM = core step.

**Process:** Business Understanding → Data Understanding → Collection → Preprocessing → Transformation → Modeling → Evaluation → Deployment.

**Preprocessing:** Cleaning (missing, noise, duplicates, outliers) → Integration → Transformation (normalization, aggregation, generalization, construction, encoding) → Reduction (dimensionality, feature selection, numerosity, compression) → Discretization (binning, histogram, concept hierarchy).

**Techniques**
- *Classification* (supervised, discrete): Decision Tree, Naive Bayes, KNN, Logistic Regression, SVM
- *Clustering* (unsupervised): K-Means, K-Medoids, DBSCAN, Hierarchical
- *Association*: Apriori, FP-Growth; **Support, Confidence, Lift**
- *Regression* (continuous): linear, multiple, nonlinear
- *Anomaly detection*: point, contextual, collective
- *Sequential patterns*: ordered events (GSP, PrefixSpan)

**Key formulas**
- Support = count(A∪B)/N | Confidence = Sup(A∪B)/Sup(A) | Lift = Conf/Sup(B)
- Accuracy = (TP+TN)/Total | Precision = TP/(TP+FP) | Recall = TP/(TP+FN) | F1 = 2PR/(P+R)
- Min-Max: (v−min)/(max−min) | Z-score: (v−μ)/σ

**Overfitting** = great on train, poor on test. **Underfitting** = poor on both.

**Tools:** Python, R, WEKA, RapidMiner, Orange, KNIME, SAS Enterprise Miner.

**Possible exam questions**
1. Define data mining. Explain the data mining (KDD) process with a diagram.
2. Differentiate between data mining and KDD.
3. What is data preprocessing? Explain its major tasks.
4. Explain classification and any two classification algorithms.
5. Explain the K-Means algorithm with an example.
6. What is association rule mining? Explain support, confidence, and lift with an example.
7. Differentiate between Apriori and FP-Growth.
8. Explain the confusion matrix and the metrics derived from it.
9. Differentiate between overfitting and underfitting.
10. Differentiate between classification and clustering / supervised and unsupervised learning.
11. Discuss the applications, advantages, and limitations of data mining.

---
*End of Unit 3 notes.*
