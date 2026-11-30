"""Deterministic timezone-aware Market-Hour Gatekeeper & Audit-Log Suppression."""

from datetime import datetime, timedelta
from typing import Any, Dict, List, Optional
import pytz

from backend.config import (
    AUDIT_WINDOW_DAYS,
    DATE2_BARRIER_HOUR,
    FORECAST_HORIZON_HOURS,
    GLOBAL_GOLD_CLOSE_HOUR_EST,
    GLOBAL_GOLD_CLOSE_WEEKDAY_EST,
    GLOBAL_GOLD_REOPEN_HOUR_EST,
    GLOBAL_GOLD_REOPEN_WEEKDAY_EST,
    GLOBAL_MARKET_TZ,
    LOCAL_TZ,
    LOCKED_WEEKDAY_LOCAL,
    POST_RELEASE_LOCK_END_HOUR,
    POST_RELEASE_LOCK_END_MINUTE,
    PREFIX_ANCHOR_CUTOFF_HOUR,
    PREFIX_ANCHOR_CUTOFF_MINUTE,
    PREFIX_WINDOW_START_HOUR,
    PROB_ONLY_END_HOUR,
    PROB_ONLY_START_HOUR,
)

NPT = pytz.timezone(LOCAL_TZ)
NYT = pytz.timezone(GLOBAL_MARKET_TZ)


def now_npt() -> datetime:
    """Return current timezone-aware datetime in Asia/Kathmandu."""
    return datetime.now(NPT)


def is_global_gold_market_closed(dt_npt: Optional[datetime] = None) -> bool:
    """Return True if NY/COMEX global gold market is in its weekend close window."""
    dt_local = dt_npt or now_npt()
    dt_ny = dt_local.astimezone(NYT)
    wd = dt_ny.weekday()
    hr = dt_ny.hour

    if wd == GLOBAL_GOLD_CLOSE_WEEKDAY_EST and hr >= GLOBAL_GOLD_CLOSE_HOUR_EST:
        return True
    if wd == 5:  # Saturday NYT
        return True
    if wd == GLOBAL_GOLD_REOPEN_WEEKDAY_EST and hr < GLOBAL_GOLD_REOPEN_HOUR_EST:
        return True
    return False


def next_trading_date_npt(dt_npt: Optional[datetime] = None, days_ahead: int = 0) -> str:
    """Return next valid Nepal trading date (skipping Saturday) as YYYY-MM-DD."""
    dt = (dt_npt or now_npt()) + timedelta(days=days_ahead)
    while dt.weekday() == LOCKED_WEEKDAY_LOCAL:
        dt += timedelta(days=1)
    return dt.strftime("%Y-%m-%d")


