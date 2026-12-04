# AI Document Processing & Approval System

An AI-powered enterprise document processing platform built with **n8n**, **Supabase**, **HTML**, **CSS**, and **JavaScript**.

The platform automates document intake, document classification, approval workflows, duplicate detection, risk assessment, natural language document search, and operational dashboard reporting.

---

## Overview

This project simulates a modern enterprise document management and approval workflow. The system processes uploaded PDF documents, extracts structured business data using AI, stores metadata, flags duplicate uploads, evaluates business risk, and manages approval states.

---

## Core Features

### 1. Document Intake

Users upload PDF documents through the web interface.

**Supported Document Types:**
- Invoice
- Purchase Order
- Expense Claim
- Contract

**Workflow:**
```text
Upload Document ──▶ Extract PDF Text ──▶ AI Data Extraction ──▶ Store Metadata
```

---

### 2. AI Document Extraction

AI automatically extracts key fields and generates an initial recommendation:
- Document Type
- Vendor Name
- Document Amount
- Summary
- Approval Recommendation

**Example Output:**
```json
{
  "document_type": "Invoice",
  "vendor_name": "SuperStore",
  "amount": 9550.74,
  "summary": "Invoice for office technology equipment.",
  "ai_recommendation": "Approve"
}
```

---

### 3. Duplicate Document Detection

The system detects duplicate uploads before running full document processing using a **SHA-256** file hash.

**Workflow:**
```text
Upload ──▶ Generate SHA-256 ──▶ Check Existing Hash ──▶ Duplicate Found?
```

#### Duplicate Handling
When a matching hash is found, a warning prompt is displayed to the user:

```text
Duplicate document detected.
Do you want to continue?

[Cancel]  [Upload Anyway]
```

#### Override Upload
Users can intentionally upload a duplicate file. When confirmed, the new record links back to the original document:

```sql
is_duplicate = true
original_document_id = <original_id>
```

```text
Original Document (ID = 1)
       ▲
       │ references ID = 1
Duplicate Document (ID = 2)
```

---

### 4. AI Risk Assessment

Each document can be evaluated for business risk based on:
- Transaction Amount
- Document Category
- Business Rules

**Risk Levels:** `Low`, `Medium`, `High`

#### Risk Score Rules
| Amount Range | Risk Level | Risk Score |
| :--- | :--- | :--- |
| `< 10,000` | Low | `20` |
| `10,000 - 49,999` | Medium | `60` |
| `50,000+` | High | `90` |

#### Output Example
```json
{
  "risk_level": "Low",
  "risk_score": 20,
  "risk_reason": "Document value is below the review threshold."
}
```

---

### 5. Approval Queue

Processed documents enter a review queue with statuses: `Pending`, `Approved`, `Rejected`.

**Approval Rule:** A document cannot be approved or rejected until risk assessment has been completed.

```text
Pending ──▶ Risk Assessment ──▶ Approve / Reject
```

---

### 6. AI Document Search Agent

Query documents using natural language.

**Example Queries:**
- *"Find invoice from SuperStore"*
- *"Show pending documents"*
- *"Find approved invoices"*
- *"Show high risk documents"*

**Workflow:**
```text
User Query ──▶ AI Query Parser ──▶ Search Filter Generation ──▶ Supabase Search ──▶ Document Results
```

**Example Search Result:**
```json
{
  "document_name": "invoice.pdf",
  "vendor_name": "SuperStore",
  "status": "Pending"
}
```

---

### 7. Dashboard

Provides operational visibility across documents, risks, and categories.

#### KPI Metrics
- Total Documents
- Pending Documents
- Approved Documents
- Rejected Documents
- Duplicate Documents
- High Risk Documents

#### Breakdowns
- **Risk Distribution:** Low Risk, Medium Risk, High Risk
- **Document Type Distribution:** Invoice, Purchase Order, Contract, Expense Claim

---

## Technology Stack

| Component | Technology |
| :--- | :--- |
| **Workflow Automation** | n8n |
| **Database** | Supabase |
| **AI Processing** | Groq GPT OSS 20B |
| **Frontend** | HTML |
| **Styling** | CSS |
| **Client Logic** | JavaScript |
| **Document Format** | PDF |

---

## Database Schema

**Table:** `documents`

| Column | Type |
| :--- | :--- |
| `id` | `bigint` |
| `document_name` | `varchar(255)` |
| `document_type` | `varchar(50)` |
| `vendor_name` | `varchar(255)` |
| `amount` | `numeric(15,2)` |
| `summary` | `text` |
| `ai_recommendation` | `varchar(50)` |
| `status` | `varchar(30)` |
| `document_hash` | `varchar(64)` |
| `is_duplicate` | `boolean` |
| `original_document_id` | `bigint` |
| `duplicate_count` | `integer` |
| `risk_level` | `varchar(30)` |
| `risk_score` | `integer` |
| `risk_reason` | `text` |
| `created_at` | `timestamptz` |

---

## Workflow Architecture

### Document Intake
```text
Webhook ──▶ Generate Hash ──▶ Duplicate Detection ──▶ Extract PDF ──▶ AI Extraction ──▶ Save Document
```

### Risk Assessment
```text
Webhook ──▶ Get Document ──▶ Risk Scoring Engine ──▶ Update Document ──▶ Respond
```

### Approval Workflow
```text
Pending ──▶ Risk Assessment ──▶ Approve / Reject
```

### Search Agent
```text
Webhook ──▶ AI Query Parsing ──▶ Generate Search Filters ──▶ Supabase Search ──▶ Response
```

### Dashboard API
```text
Webhook ──▶ Get Documents ──▶ Dashboard KPI Engine ──▶ Respond
```

---

## Folder Structure

```text
AI Document Processing & Approval System/
├── frontend/
│   ├── index.html
│   ├── css/
│   │   └── style.css
│   └── js/
│       └── app.js
├── workflow/
│   ├── document-intake.json
│   ├── approval-queue.json
│   ├── risk-assessment.json
│   ├── document-search-agent.json
│   └── dashboard.json
├── screenshots/
├── docs/
│   └── documentation.pdf
└── README.md
```

---

## Future Enhancements

- [ ] AI Compliance Checker
- [ ] Contract Clause Analysis
- [ ] Fraud Detection
- [ ] Multi-Level Approval Workflow
- [ ] Email Approval Notification
- [ ] Executive Document Dashboard
- [ ] AI Approval Assistant
- [ ] Document Lifecycle Tracking

---

## Author

**Panji** — Portfolio Project (`AI Document Processing & Approval System`)