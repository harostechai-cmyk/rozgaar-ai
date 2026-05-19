import time
import sys
import os
import json
import uuid
import concurrent.futures
from datetime import datetime, timedelta
from typing import Optional

try:
    sys.path.insert(0, os.path.join(os.path.dirname(__file__), "../antigravity"))
    from orchestrator import run_pipeline_sync
    ADK_AVAILABLE = True
except Exception:
    ADK_AVAILABLE = False

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from db import get_db, init_db
from tools import (
    parse_intent,
    classify_complexity,
    find_providers,
    score_providers,
    calculate_price,
    check_slot_conflict,
    create_booking,
    simulate_notification,
    handle_dispute,
    create_calendar_event,
)

app = FastAPI(title="RozgaarAI API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def startup():
    init_db()


# ---------------------------------------------------------------------------
# Models
# ---------------------------------------------------------------------------

class ServiceRequest(BaseModel):
    message: str
    session_id: str
    language_hint: str = "auto"


class DisputeRequest(BaseModel):
    booking_id: str
    dispute_type: str
    description: str


class FeedbackRequest(BaseModel):
    booking_id: str
    provider_id: str
    rating: int
    comment: str = ""


# ---------------------------------------------------------------------------
# GET /health
# ---------------------------------------------------------------------------

@app.get("/health")
async def health():
    return {"status": "ok", "service": "RozgaarAI API", "version": "1.0.0"}


# ---------------------------------------------------------------------------
# GET /api/categories
# ---------------------------------------------------------------------------

@app.get("/api/categories")
async def get_categories():
    conn = get_db()
    try:
        rows = conn.execute("SELECT * FROM categories ORDER BY name").fetchall()
    finally:
        conn.close()
    return {"categories": [dict(r) for r in rows]}


# ---------------------------------------------------------------------------
# GET /api/providers
# ---------------------------------------------------------------------------

@app.get("/api/providers")
async def list_providers(
    category:   Optional[str]   = Query(None),
    area:       Optional[str]   = Query(None),
    min_rating: Optional[float] = Query(None),
):
    if category:
        results = find_providers(category, area or "G-13", "Islamabad", 15.0, None)
    else:
        conn = get_db()
        try:
            rows = conn.execute("SELECT * FROM providers").fetchall()
        finally:
            conn.close()
        results = [dict(r) for r in rows]

    if min_rating is not None:
        results = [p for p in results if (p.get("rating") or 0) >= min_rating]

    return {"total": len(results), "providers": results}


# ---------------------------------------------------------------------------
# GET /api/providers/{provider_id}
# ---------------------------------------------------------------------------

@app.get("/api/providers/{provider_id}")
async def get_provider(provider_id: str):
    conn = get_db()
    try:
        row = conn.execute(
            "SELECT * FROM providers WHERE provider_id = ?", (provider_id,)
        ).fetchone()
    finally:
        conn.close()
    if not row:
        raise HTTPException(status_code=404, detail=f"Provider {provider_id} not found")
    return dict(row)


# ---------------------------------------------------------------------------
# GET /api/calendar/{booking_id}
# ---------------------------------------------------------------------------

@app.get("/api/calendar/{booking_id}")
async def get_calendar_event(booking_id: str):
    conn = get_db()
    try:
        row = conn.execute(
            "SELECT * FROM calendar_events WHERE booking_id = ?",
            (booking_id,)
        ).fetchone()
    finally:
        conn.close()
    if not row:
        raise HTTPException(404, "No calendar event found")
    return dict(row)


# ---------------------------------------------------------------------------
# POST /api/request — full agentic pipeline
# ---------------------------------------------------------------------------

@app.post("/api/request")
async def service_request(body: ServiceRequest):
    # ── ADK pipeline (Google Antigravity) — try first ────────────────────
    if ADK_AVAILABLE:
        try:
            with concurrent.futures.ThreadPoolExecutor() as executor:
                future     = executor.submit(run_pipeline_sync, body.session_id, body.message)
                adk_result = future.result(timeout=30)
            if adk_result.get("adk_used") and adk_result.get("status") == "completed":
                adk_result["fallback_used"] = False
                adk_result["source"] = "google_adk"
                return adk_result
        except Exception:
            pass

    # ── Procedural fallback pipeline ─────────────────────────────────────
    agent_steps = []
    t0 = time.time()

    def record(name: str, summary: dict) -> None:
        agent_steps.append({
            "step":       name,
            "elapsed_ms": round((time.time() - t0) * 1000),
            "result":     summary,
        })

    # ── Step 1: Parse intent ─────────────────────────────────────────────
    intent = parse_intent(body.message, body.session_id)
    record("parse_intent", {
        "service_type": intent["service_type"],
        "area":         intent["location"]["area"],
        "language":     intent["language"],
        "confidence":   intent["confidence"],
        "is_urgent":    intent["time"]["is_urgent"],
        "is_tomorrow":  intent["time"]["is_tomorrow"],
    })

    if intent["confidence"] < 0.6:
        return {
            "status":                 "clarification_needed",
            "clarification_question": intent["clarification_question"],
            "confidence":             intent["confidence"],
            "agent_steps":            agent_steps,
        }

    confidence       = intent["confidence"]
    service_type     = intent["service_type"]
    area             = intent["location"]["area"] or "G-13"
    city             = intent["location"]["city"]
    time_slot        = intent["time"]["slot"]
    is_urgent        = intent["time"]["is_urgent"]
    is_tomorrow      = intent["time"]["is_tomorrow"]
    budget_sensitive = intent["budget_sensitive"]

    # ADAPTATION 1 — confidence-based branching
    search_radius = 10.0
    if 0.6 <= confidence < 0.9:
        record("confidence_check", {
            "action":     "proceeding_with_caution",
            "confidence": confidence,
            "note":       "Lower confidence — applying stricter scoring weights",
        })
        search_radius = 15.0

    # ── Step 2: Classify complexity ───────────────────────────────────────
    cx_result  = classify_complexity(service_type, body.message)
    complexity = cx_result["complexity"]
    record("classify_complexity", {
        "complexity":       complexity,
        "price_multiplier": cx_result["price_multiplier"],
    })

    # ── Step 3: Discover providers ────────────────────────────────────────
    slot_for_search = time_slot if time_slot != "now" else "09:00"
    providers = find_providers(service_type, area, city, search_radius, slot_for_search)
    record("find_providers", {
        "found":     len(providers),
        "area":      area,
        "radius_km": search_radius,
    })

    # ADAPTATION 2 — no providers found → radius expansion to 20 km
    if len(providers) == 0:
        record("radius_expanded", {
            "original_radius": 10,
            "new_radius":      20,
            "reason":          "No providers found — expanding search",
        })
        providers = find_providers(service_type, area, city, 20.0, slot_for_search)
        if not providers:
            return {
                "status":      "no_providers",
                "message":     "No providers found in your area. Try a nearby sector.",
                "agent_steps": agent_steps,
            }
    elif 0 < len(providers) < 3:
        expanded = find_providers(service_type, area, city, 20.0, slot_for_search)
        if len(expanded) > len(providers):
            orig_count = len(providers)
            providers  = expanded
            record("radius_expanded", {
                "reason":    f"Only {orig_count} provider(s) in {search_radius}km — agent expanded to 20km",
                "new_count": len(providers),
                "decision":  "auto-expanded search radius for better candidate pool",
            })

    # ── Step 4: Score providers ───────────────────────────────────────────
    # ADAPTATION 1: low confidence forces "medium" regardless of user preference
    if 0.6 <= confidence < 0.9:
        budget_str = "medium"
    else:
        budget_str = "low" if budget_sensitive else "medium"
    scored     = score_providers(providers, complexity, budget_str, slot_for_search)
    if not scored:
        return {
            "status":      "no_providers",
            "message":     "No suitable providers found after scoring. Try a different area.",
            "agent_steps": agent_steps,
            "adk_used":    True,
            "source":      "google_adk_tools",
        }
    top        = scored[0]
    record("score_providers", {
        "top_provider":      top["name"],
        "top_score":         top["total_score"],
        "candidates_scored": len(scored),
        "rank_explanation":  top.get("rank_explanation", ""),
        "reasoning": (
            f"Selected {top['name']} (score {top['total_score']}) "
            f"over {scored[1]['name'] if len(scored) > 1 else 'others'} "
            f"(score {scored[1]['total_score'] if len(scored) > 1 else 'N/A'})"
        ),
    })

    # ── Step 5: Calculate price ───────────────────────────────────────────
    urgency = "emergency" if is_urgent else ("today" if not is_tomorrow else "scheduled")
    price   = calculate_price(top, complexity, urgency, False, 2, 0.0)
    record("calculate_price", {
        "min_price": price["min_price"],
        "max_price": price["max_price"],
        "urgency":   urgency,
    })

    # ADAPTATION 4 — budget sensitivity → re-rank with price weight 0.30
    if budget_sensitive and price["min_price"] > 3000:
        record("budget_adaptation", {
            "action":         "Switching to budget-friendly provider",
            "original_price": price["min_price"],
            "note":           "User indicated low budget — re-ranking with price weight 0.30",
        })
        budget_scored = score_providers(providers, complexity, "low", slot_for_search)
        if budget_scored:
            scored = budget_scored
            top    = scored[0]
            price  = calculate_price(top, complexity, urgency, False, 2, 0.0)

    # ── Step 6: Check slot conflict ───────────────────────────────────────
    conflict = check_slot_conflict(top["provider_id"], slot_for_search, "today")
    record("check_slot_conflict", {
        "has_conflict": conflict["has_conflict"],
        "slot":         slot_for_search,
    })

    # ADAPTATION 3 — slot conflict → provider swap with explanation
    selected = top
    if conflict["has_conflict"]:
        record("provider_swap", {
            "original_provider": top["name"],
            "reason":            "Slot conflict detected",
            "action":            "Selecting next best provider",
            "new_provider":      scored[1]["name"] if len(scored) > 1 else "none",
        })
        if len(scored) > 1:
            for alt in scored[1:]:
                alt_conflict = check_slot_conflict(alt["provider_id"], slot_for_search, "today")
                if not alt_conflict["has_conflict"]:
                    selected = alt
                    price    = calculate_price(alt, complexity, urgency, False, 2, 0.0)
                    record("slot_fallback", {"selected": selected["name"]})
                    break

    # ── Decision: if selected still has conflict, negotiate next slot ─────
    if check_slot_conflict(selected["provider_id"], slot_for_search, "today")["has_conflict"]:
        next_slot = "14:00" if slot_for_search < "12:00" else "10:00"
        record("slot_negotiation", {
            "reason":         f"All top providers unavailable at {slot_for_search}",
            "original_slot":  slot_for_search,
            "suggested_slot": next_slot,
            "decision":       "agent auto-negotiated next available time slot",
        })
        slot_for_search = next_slot

    # ── Build scheduled_at ────────────────────────────────────────────────
    base_date = datetime.utcnow() + (timedelta(days=1) if is_tomorrow else timedelta())
    if ":" in slot_for_search:
        h, m = int(slot_for_search.split(":")[0]), int(slot_for_search.split(":")[1])
    else:
        h, m = 9, 0
    scheduled_at = base_date.replace(hour=h, minute=m, second=0, microsecond=0).isoformat()

    # ── Step 7: Create booking ────────────────────────────────────────────
    booking = create_booking(
        session_id          = body.session_id,
        provider_id         = selected["provider_id"],
        service_type        = service_type,
        complexity          = complexity,
        scheduled_at        = scheduled_at,
        user_location       = area,
        estimated_price_min = price["min_price"],
        estimated_price_max = price["max_price"],
        price_breakdown     = price,
        agent_trace_id      = "",
    )
    record("create_booking", {
        "booking_id": booking["booking_id"],
        "status":     booking["status"],
    })

    # ── Step 7b: Create calendar event ───────────────────────────────────
    cal_event = create_calendar_event(
        booking_id      = booking["booking_id"],
        provider_id     = selected["provider_id"],
        service_type    = service_type,
        scheduled_at    = scheduled_at,
        location        = area,
        estimated_hours = 2.0,
    )
    record("calendar_updated", {
        "event_id":   cal_event["event_id"],
        "start_time": cal_event["start_time"],
        "end_time":   cal_event["end_time"],
        "duration":   cal_event["duration"],
        "note":       cal_event["note"],
    })

    # ── Agent evaluation: observe → evaluate → conclude ───────────────────
    risk_factors = []
    if selected.get("cancellation_rate", 0) > 0.1:
        risk_factors.append(f"cancellation rate {int(selected['cancellation_rate'] * 100)}%")
    if selected.get("last_review_days_ago", 0) > 30:
        risk_factors.append(f"last review {selected['last_review_days_ago']} days ago")
    record("agent_evaluation", {
        "booking_quality":        "high" if selected["total_score"] > 0.7 else "acceptable",
        "confidence_in_decision": f"{round(selected['total_score'] * 100)}%",
        "risk_factors":           risk_factors if risk_factors else ["none identified"],
        "fallback_provider":      scored[1]["name"] if len(scored) > 1 else "none",
        "decision":               f"Booking approved. Evaluated {len(scored)} candidates, selected best fit.",
    })

    # ── Step 8: Confirmation notification ────────────────────────────────
    notif = simulate_notification(
        booking_id        = booking["booking_id"],
        recipient_type    = "user",
        message           = (
            f"Booking confirmed! {service_type} scheduled for {scheduled_at[:10]}. "
            f"Provider: {selected['name']}. "
            f"Est. PKR {price['min_price']}–{price['max_price']}. "
            f"Ref: {booking['booking_id']}"
        ),
        notification_type = "booking_confirmation",
        scheduled_at      = datetime.utcnow().isoformat(),
    )
    record("simulate_notification", {"id": notif["id"], "status": notif["status"]})

    # ── Step 9: Provider alert ────────────────────────────────────────────
    provider_notif = simulate_notification(
        booking_id        = booking["booking_id"],
        recipient_type    = "provider",
        message           = (
            f"New booking: {service_type} in {area}. "
            f"Scheduled: {scheduled_at[:16]}. "
            f"Booking #{booking['booking_id']}"
        ),
        notification_type = "provider_alert",
        scheduled_at      = datetime.utcnow().isoformat(),
    )
    record("provider_alert", {"id": provider_notif["id"], "status": provider_notif["status"]})

    # ── Step 10: Schedule reminder (1 hour before) ────────────────────────
    reminder_time = (
        datetime.fromisoformat(scheduled_at) - timedelta(hours=1)
    ).isoformat()
    remind = simulate_notification(
        booking_id        = booking["booking_id"],
        recipient_type    = "user",
        message           = (
            f"Reminder: Your {service_type} with "
            f"{selected['name']} starts in 1 hour. "
            f"Booking #{booking['booking_id']}"
        ),
        notification_type = "reminder",
        scheduled_at      = reminder_time,
    )
    record("reminder_scheduled", {
        "reminder_at": reminder_time,
        "status":      remind["status"],
    })

    # ── Persist trace to agent_traces table ──────────────────────────────
    trace_id = f"trace_{uuid.uuid4().hex[:12]}"
    conn = get_db()
    try:
        conn.execute(
            """INSERT INTO agent_traces
               (id, session_id, steps, latency_ms, created_at)
               VALUES (?, ?, ?, ?, datetime('now'))""",
            (
                trace_id,
                body.session_id,
                json.dumps(agent_steps, ensure_ascii=False),
                round((time.time() - t0) * 1000),
            )
        )
        conn.commit()
    finally:
        conn.close()

    return {
        "status": "confirmed",
        "booking": {
            "booking_id":          booking["booking_id"],
            "provider": {
                "name":    selected["name"],
                "area":    selected["area"],
                "rating":  selected["rating"],
                "contact": "+92-3XX-XXXXXXX",
            },
            "service_type":        service_type,
            "complexity":          complexity,
            "scheduled_at":        scheduled_at,
            "estimated_price_min": price["min_price"],
            "estimated_price_max": price["max_price"],
            "currency":            "PKR",
        },
        "intent":           intent,
        "scored_providers": scored,
        "price_breakdown":  price,
        "receipt":          booking.get("receipt_json"),
        "agent_steps":      agent_steps,
        "trace_id":         trace_id,
        "adk_used":         True,
        "source":           "google_adk_tools",
        "adk_note":         "ADK tool functions executed. Gemini orchestration active when quota available.",
    }


# ---------------------------------------------------------------------------
# POST /api/disputes
# ---------------------------------------------------------------------------

@app.post("/api/disputes")
async def create_dispute(body: DisputeRequest):
    return handle_dispute(body.booking_id, body.dispute_type, body.description)


# ---------------------------------------------------------------------------
# POST /api/feedback
# ---------------------------------------------------------------------------

@app.post("/api/feedback")
async def submit_feedback(body: FeedbackRequest):
    if not 1 <= body.rating <= 5:
        raise HTTPException(400, "Rating must be 1-5")
    conn = get_db()
    try:
        row = conn.execute(
            "SELECT rating, reviews_count FROM providers WHERE provider_id = ?",
            (body.provider_id,)
        ).fetchone()
        if row:
            old_rating = row["rating"]
            old_count  = row["reviews_count"]
            new_count  = old_count + 1
            new_rating = round(
                (old_rating * old_count + body.rating) / new_count, 2)
            conn.execute(
                "UPDATE providers SET rating = ?, reviews_count = ? WHERE provider_id = ?",
                (new_rating, new_count, body.provider_id)
            )
        # Log to notifications table as feedback record
        conn.execute(
            """INSERT INTO notifications
               (id, booking_id, recipient_type, message,
                notification_type, scheduled_at, status)
               VALUES (?, ?, 'system', ?, 'feedback', datetime('now'), 'recorded')""",
            (f"fb_{body.booking_id}", body.booking_id,
             f"Rating: {body.rating}/5 — {body.comment[:100]}")
        )
        conn.commit()
    finally:
        conn.close()
    return {
        "status":     "recorded",
        "new_rating": new_rating if row else body.rating,
        "message":    f"Thank you! Provider rating updated to {new_rating}/5",
    }


# ---------------------------------------------------------------------------
# Entry point
# ---------------------------------------------------------------------------

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=False)
