---
title: "Real-estate lakehouse and governed BI"
date: "2025-09-13"
slug: "aws-iceberg-lakehouse"
order: 3
featured: true
company: "La Capitale Real Estate, Dubai"
role: "Sole engineer: design, build and operation"
period: "2025"
summary: "I turned a brokerage's Excel files into one validated source of truth on AWS, with dashboards that show each person only their own data, embedded in the CRM."
tags: ["iceberg", "athena", "superset", "data quality"]
ogTitle: "Real-estate lakehouse and governed BI"
ogDescription: "Excel files to validated Iceberg tables on S3, queried through Athena and Superset with row-level security, embedded in the CRM."
schemaType: "CreativeWork"
results:
  - value: ">99%"
    label: "Rows reconciled to source on ingests of about 260,000; failures quarantined"
  - value: "−85%"
    label: "Manual reporting, replaced by governed dashboards"
  - value: "$0"
    label: "BI licence cost, using open-source Superset"
metrics:
  - ">99% of rows reconciled to source, failures quarantined"
  - "Row-level security in Superset"
stack:
  - "Python"
  - "Pandas"
  - "PySpark"
  - "Great Expectations"
  - "Apache Iceberg"
  - "Amazon S3"
  - "AWS Glue"
  - "Amazon Athena"
  - "Apache Superset 5.0"
  - "deck.gl"
  - "Mapbox"
  - "Redis"
  - "Celery"
  - "Terraform"
  - "GitHub Actions"
  - "n8n"
links:
  repo: ""
  demo: ""
summarySocial:
  linkedin: "How I turned a brokerage's Excel files into one validated source on AWS, with dashboards that show each person only their own data."
  twitter: "Excel to Iceberg on S3, Athena and Superset with row-level security."
---

At La Capitale Real Estate I turned the company's Excel files into one validated source of truth on AWS, with dashboards that show each person only the data they should see, embedded in the CRM the business already used.

## The problem

Sales and project data lived in Excel files, and leadership reports were put together by hand. Managers and agents needed dashboards limited to their own projects, inside the CRM, on a small budget and without BI licence fees.

## Follow the data

<div data-figure="lakehouse"></div>

## How I built it

### Foundation: from Excel to validated Parquet

- A Pandas ingest step converts raw Excel files into Parquet (the bronze layer), and a generated column mapping keeps inconsistent spreadsheet headers aligned.
- A Spark curation step builds the silver layer, and Great Expectations checks run before anything is published. A failed check alerts the team in Slack.

### Version 1.0: one governed source and secure dashboards

- **Iceberg tables on S3.** Curated data is published as partitioned Apache Iceberg tables, registered in the AWS Glue Data Catalog, defined in Terraform and queried with Athena.
- **Smoke tests after every run.** Athena counts rows in the newest partitions and compares the schema with the one recorded at publish time, alerting if a partition is empty or the schema has drifted.
- **Dashboards that respect access.** Apache Superset 5.0 dashboards use row-level security, so each agent and manager sees only their own projects, with deck.gl GeoJSON maps of the UAE's emirates.
- **One command for the whole pipeline.** A make target runs ingest, Iceberg publishing, the catalog update and the dashboard export in order.
- Staging, user acceptance with the business, then the dashboards embedded in the CRM.

### Version 1.1: production hardening

- Dashboards stored as YAML and deployed through GitHub Actions: the pipeline builds the Superset image, imports dashboards to staging, waits for smoke tests and then promotes to production.
- A white-label theme, Redis caching and Celery workers, and automated user onboarding through Superset's REST API with a nightly reconciliation job.
- deck.gl polygon and scatter maps for Dubai's districts, simplified with Mapshaper so they stay fast.
- Scheduled Iceberg maintenance and daily email alerts.
- A design for an n8n agent to query the Iceberg tables through Athena, so the WhatsApp assistant could answer from the same governed data.

## Key decisions

- **Check data before anything is published.** Validation sits between curation and publishing, so a bad file stops at the gate instead of reaching a dashboard.
- **Apache Iceberg instead of Delta Lake.** The first design used Delta Lake. I moved to Iceberg because Athena queries it natively, other engines can read and write the same tables, and AWS can take over table maintenance later. The switch ran as a one-time copy with a 24 to 48 hour parallel run before queries were pointed at the new tables.
- **Glue's catalog first, managed S3 Tables later.** Glue had the simplest permissions and tooling on day one, so I started there, kept table definitions compatible with S3 Tables, and planned a review after load testing.
- **Superset instead of Metabase.** Superset's open-source edition gave row-level security, embedding with short-lived guest tokens, map charts and dashboard export as YAML, with no licence cost.
- **Least privilege for embedded dashboards.** The embedded role can only read datasets and view dashboards, SQL Lab is switched off for it, and only the CRM's own site may frame the dashboards. Staff sign in through AWS IAM Identity Center.
- **Test security, not just data.** An integration test logs in as a sample agent and checks that only that agent's rows come back.

## Operations and cost

- Superset runs in containers on AWS with PostgreSQL on Amazon RDS for its metadata and Redis for caching and background work.
- Iceberg maintenance rewrites manifests daily, compacts files weekly and expires snapshots older than 14 days.
- Athena workgroups enforce encryption, reuse query results and cap the bytes scanned per query. CloudWatch alarms watch scanned bytes, queue time and failure rates.
- The Superset image is pinned to a 5.0.x release and upgraded only after staging tests.
- Sized to run on about USD 80 a month of AWS, with no BI licence fees.

## Results

- One validated source for sales and project data, with Great Expectations reconciling over 99% of rows to source files on ingests of about 260,000 rows and quarantining failing rows for review.
- Superset 5.0 dashboards with row-level security, deck.gl and Mapbox maps and CRM embedding, versioned as YAML in GitHub Actions.
- About 85% less manual reporting, with weekly sales and lead-conversion reports for leadership.
- CRM lead packs and campaign trackers automated, cutting their preparation from over three hours to under ten minutes.
- Delivered with Agile and PRINCE2, with data governance kept to ISO practice and the UAE Personal Data Protection Law (PDPL).

## What I would do differently

- **Choose the table format for the query engine first.** Starting on Delta Lake and moving to Iceberg cost a migration; picking the format that Athena reads natively from the start would have saved it.
- **Write the row-level security test before the first dashboard.** Access rules are easy to get subtly wrong, and a test that logs in as a real role catches it immediately.
- **Treat dashboards as code from day one.** YAML exports in Git made every change reviewable; adding them earlier would have avoided some manual promotion.
