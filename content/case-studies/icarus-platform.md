---
title: "Icarus: a multi-tenant platform for real estate and logistics"
date: "2026-11-28"
slug: "icarus-platform"
order: 1
featured: true
company: "Icarus, self-funded startup"
role: "Co-founder and engineering lead"
period: "Jan to Dec 2026"
summary: "I co-founded Icarus and led its engineering: a multi-tenant operations platform with industry packages for UAE real-estate brokerages and for campaign-fulfilment logistics, with the first working platform built in under six months by directing AI coding agents under written rules and review."
tags: ["typescript", "postgresql", "multi-tenant", "industry packages", "ai agents"]
ogTitle: "Icarus: one platform, two industry packages"
ogDescription: "Real Estate and Logistics packages on one multi-tenant core: database-enforced isolation, encrypted contacts, retry-safe commands and an MCP connector for Claude, built by directing AI coding agents."
schemaType: "CreativeWork"
results:
  - value: "2"
    label: "Industry packages on one core: Real Estate and Logistics"
  - value: "777"
    label: "Isolation probes across 276 tenant tables, with no violations"
  - value: "< 6 months"
    label: "From first commit to a working multi-tenant platform"
metrics:
  - "2 industry packages"
  - "777 isolation probes across 276 tenant tables, no violations"
  - "76 architecture decision records"
stack:
  - "TypeScript"
  - "Next.js"
  - "React"
  - "PostgreSQL (Supabase)"
  - "Drizzle"
  - "Better Auth"
  - "PGMQ"
  - "Vercel"
  - "Model Context Protocol"
  - "Playwright"
  - "Claude Code"
  - "Codex"
links:
  repo: ""
  demo: ""
summarySocial:
  linkedin: "Icarus: one multi-tenant platform with Real Estate and Logistics packages, tenant isolation in the database, encrypted contacts and an MCP connector for Claude."
  twitter: "One multi-tenant core, two industry packages, built by directing AI coding agents."
---

I co-founded Icarus and led its engineering: a multi-tenant operations platform with industry packages for UAE real-estate brokerages and for campaign-fulfilment logistics, with the first working platform built in under six months by directing AI coding agents under written rules and review.

## The problem

Businesses that run on handoffs lose work between people. In UAE brokerages, leads slip between the first enquiry and the follow-up, managers cannot easily see who is responsible for what, and client contact details are among the most sensitive data they hold. Fulfilment firms have the same gap in another shape: stock, recipient lists and courier handovers tracked in spreadsheets, paper and chat, with billing rebuilt at month end.

## Two industries, one platform

Icarus is one platform with industry packages. Each organisation is admitted to the packages it uses, navigation and permissions follow that admission, and someone who belongs to both switches between them explicitly. The core is shared, while each package keeps its own model of the work: a brokerage deal is not a campaign, and a campaign is not a freight shipment.

<div data-figure="icarus-packages"></div>

## Follow one request

<div data-figure="icarus"></div>

## Key decisions

- **Industry packages behind one admission check.** A package is an entitlement on the organisation, checked by the same authorisation as everything else, so a member without it gets a clear denial rather than an empty screen, and each package owns its own routes and navigation.
- **Tenant isolation enforced by the database.** Every business table carries the organisation ID with composite foreign keys and forced row-level security. The app connects as a non-owner role with settings scoped to each transaction, and tests prove isolation under that real role rather than an admin one.
- **Contacts and recipients treated as protected data.** Phone numbers and emails are encrypted, exact-match search uses keyed blind indexes, normal views show masked values, and every reveal, copy or call is authorised and logged in an append-only audit trail. Logistics recipient lists get the same care: one recipient at a time, with an access history.
- **Commands that are safe to retry.** Each command validates, authorises, claims an idempotency key, checks versions, and writes state, events and an outbox entry in one transaction. Repeating a request returns the same result; changing it produces a conflict instead of a silent overwrite.
- **Exact money and local time.** Money is a currency plus a whole number of minor units, stamped when it is written and never converted. Dirhams and US dollars serve Real Estate, rupees are admitted for Logistics only, and totals refuse to mix currencies. Each site keeps its own calendar, in Dubai or Kolkata.
- **External delivery that never fires and forgets.** Email, feeds and webhooks leave through the outbox and a PGMQ job queue, with retries and visible failures.
- **An AI connector with consent built in.** An OAuth-secured MCP server lets a user connect Claude to their workspace. Tools are scoped per user, results leave out contact details, and anything that would change data is submitted as a proposal that a person must approve.

## How I built it

I directed AI coding agents, with Claude orchestrating and reviewing and Codex implementing, under a written engineering guide:

- **Model and effort tiers per task.** Mechanical work went to a fast model; security, tenancy, money and concurrency work went to the strongest model at the highest effort.
- **Review of every change.** Agents implemented; every diff, merge and security-sensitive change was reviewed before it landed.
- **Quality gates that only tighten.** CI runs type checks, linting, unit, integration and end-to-end tests, and limits on file size and complexity that can be lowered but never raised.
- **Decisions written down.** 76 architecture decision records explain why the system is built the way it is, so agents and people work from the same reasoning.
- **A second industry under the same rules.** Logistics was admitted through a written decision, planned against written research, and built in reviewed bundles, with every migration replayed on a fresh database.

## What was built

- A multi-tenant web app and installable PWA, deployed on Vercel and Supabase through a staged release chain.
- **Real Estate:** intake and follow-up, CRM, inventory and listing readiness, transactions, operations and insights, with an owner's view of team performance and SLA risk.
- **Logistics:** clients and agreements, campaign bookings with kit versions and recipient lists, a stock ledger with blind receiving and cycle counts, guided packing, dispatch, delivery and returns, rate cards, a billing queue, a finance handoff and a daily close.
- 53 database migrations. The production audit checked 276 tenant tables under forced row-level security with 777 isolation probes and found no violations.
- 1,500+ test files, including end-to-end Playwright suites.
- 76 architecture decision records.

## Outcome and lessons

Icarus did not reach paying customers, and I am moving on from it at the end of 2026. Both packages run in production on synthetic demo companies, and the engineering carries over directly to any team building AI on sensitive data.

- **Sell before you build.** A handful of early conversations with brokerages would have taught us more than months of features.
- **Put isolation and privacy in the database.** Rules enforced by PostgreSQL hold even when application code gets something wrong.
- **Let a second industry test the core.** Building Logistics on the same foundations showed which parts were truly shared, such as identity, contacts, commands and audit, and which belonged to a package.
- **Treat AI agents as fast implementers that still need rules and review.** The written guide, model tiers and mandatory review are what made the speed safe.
