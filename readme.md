# Save-Flow: High-Load Billing & Transaction Ledger Engine 🚀

A high-performance, fault-tolerant financial billing center built to handle concurrent balance transactions with strict database consistency and ACID compliance. 

The core goal of this repository is to engineer an enterprise-grade architectural layout for state-management, asynchronous write-ahead logs, and database concurrency controls under heavy load.

## 🏗️ Architectural Overview
- **Monorepo Architecture:** Built using `Turborepo` and `pnpm workspaces` for strict separation of concerns between Backend (`Fastify`), Frontend (`React`), and Shared Packages.
- **Database Layer:** Pure `PostgreSQL` using raw SQL queries with the native `pg` driver to bypass ORM overhead and eliminate `N+1` query problems.
- **Transaction Isolation & Concurrency:** Pessimistic locking implementation via `SELECT ... FOR UPDATE` filtered strictly by User ID to prevent global DB connection thread locks.
- **Deadlock Mitigation:** Strict deterministic resource ordering algorithm (`Math.min/Math.max` on physical database IDs) guaranteeing 100% immunity to cyclic deadlocks.
- **Data Integrity:** Strict Append-Only **Transaction Ledger (Event Sourcing pattern)** ensuring financial auditability. Balances are calculated as material snapshots.
- **Real-Time Stream:** WebSockets (`wss`) endpoint streaming append-only write logs directly to the frontend reactive state manager (`Zustand/Vanilla`).

## ⚡ Load Testing Metrics (k6)
The system was subjected to stress testing utilizing the `constant-arrival-rate` executor in **k6** to emulate a production-grade fintech environment.

### Core Metrics:
- **Target Load:** 100 RPS (Requests Per Second)
- **Error Rate (`http_req_failed`):** 0.00% (6001 successful transfers out of 6001 total requests)
- **Average Request Duration (`avg`):** 5.1ms
- **95th Percentile (`p(95)`):** 9.01ms
- **Maximum Spike Latency (`max`):** 36.2ms

> *[PLACEHOLDER: Insert your k6 terminal output screenshot here]*

## 🛠️ Tech Stack
- **Monorepo:** Turborepo, pnpm
- **Backend:** Node.js, Fastify, TypeScript, pure `pg` driver
- **Frontend:** React, Tailwind CSS, CVA (Class Variance Authority), Radix UI, Zustand
- **DevOps:** Docker, Docker Compose, GNU Makefile
- **Testing:** k6 (Go-based load testing engine)

## 🎯 Key Design Patterns Demonstrated
1. **Pessimistic Locking (`FOR UPDATE`)** for strict data race protection.
2. **Resource Ordering** to programmatic elimination of database deadlocks.
3. **Append-Only Ledger / Event Sourcing** for transparent accounting audit logs.
4. **Virtualization Rendering** utilizing `Virtuoso` on the frontend to efficiently manage rendering overhead for millions of log entries without UI thread freeze.
