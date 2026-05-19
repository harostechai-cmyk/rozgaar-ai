# RozgaarAI — AI Service Orchestrator for Pakistan's Informal Economy
## #AISeekho2026 Google Antigravity Hackathon | Challenge 2

---

## Project Overview

RozgaarAI is an agentic AI system that automates the end-to-end lifecycle of informal service requests in Pakistan — from natural language input (Urdu, Roman Urdu, English) to booking confirmation, follow-up, and dispute resolution. Built on **Google Antigravity** as the core orchestrator.

**Problem:** Pakistan's informal service economy (electricians, plumbers, AC technicians, tutors, etc.) has no unified booking platform. Users rely on fragmented word-of-mouth with no price transparency, no quality guarantees, and no dispute resolution.

**Solution:** A conversational AI agent that understands multilingual requests, ranks available providers across 8 weighted factors, calculates dynamic pricing, and handles the complete service lifecycle — all orchestrated by Google Antigravity.

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    MOBILE APP (React Native Expo)                │
│  HomeScreen → AgentTraceScreen → BookingConfirmation → Dispute   │
└─────────────────────────┬───────────────────────────────────────┘
                          │ HTTPS / REST
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│              FASTAPI BACKEND (Google Cloud Run)                   │
│  POST /api/request   GET /api/providers   POST /api/disputes      │
│                                                                   │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │              GOOGLE ANTIGRAVITY SDK                       │    │
│  │                                                           │    │
│  │  [1] parse_intent  →  [2] classify_complexity            │    │
│  │       ↓                                                   │    │
│  │  [3] find_providers  →  [4] score_providers              │    │
│  │       ↓                                                   │    │
│  │  [5] calculate_price  →  [6] check_slot_conflict         │    │
│  │       ↓                                                   │    │
│  │  [7] create_booking  →  [8] simulate_notification        │    │
│  └──────────────────────────┬────────────────────────────────┘   │
│                             │                                     │
│  ┌──────────────────────────▼────────────────────────────────┐   │
│  │  SQLite Database                                           │   │
│  │  providers · bookings · agent_traces                       │   │
│  │  notifications · disputes · categories                     │   │
│  └────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│              GEMINI 2.5 FLASH  (multilingual reasoning)          │
│   Urdu (Arabic script) · Roman Urdu · English · Code-switching   │
└─────────────────────────────────────────────────────────────────┘
```

---

## Agentic Pipeline (10+ Steps)

| Step | Tool | Purpose |
|------|------|---------|
| 1 | `parse_intent` | Language detection, service + area extraction, confidence scoring |
| 2 | `classify_complexity` | basic / intermediate / complex → drives price multiplier |
| 3 | `find_providers` | Haversine geo-search within radius |
| 3b | `radius_expanded` | *Decision branch* — auto-expand to 20 km if fewer than 3 providers found |
| 4 | `score_providers` | 8-factor ranking — returns top 3 with structured `decision_rationale` |
| 5 | `calculate_price` | Dynamic pricing with urgency, complexity, peak, loyalty |
| 6 | `check_slot_conflict` | Slot + capacity check, fallback to next-best provider |
| 6b | `slot_negotiation` | *Decision branch* — negotiate alternate time when all top slots conflict |
| 7 | `create_booking` | Persist to DB, increment provider counter, generate receipt |
| 8 | `agent_evaluation` | Self-assess booking quality, confidence, risk factors |
| 9 | `simulate_notification` | Log confirmation SMS/WhatsApp to notifications table |
| 10 | `provider_alert` | Notify assigned provider via simulated push |
| 11 | `reminder_scheduled` | Schedule 1-hour-before reminder for the user |

---

## Provider Ranking — 8 Factors

```
total_score = (
    distance       × 0.25  +   # haversine km from user's sector
    availability   × 0.20  +   # requested slot in provider's slots
    rating         × 0.15  +   # 0–5 star rating / 5
    on_time        × 0.15  +   # historical on-time arrival rate
    review_recency × 0.10  +   # penalises stale reviews (>60 days)
    skill_match    × 0.10  +   # complexity tier vs specialization level
    cancellation   × 0.03  +   # 1 - cancellation_rate
    capacity       × 0.02      # remaining daily capacity
) × price_penalty              # budget-sensitive: penalise high-priced providers
```

**skill_match matrix:**

| Complexity → | junior | mid  | senior | certified |
|:-------------|:------:|:----:|:------:|:---------:|
| basic        | 1.0    | 1.0  | 1.0    | 1.0       |
| intermediate | 0.5    | 1.0  | 1.0    | 1.0       |
| complex      | 0.0    | 0.6  | 1.0    | 1.0       |

---

## Dynamic Pricing Formula

```
base          = price_visit_fee + price_per_hour × estimated_hours
subtotal      = base × complexity_mult
subtotal     += subtotal × urgency_rate
subtotal     += subtotal × (0.15 if is_peak_season else 0)
final         = subtotal × (1 - loyalty_discount)

