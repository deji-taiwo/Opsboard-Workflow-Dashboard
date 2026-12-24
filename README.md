# OpsBoard — Enterprise Workflow & Supply Dashboard

Pricing, inventory, and approvals in one calm, role-based workspace —
with SLA risk visible before it breaches.

[Live demo](https://muse.ai/s/opsboard-sxp6xhxwxbxesxkeq/M3YZi4BSG_D4UBeOdunOaj9ka1tySmyY9m9t2iBBGcA) · [Portfolio case study](https://muse.ai/s/portfolio-website-xpxx6xhxxnqxdbzxl/9QwUp22UAIGxINuoy-nEdXB322obtsU27erAl9Q9TOc)

## Problem
Ops teams juggle pricing, inventory, and approvals across siloed
tools; decisions are slow and unauditable.

## Users
Operations managers, pricing analysts, approvers.

## MVP scope
- Must: RBAC role views, approval queue with impact + SLA risk,
  KPI header, exceptions table, audit log
- Won't yet: ERP integration, forecasting, mobile

## Product decisions
- SLA risk sorts the queue, not arrival time.
- Analysts cannot approve their own requests (separation of duties).
- Every action writes to the audit log, no exceptions.

## Metrics to watch
Median decision time, SLA adherence, reversal rate.

## Roadmap
Pilot → phased rollout by role → ERP integration → forecasting.

Built by Ayodeji Taiwo — Product Owner & Product Manager | Design-Led.
