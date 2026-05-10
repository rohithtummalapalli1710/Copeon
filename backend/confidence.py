from datetime import datetime, date
from typing import Optional
from models import ConfidenceBreakdown

TRUSTED_SOURCES = {"RetailMeNot", "CouponFollow", "Dealhack", "Honey", "Coupons.com"}


def calculate_confidence(
    source: str,
    expiry_date: Optional[str] = None,
    verified_at: Optional[str] = None,
    success_rate: Optional[float] = None,
    is_site_wide: bool = False,
) -> tuple[int, ConfidenceBreakdown]:
    breakdown = ConfidenceBreakdown()

    # Not expired: +30
    if expiry_date:
        try:
            exp = datetime.strptime(expiry_date, "%Y-%m-%d").date()
            breakdown.not_expired = 30 if exp >= date.today() else 0
        except ValueError:
            breakdown.not_expired = 10  # unknown format, partial credit
    else:
        breakdown.not_expired = 15  # no expiry info = assume valid

    # Recently verified: +25
    if verified_at:
        try:
            verified = datetime.fromisoformat(verified_at)
            days_ago = (datetime.now() - verified).days
            if days_ago <= 7:
                breakdown.recently_verified = 25
            elif days_ago <= 30:
                breakdown.recently_verified = 15
            elif days_ago <= 90:
                breakdown.recently_verified = 5
        except ValueError:
            pass

    # Trusted source: +20
    if source in TRUSTED_SOURCES:
        breakdown.trusted_source = 20

    # High success rate: +15
    if success_rate is not None:
        if success_rate >= 0.8:
            breakdown.high_success_rate = 15
        elif success_rate >= 0.5:
            breakdown.high_success_rate = 10
        elif success_rate >= 0.3:
            breakdown.high_success_rate = 5

    # Site-wide coupon: +10
    if is_site_wide:
        breakdown.site_wide = 10

    total = (
        breakdown.not_expired
        + breakdown.recently_verified
        + breakdown.trusted_source
        + breakdown.high_success_rate
        + breakdown.site_wide
    )

    return min(total, 100), breakdown