min_price     = int(final × 0.85)
max_price     = int(final × 1.15)
currency      = PKR
```

| Parameter | Values |
|-----------|--------|
| Complexity multiplier | basic ×1.0 · intermediate ×1.3 · complex ×1.6 |
| Urgency surcharge | emergency +25% · today +15% · scheduled 0% |
| Peak season surge | +15% when `is_peak_season=True` |
| Loyalty discount | 0.0 – 1.0 float (10% for budget-sensitive users) |

---

## Multilingual Support

| Language | Detection Method | Example Input |
|----------|-----------------|---------------|
| Urdu (Arabic script) | Unicode range `؀`–`ۿ`, >5 chars | "کل صبح جی تیرہ میں اے سی والا چاہیے" |
| Roman Urdu | Keyword matching (kal, subah, chahiye, wala…) | "kal subah G-13 mein AC wala chahiye" |
| English | Default fallback | "I need an electrician in F-10 today" |
| Code-switching | Combined detection | "Mujhe F-10 mein electrician ASAP chahiye" |

---

## Data Model

**providers** (44 mock records, 10 categories, 10 Islamabad/Rawalpindi areas)
```
provider_id · name · category · sub_categories · specialization_level
area · city · lat · lng · rating · reviews_count · last_review_days_ago
on_time_score · cancellation_rate · capacity_per_day · current_bookings
price_visit_fee · price_per_hour · languages · verified · response_rate
availability_slots
```

**bookings**
```
id (RZG-2026-NNNN) · session_id · provider_id · service_type · complexity
scheduled_at · status · user_location · estimated_price_min/max
price_breakdown · receipt_json · agent_trace_id · created_at
```

**notifications** · **disputes** · **agent_traces** · **categories**

---

## APIs and Tools Used

| Tool / Service | Role |
|----------------|------|
| **Google Antigravity (ADK)** | Core agent orchestrator — `gemini-2.5-flash` via Vertex AI |
| **Gemini 2.5 Flash** | Multilingual NLP reasoning + agentic decision-making |
| **FastAPI** | Async REST backend, auto-docs at `/docs` |
| **SQLite** | MVP database (production: PostgreSQL on Cloud SQL) |
| **React Native Expo** | Cross-platform mobile app (Android APK) |
| **Haversine formula** | Provider geo-distance without external map API |
| **react-navigation** | Native stack navigation |
| **react-native-paper** | Material Design UI components |

---

## Setup Instructions

### Backend

```bash
git clone <repo>
cd rozgaar-ai/backend

pip install -r requirements.txt

cp ../.env.example ../.env
# Edit .env — add your GROQ_API_KEY (for text reasoning fallback)
# ADK runs on Vertex AI + ADC — no Gemini API key needed

# Authenticate with Google Cloud (one-time):
gcloud auth application-default login

