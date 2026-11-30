---
title: "WhatsApp assistant for real-estate agents"
date: "2025-10-10"
slug: "rag-whatsapp-assistant"
order: 2
featured: true
company: "La Capitale Real Estate, Dubai"
role: "AI Specialist, then AI & Data Platform Lead (IC)"
period: "2025"
summary: "I shipped WhatsApp Cloud API chatbots to production at La Capitale with PostgreSQL and pgvector retrieval. I designed a wider workflow for capturing conversations and drafting replies from listings."
tags: ["whatsapp", "rag", "pgvector", "aws"]
ogTitle: "WhatsApp assistant for real-estate agents"
ogDescription: "I shipped WhatsApp Cloud API chatbots at La Capitale and designed a workflow for conversation capture and replies grounded in listings."
schemaType: "CreativeWork"
results:
  - value: "Production"
    label: "WhatsApp chatbots shipped at La Capitale"
  - value: "AED 25k"
    label: "Saved in SaaS costs (approximate)"
metrics:
  - "Shipped to production at La Capitale"
  - "About AED 25,000 saved in SaaS costs"
stack:
  - "WhatsApp Cloud API"
  - "FastAPI"
  - "PostgreSQL"
  - "pgvector"
links:
  repo: ""
  demo: ""
summarySocial:
  linkedin: "I shipped WhatsApp chatbots at La Capitale and designed a workflow to capture conversations and help agents draft replies from listings."
  twitter: "I shipped WhatsApp Cloud API chatbots at La Capitale and designed how agents could capture conversations and get help with replies."
---

I shipped WhatsApp Cloud API chatbots to production at La Capitale Real Estate. The system used a FastAPI webhook, media workers and PostgreSQL with pgvector for retrieval.

## The problem

At La Capitale, agents used WhatsApp on their own numbers. When conversations, brochures and documents stayed on their phones, the brokerage had no shared record to search.

I designed a workflow to capture those conversations and help agents pick up stalled chats. The assistant would draw on the brokerage's listings and transactions to answer questions about price and availability.

## Follow one message

The walkthrough shows how I designed conversation capture and reply drafting. The chatbots I shipped used the WhatsApp Cloud API, a FastAPI webhook, media workers and PostgreSQL with pgvector for retrieval.

<div data-figure="whatsapp"></div>

## How I built it

I planned three phases, each with its own definition of done. I no longer have access to the project or its data, so I can't verify which design details rolled out or how the system performed against the targets.

### Phase 1: capture everything

I shipped the FastAPI webhook and media workers. For capture, I designed the following workflow.

- **Keep the app agents use.** I planned to use coexistence mode with the Cloud API so agents could keep using their own numbers and the system could receive messages as webhooks.
- **Queue work at the webhook.** The webhook would check the request's signature, queue the message and acknowledge it immediately so slower downstream steps could run separately.
- **Handle repeat and out-of-order deliveries.** Ingest workers would upsert each message by WhatsApp message ID and agent number, and acknowledge the queue item only after storing it. This would let workers retry failed writes and update the same row on repeat delivery.
- **Keep media with the conversation.** Media workers would fetch photos, PDFs and voice notes by media ID, refresh expired links, retry with backoff, record a SHA-256 checksum and store the file encrypted in S3.
- **Pilot first.** I planned to start with one agent and expand once capture was stable.

### Phase 2: data readiness and assist mode

For assist mode, I planned to prepare conversation data and keep agents in control of replies.

- **Clean, labelled data.** A small in-house tool would split conversations into turn pairs and label them by intent and outcome. I planned to mask phone numbers, emails and addresses before using text for training or analysis.
- **Knowing when to step in.** I designed the assistant to step in when an agent typed `/assist`, a client waited more than 20 minutes, the same question came up twice, or words signalled negative sentiment.
- **Assist before takeover.** The assistant would draft replies for the agent to send, answer automatically only for scheduling, and let the agent disable it for a chat with `/bot off`.
- **The agent's own voice.** I planned to retrieve examples from the agent's past replies and give the model the last 20 to 30 turns and the client's stated requirements as context. The design called for approved utility templates outside WhatsApp's 24-hour window.

### Phase 3: grounded replies

I shipped retrieval with PostgreSQL and pgvector. I designed the following steps to ground replies in the brokerage's data.

