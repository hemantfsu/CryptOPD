# CryptOPD

## Cryptographic Audit Chain-Based Framework for Transparent and Equitable Queue Management in Government Hospital OPDs

A full-stack web application designed for government hospitals to manage OPD queues efficiently, fairly, and transparently.

### Tech Stack
- **Frontend:** React + Tailwind CSS
- **Backend:** Node.js + Express
- **Database:** Supabase (PostgreSQL)
- **Security:** SHA-256 Cryptographic Hash Chain Audit Trail

### Project Structure
```
CryptOPD/
├── opd-queue-backend/    # Node.js + Express API server
├── opd-queue-frontend/   # React frontend
├── hash-chain/           # Canonicalization, HLC, SHA-256 chain, verification
├── concurrency/          # Transaction-safe queue operations
├── schema/               # Reproducibility schema and immutability trigger
├── benchmarks/           # Hash, concurrency, and overhead benchmarks
└── README.md
```

### Reproducibility Artifacts

The root package contains the paper support code and is independent of the app packages:

```bash
npm install
npm run typecheck
npm run bench:hash
npm run verify-chain -- ./data/audit-chain.json
```

The concurrency benchmark requires `DATABASE_URL` and a database populated from `schema/schema.sql`.
See [CITATION.cff](CITATION.cff) for citation metadata and [LICENSE](LICENSE) for usage terms.

### Features
- 🔒 Tamper-proof cryptographic audit trail (SHA-256 hash chaining)
- ⚖️ Fair FIFO queue management with emergency override
- 📊 Real-time queue monitoring across departments
- 👨‍⚕️ Doctor dashboard with call-next, complete, skip
- 🔍 Admin panel with full audit chain verification

### Setup
```bash
# Backend
cd opd-queue-backend
npm install
cp .env.example .env   # Configure your Supabase connection
npm run schema          # Create tables
npm run seed            # Seed initial data
npm run dev             # Start on port 5001

# Frontend
cd opd-queue-frontend
npm install
npm start               # Start on port 3000
```