python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
# API docs: http://localhost:8000/docs
```

**Vertex AI setup** (for ADK / Antigravity):
```bash
gcloud auth application-default login
gcloud config set project rozgaar-ai-2026-496706
# ADK uses location=global (gemini-2.5-flash available globally)
```

### Mobile App

```bash
cd rozgaar-ai/mobile

npm install
npx expo start

# Android emulator: press 'a'
# Physical device: scan QR with Expo Go app
# Edit constants.js → set API_BASE to your machine IP
```

### Run Edge Case Tests

```bash
cd rozgaar-ai/backend
python test_scenarios.py        # auto-starts backend if needed
```

### Export Agent Traces (for submission)

```bash
cd rozgaar-ai/backend
python export_traces.py
# Output: rozgaar-ai/submission/agent_traces.json
```

---

## Scalability

| Scale | Strategy |
|-------|----------|
| **10× (10,000 users)** | Cloud Run auto-scales containers; SQLite → PostgreSQL on Cloud SQL |
| **100× (100,000 users)** | Redis cache for provider queries; read replicas; CDN for static assets |
| **Antigravity agents** | Stateless tool functions — horizontally scalable with no shared state |
| **Notifications** | Replace simulated SMS with Twilio / Jazz SMS API (1-line swap) |

---

## Robustness Evidence

5 edge cases demonstrated in `test_scenarios.py`:

| # | Scenario | Expected | Result |
|---|----------|----------|--------|
| 1 | Unknown service category ("darzi") | `clarification_needed` | PASS |
| 2 | Fully ambiguous input | confidence < 0.8, clarification triggered | PASS |
| 3 | Misspelled Roman Urdu ("mujy g13 mn AC wala caliye") | `confirmed` — still parsed | PASS |
| 4 | Provider cancellation dispute | auto-resolved, backup assigned | PASS |
| 5 | Double booking same slot | conflict detected, alternate handling | PASS |

---

## Assumptions and Limitations

- All provider data is **synthetic mock data** — no real persons
- SMS/WhatsApp notifications are **simulated** (logged to DB only)
- Payment processing **not implemented** (MVP scope)
- Location uses **mock geocoding table**, not real GPS
- Agent traces are logged locally in MVP (production: Cloud Trace)
- Antigravity integration uses local tool-function wiring in MVP

---

## Privacy and Safety

- No real personal data used anywhere in the system
- Provider phone numbers **masked as `+92-3XX-XXXXXXX`** in all API responses and UI
- Mock data clearly labelled `SYNTHETIC` in `providers.json` and export files
- User location stored as **area name only** (e.g. "G-13"), never raw GPS coordinates
- `.env` is gitignored — API keys never committed to repository

---

## Project Structure

```
rozgaar-ai/
├── backend/
│   ├── main.py              # FastAPI endpoints
│   ├── tools.py             # 11 agent tool functions
│   ├── db.py                # SQLite schema, seed, helpers
│   ├── test_scenarios.py    # 5 edge-case stress tests
│   ├── export_traces.py     # Submission trace exporter
│   └── requirements.txt
├── data/
│   └── providers.json       # 44 synthetic providers
├── antigravity/
│   ├── orchestrator.py      # ADK Runner + Vertex AI setup
│   └── agents/
│       └── rozgaar_agent.py # ADK Agent with reasoning instruction
├── mobile/
│   ├── App.js               # Navigation container
│   ├── constants.js         # API_BASE config
│   └── screens/
│       ├── HomeScreen.js
│       ├── AgentTraceScreen.js
│       ├── BookingConfirmationScreen.js
│       ├── DisputeDemoScreen.js
│       ├── FeedbackScreen.js
│       └── FlowScreen.js
├── submission/
│   └── agent_traces.json    # Exported for judges
├── docs/
│   └── README.md            # This file
├── .env.example
└── .gitignore
```

---

## Team

**RozgaarAI Team** — #AISeekho2026 Hackathon, Challenge 2
Submission deadline: May 20, 2026
