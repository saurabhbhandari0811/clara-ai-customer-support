# Clara AI · UK policy retrieval evaluation

Ten new questions against the [UK draft policies](../../policies/uk) at commit 7b51e4f. The six English and four Hindi questions each have one preselected target. Results measure retrieval only.

[Questions and targets](cases.tsv) · [All scores](results.json) · [Ranking logic](../../worker/retrieve.mjs)

## Results

| Method | English first | Hindi first | Top 1 | Top 3 | MRR@5 |
|---|---|---|---|---|---|
| Vectorize | 6/6 | 3/4 | 9/10 | 10/10 | 0.950 |
| BGE | 5/6 | 4/4 | 9/10 | 10/10 | 0.933 |
| Hybrid | 6/6 | 4/4 | 10/10 | 10/10 | 1.000 |

MRR@5 averages the reciprocal rank of each target, scoring zero if absent. All methods saw the same five candidates per question. BGE demoted the shipping price rule on question 1. Vectorize favoured a dispatch cancellation clause on question 2. Hybrid recovered both. The title bonus is English-only.

## All ranks

Each column lists positions 1 to 5. Bold marks the expected section.

### 1 · My basket was £62 but a discount took it down to £57. Is standard shipping still free?

Target **SHP-02** · en

| Rank | Vectorize | BGE | Hybrid |
|---|---|---|---|
| 1 | **SHP-02** | EXC-02 | **SHP-02** |
| 2 | REF-02 | REF-02 | REF-02 |
| 3 | REF-04 | **SHP-02** | EXC-02 |
| 4 | EXC-02 | REF-04 | REF-04 |
| 5 | REF-03 | REF-03 | REF-03 |

### 2 · एक ही ऑर्डर के दो पैकेट अलग-अलग दिन आए। सामान वापस करने के लिए 14 दिन किस दिन से गिनूँ?

Target **RET-01** · hi

| Rank | Vectorize | BGE | Hybrid |
|---|---|---|---|
| 1 | CAN-02 | **RET-01** | **RET-01** |
| 2 | **RET-01** | SHP-03 | CAN-02 |
| 3 | SHP-03 | CAN-02 | SHP-03 |
| 4 | DMG-02 | EXC-01 | EXC-01 |
| 5 | EXC-01 | DMG-02 | DMG-02 |

### 3 · The card I used has expired. How will my refund reach me?

Target **REF-03** · en

| Rank | Vectorize | BGE | Hybrid |
|---|---|---|---|
| 1 | **REF-03** | **REF-03** | **REF-03** |
| 2 | REF-05 | EXC-04 | REF-05 |
| 3 | CAN-04 | REF-05 | EXC-04 |
| 4 | EXC-04 | WAR-03 | CAN-04 |
| 5 | WAR-03 | CAN-04 | WAR-03 |

### 4 · The sale ended yesterday. Do I have to pay extra to exchange my jeans for a larger pair in the same colour?

Target **EXC-02** · en

| Rank | Vectorize | BGE | Hybrid |
|---|---|---|---|
| 1 | **EXC-02** | **EXC-02** | **EXC-02** |
| 2 | EXC-03 | EXC-01 | EXC-01 |
| 3 | EXC-01 | DMG-02 | EXC-03 |
| 4 | DMG-02 | EXC-03 | DMG-02 |
| 5 | RET-03 | RET-03 | RET-03 |

### 5 · ऑर्डर करने के बाद पता चला कि फ्लैट नंबर गलत है। क्या इसे बदल सकते हैं?

Target **CAN-04** · hi

| Rank | Vectorize | BGE | Hybrid |
|---|---|---|---|
| 1 | **CAN-04** | **CAN-04** | **CAN-04** |
| 2 | DMG-02 | DMG-02 | DMG-02 |
| 3 | EXC-03 | EXC-04 | EXC-04 |
| 4 | EXC-04 | EXC-03 | EXC-03 |
| 5 | CAN-03 | CAN-03 | CAN-03 |

### 6 · A glass vase arrived shattered and I threw the box away. Do I have to post the sharp pieces back?

Target **DMG-01** · en

| Rank | Vectorize | BGE | Hybrid |
|---|---|---|---|
| 1 | **DMG-01** | **DMG-01** | **DMG-01** |
| 2 | RET-03 | RET-02 | RET-03 |
| 3 | SHP-05 | RET-03 | RET-02 |
| 4 | RET-02 | DMG-02 | SHP-05 |
| 5 | DMG-02 | SHP-05 | DMG-02 |

### 7 · My bag was replaced in month eleven of its guarantee. How long is the replacement covered?

Target **WAR-04** · en

| Rank | Vectorize | BGE | Hybrid |
|---|---|---|---|
| 1 | **WAR-04** | **WAR-04** | **WAR-04** |
| 2 | WAR-01 | DMG-04 | WAR-01 |
| 3 | WAR-02 | WAR-01 | WAR-02 |
| 4 | DMG-04 | WAR-03 | WAR-03 |
| 5 | WAR-03 | WAR-02 | DMG-04 |

### 8 · मैं अपने निजी डेटा की कॉपी माँगना चाहता हूँ। आप कितने दिनों में जवाब देंगे?

Target **PRI-06** · hi

| Rank | Vectorize | BGE | Hybrid |
|---|---|---|---|
| 1 | **PRI-06** | **PRI-06** | **PRI-06** |
| 2 | REF-05 | CAN-02 | REF-05 |
| 3 | SHP-04 | REF-05 | CAN-02 |
| 4 | CAN-02 | SHP-04 | SHP-04 |
| 5 | WAR-03 | WAR-03 | WAR-03 |

### 9 · I opened the mailing bag but left the hygiene seal on the earrings intact. Can I return them?

Target **RET-04** · en

| Rank | Vectorize | BGE | Hybrid |
|---|---|---|---|
| 1 | **RET-04** | **RET-04** | **RET-04** |
| 2 | RET-02 | RET-02 | RET-02 |
| 3 | EXC-01 | RET-03 | RET-03 |
| 4 | WAR-01 | EXC-01 | EXC-01 |
| 5 | RET-03 | WAR-01 | WAR-01 |

### 10 · मैंने बैग पर आर के लिखने को कहा था लेकिन आपने के आर काढ़ दिया। क्या मेरे पास कोई उपाय है?

Target **DMG-05** · hi

| Rank | Vectorize | BGE | Hybrid |
|---|---|---|---|
| 1 | **DMG-05** | **DMG-05** | **DMG-05** |
| 2 | CAN-04 | CAN-04 | CAN-04 |
| 3 | RET-05 | DMG-03 | RET-05 |
| 4 | CAN-01 | RET-05 | DMG-03 |
| 5 | DMG-03 | CAN-01 | CAN-01 |

## Reproduction

From this directory run `python report.py` to recompute the report. For a fresh live evaluation, use a separate checkout, rename results.json and run `python run.py` followed by `python report.py`. A fresh run uses ten lab searches and the currently deployed models.