def evaluate_market_gatekeeper(
    requested_mode: str = "auto",
    horizon_hours: Optional[int] = None,
    dt_npt: Optional[datetime] = None,
    today_published: bool = False,
) -> Dict[str, Any]:
    """Evaluate Saturday lockout, global gold close, NPT barriers, and UI visibility."""
    now = dt_npt or now_npt()
    global_closed = is_global_gold_market_closed(now)
    gold_feed_status = "PAUSED_MARKET_CLOSE" if global_closed else "ACTIVE"

    # Strict Saturday Lockout in Asia/Kathmandu
    if now.weekday() == LOCKED_WEEKDAY_LOCAL:
        next_sun = next_trading_date_npt(now, days_ahead=1)
        return {
            "npt_timestamp": now.isoformat(),
            "npt_display": now.strftime("%Y-%m-%d %H:%M:%S NPT"),
            "is_locked_saturday": True,
            "is_global_gold_closed": global_closed,
            "gold_feed_status": gold_feed_status,
            "mode_phase": "LOCKED_SATURDAY",
            "ui_visibility": "LOCKED_SATURDAY",
            "target_fix_date": next_sun,
            "requested_horizon_label": "Next Trading Day (Sunday)",
            "date2_allowed": False,
            "lock_reason": "Nepal bullion market is closed on Saturdays (Asia/Kathmandu).",
        }

    hr = now.hour
    minute = now.minute
    in_post_release_cooldown = (
        (hr == PREFIX_ANCHOR_CUTOFF_HOUR and minute >= PREFIX_ANCHOR_CUTOFF_MINUTE)
        or (hr == POST_RELEASE_LOCK_END_HOUR and minute < POST_RELEASE_LOCK_END_MINUTE)
    )

    date2_allowed = hr >= DATE2_BARRIER_HOUR

    if requested_mode == "today" or (requested_mode == "auto" and not date2_allowed):
        target_fix_date = next_trading_date_npt(now, days_ahead=0)
        if today_published and hr < DATE2_BARRIER_HOUR:
            horizon_label = "Today Official Fix Published"
            mode_phase = "TODAY_ALREADY_PUBLISHED"
            ui_visibility = "PUBLISHED_TODAY"
        else:
            horizon_label = "Today Pre-Fix"
            mode_phase = "POST_RELEASE_COOLDOWN" if in_post_release_cooldown else "TODAY_PRE_FIX"
            ui_visibility = "FULL_PRICE"
    else:
        # Tomorrow or specific horizon
        if not date2_allowed and requested_mode in ("tomorrow", "specific_time"):
            target_fix_date = next_trading_date_npt(now, days_ahead=0)
            horizon_label = "Today Pre-Fix (Date-2 Barrier Active)"
            mode_phase = "DATE2_BARRIER_BLOCKED"
            ui_visibility = "FULL_PRICE"
        else:
            target_fix_date = next_trading_date_npt(now, days_ahead=1)
            if requested_mode == "specific_time" and horizon_hours is not None:
                clamped_h = max(1, min(int(horizon_hours), FORECAST_HORIZON_HOURS))
                horizon_label = f"+{clamped_h}h Specific Horizon"
            else:
                horizon_label = "Tomorrow Official Fix"

            if PROB_ONLY_START_HOUR <= hr < PROB_ONLY_END_HOUR:
                mode_phase = "PROBABILITY_ONLY_WINDOW"
                ui_visibility = "PROBABILITY_ONLY"
            else:
                mode_phase = "TOMORROW_FULL_UNLOCKED"
                ui_visibility = "FULL_PRICE"

    return {
        "npt_timestamp": now.isoformat(),
        "npt_display": now.strftime("%Y-%m-%d %H:%M:%S NPT"),
        "is_locked_saturday": False,
        "is_global_gold_closed": global_closed,
        "gold_feed_status": gold_feed_status,
        "mode_phase": mode_phase,
        "ui_visibility": ui_visibility,
        "target_fix_date": target_fix_date,
        "requested_horizon_label": horizon_label,
        "date2_allowed": date2_allowed,
        "in_prefix_window": PREFIX_WINDOW_START_HOUR <= hr < PREFIX_ANCHOR_CUTOFF_HOUR,
        "lock_reason": None,
    }


def compute_audit_slot_suppression(
    wrong_records: List[Dict[str, Any]],
    current_hour: int,
    audit_window_days: int = AUDIT_WINDOW_DAYS,
) -> Dict[str, Any]:
    """Track recurring wrong prediction hour-slots over AUDIT_WINDOW_DAYS and flag suppression."""
    cutoff = now_npt() - timedelta(days=audit_window_days)
    slot_counts: Dict[int, int] = {}
    recent_wrong_count = 0

    for rec in wrong_records:
        ts_str = rec.get("logged_at_npt") or rec.get("date")
        if not ts_str:
            continue
        try:
            dt = datetime.fromisoformat(str(ts_str).replace("Z", "+00:00"))
            if dt.tzinfo is None:
                dt = NPT.localize(dt)
            if dt >= cutoff:
                recent_wrong_count += 1
                h = dt.hour
                slot_counts[h] = slot_counts.get(h, 0) + 1
        except ValueError:
            continue

    current_slot_misses = slot_counts.get(current_hour, 0)
    suppressed = current_slot_misses >= 3
    return {
        "audit_window_days": audit_window_days,
        "recent_wrong_count": recent_wrong_count,
        "current_hour_misses": current_slot_misses,
        "slot_suppressed": suppressed,
        "recurring_failure_slots": sorted(
            [{"hour_npt": h, "misses": c} for h, c in slot_counts.items() if c >= 2],
            key=lambda x: x["misses"],
            reverse=True,
        ),
    }