- **The brokerage's own data.** I planned to sync listings and transactions into PostgreSQL and use pgvector embeddings with an HNSW index.
- **Retrieval that explains itself.** The assistant would filter listings by the client's requirements, broaden the search if too few matched, re-rank the top 15 by meaning and pass the best three to the model with reason codes. Each answer would record the listing IDs it used.
- **No guessing.** With no matching listing, the assistant would ask one clarifying question.

## Key decisions

- **Make capture complete before making it clever.** I put capture first in the design because labelling and retrieval need data to work from. I designed capture to run independently of the assistant.
- **Small models by default, with hard cost caps.** I shipped the chatbots with cost caps. My design called for small models such as GPT-5 Nano and Gemini 2.5 Flash-Lite on routine turns, with one escalation to Gemini 2.5 Flash if retrieval found fewer than two valid listings. I planned input limits of 3,000 to 5,000 tokens, an output limit of 300 and a monthly hard cap per agent with an alert at 70%.
- **Retrieval before fine-tuning.** I planned to retrieve example replies first and consider fine-tuning, such as per-agent LoRA adapters on a self-hosted model, if the data showed a need.
- **In real estate, an invented fact is the worst failure.** I designed grounding rules, listing IDs in each trace and a weekly audit so I could check where an invented fact came from.

## Quality and evaluation

My evaluation and incident-response design called for the following checks and actions.

- Score a golden set of more than 150 real prompts each week. Check for a valid listing in the top three, factual accuracy, correct use of a clarifying question and similarity to the agent's style.
- Have two agents review 20 randomly selected drafts blind each week and judge whether each could pass as the agent's own reply.
- Label ten per cent of conversations twice to check consistency, with a Cohen's kappa target of 0.75.
- If someone reports an invented fact, switch off takeover, fix the cause in the prompt or retrieval, and write a post-mortem within 48 hours.

## Security and privacy

I planned the following privacy and security controls.

- Use row-level security so agents would see only their own conversations, and give analysts read-only, masked access.
- Keep access logs in a separate, immutable bucket for 180 days.
- Use a per-contact deletion job to remove that person's messages, media and embeddings on request.
- Encrypt data in transit with TLS 1.2+ and at rest in PostgreSQL and S3. Keep secrets in AWS Systems Manager, rotate them every 90 days and give workers short-lived credentials.
- Include a consent line on agents' WhatsApp profiles explaining that conversations could be used for quality and training.

## Infrastructure and operations

I shipped the chatbots with service-level objectives, cost caps and incident runbooks. My infrastructure and operations design included the following.

- Define the AWS infrastructure in Terraform, with Amazon ECS services behind a load balancer, SQS queues, PostgreSQL, KMS encryption for S3 and Kinesis Firehose to stream messages into the data lake.
- Separate development, staging and production. Run linting, unit and integration tests and database migrations in CI. Release behind feature flags with a 10% canary.
- Track ingest volume and errors, assistant triggers, retrieval matches, token spend by model and cost per agent on dashboards, with alarms through CloudWatch and SNS.
- Write runbook procedures for replaying failed webhooks, re-downloading media, deleting a person's data and running migrations. Take daily PostgreSQL snapshots and use S3 lifecycle rules to move older media to cheaper storage.
- Plan contract tests for sample webhook payloads of every message type, a load test of 50 messages a minute for 30 minutes with zero loss as the pass criterion, and a chaos test that stops a media worker mid-download to check whether the download retries.

Targets I set: at least 99% of messages captured, media saved within 60 seconds at p95, assistant drafts within 5 seconds and takeover replies within 8 seconds at p95, a top-three retrieval hit rate of at least 95% on the golden set, and no more than USD 25 per agent per month.

## Results

- I shipped WhatsApp Cloud API chatbots to production at La Capitale. They used a FastAPI webhook, media workers and PostgreSQL with pgvector retrieval, and had service-level objectives, cost caps and incident runbooks.
- The chatbots saved about AED 25,000 in SaaS costs.

## What I would do differently

- **Start the golden set on day one.** I would use it from the first week to evaluate model routing, takeover and changes to retrieval.
- **Agree the source of truth for listings before building retrieval.** Grounded answers are only as fresh as the listings sync, so that decision deserves to come first.
- **Keep capture and the assistant separate from the start.** I would design each path so it could fail or change without interrupting the other.
