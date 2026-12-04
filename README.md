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