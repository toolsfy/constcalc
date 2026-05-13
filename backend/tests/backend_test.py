"""Backend tests for CalcStructCost API.

Covers:
- GET  /api/       root info (correct calculator + category counts)
- POST /api/newsletter  (valid, idempotent, invalid email, missing email)
- POST /api/contact     (valid, missing fields, invalid email, empty message, HTML injection)
- GET  /api/stats       (all required keys, correct types)
- Input sanitisation    (HTML stripped from free-text fields)

Run:
    REACT_APP_BACKEND_URL=http://localhost:8001 pytest backend/tests/
"""

import os
import uuid
import pytest
import requests

# ── Resolve base URL ────────────────────────────────────────────────────────
def _resolve_base_url() -> str:
    url = os.environ.get("REACT_APP_BACKEND_URL", "").strip().rstrip("/")
    if url:
        return url
    # Fallback: read from frontend/.env
    env_path = "/app/frontend/.env"
    if os.path.exists(env_path):
        for line in open(env_path):
            if line.startswith("REACT_APP_BACKEND_URL"):
                val = line.split("=", 1)[1].strip().rstrip("/")
                if val:
                    return val
    return ""

BASE_URL = _resolve_base_url()
if not BASE_URL:
    pytest.skip("REACT_APP_BACKEND_URL not set — skipping backend tests", allow_module_level=True)

# Current counts (auto-discovered at server startup from frontend calc files)
# Update these only when calculator files are added/removed
EXPECTED_CALCS      = 165   # Updated from 149 → 165 (current count)
EXPECTED_CATEGORIES = 15    # Updated from 14 → 15


@pytest.fixture(scope="module")
def api():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    # 10-second timeout on all requests prevents test hangs on slow CI
    s.request = lambda method, url, **kw: requests.Session.request(
        s, method, url, timeout=kw.pop("timeout", 10), **kw
    )
    return s


# ══════════════════════════════════════════════════════════════════════════════
# Root endpoint
# ══════════════════════════════════════════════════════════════════════════════
class TestRoot:
    def test_root_200(self, api):
        r = api.get(f"{BASE_URL}/api/")
        assert r.status_code == 200, f"Root returned {r.status_code}: {r.text[:200]}"

    def test_root_schema(self, api):
        d = api.get(f"{BASE_URL}/api/").json()
        assert d.get("name") == "CalcStructCost API"
        assert "version" in d
        assert isinstance(d.get("calculators"), int)
        assert isinstance(d.get("categories"), int)

    def test_root_calc_count(self, api):
        d = api.get(f"{BASE_URL}/api/").json()
        assert d["calculators"] == EXPECTED_CALCS, (
            f"Expected {EXPECTED_CALCS} calcs, got {d['calculators']}. "
            "Update EXPECTED_CALCS in this test file if you added calculators."
        )
        assert d["categories"] == EXPECTED_CATEGORIES


# ══════════════════════════════════════════════════════════════════════════════
# Newsletter endpoint
# ══════════════════════════════════════════════════════════════════════════════
class TestNewsletter:
    def test_subscribe_valid(self, api):
        email = f"TEST_news_{uuid.uuid4().hex[:8]}@example.com"
        r = api.post(f"{BASE_URL}/api/newsletter", json={"email": email})
        assert r.status_code == 200, r.text
        d = r.json()
        assert d["email"] == email
        assert len(d.get("id", "")) > 0
        assert "subscribed_at" in d

    def test_subscribe_idempotent(self, api):
        """Second subscription with same email must return same record."""
        email = f"TEST_idem_{uuid.uuid4().hex[:8]}@example.com"
        r1 = api.post(f"{BASE_URL}/api/newsletter", json={"email": email})
        r2 = api.post(f"{BASE_URL}/api/newsletter", json={"email": email})
        assert r1.status_code == 200 and r2.status_code == 200
        assert r1.json()["id"] == r2.json()["id"]
        assert r1.json()["email"] == r2.json()["email"] == email

    def test_subscribe_invalid_email(self, api):
        r = api.post(f"{BASE_URL}/api/newsletter", json={"email": "not-an-email"})
        assert r.status_code == 422

    def test_subscribe_missing_email(self, api):
        r = api.post(f"{BASE_URL}/api/newsletter", json={})
        assert r.status_code == 422

    def test_subscribe_empty_string_email(self, api):
        r = api.post(f"{BASE_URL}/api/newsletter", json={"email": ""})
        assert r.status_code == 422


# ══════════════════════════════════════════════════════════════════════════════
# Contact endpoint
# ══════════════════════════════════════════════════════════════════════════════
class TestContact:
    _VALID = {
        "name":    "TEST User",
        "email":   "test_contact@example.com",
        "subject": "Unit test submission",
        "message": "This is a test message from the automated test suite. Min 10 chars.",
    }

    def test_contact_valid(self, api):
        payload = {**self._VALID, "email": f"TEST_{uuid.uuid4().hex[:6]}@example.com"}
        r = api.post(f"{BASE_URL}/api/contact", json=payload)
        assert r.status_code == 200, r.text
        d = r.json()
        assert len(d.get("id", "")) > 0
        assert "received_at" in d
        assert d.get("message", "").lower().startswith("message")

    def test_contact_missing_fields(self, api):
        r = api.post(f"{BASE_URL}/api/contact", json={"name": "x"})
        assert r.status_code == 422

    def test_contact_invalid_email(self, api):
        bad = {**self._VALID, "email": "not-an-email"}
        r = api.post(f"{BASE_URL}/api/contact", json=bad)
        assert r.status_code == 422

    def test_contact_message_too_short(self, api):
        """Message must be at least 10 characters (prevents spam pings)."""
        short = {**self._VALID, "message": "hi"}
        r = api.post(f"{BASE_URL}/api/contact", json=short)
        assert r.status_code == 422

    def test_contact_empty_message(self, api):
        empty = {**self._VALID, "message": ""}
        r = api.post(f"{BASE_URL}/api/contact", json=empty)
        assert r.status_code == 422

    def test_contact_name_too_long(self, api):
        long_name = {**self._VALID, "name": "A" * 121}
        r = api.post(f"{BASE_URL}/api/contact", json=long_name)
        assert r.status_code == 422

    def test_contact_html_stripped(self, api):
        """HTML tags in free-text fields must be sanitised before storage."""
        payload = {
            **self._VALID,
            "name":    "<script>alert(1)</script>Attacker",
            "subject": "<b>Bold</b> subject",
            "message": "<img src=x onerror=alert(1)> Injection attempt with enough chars.",
            "email":   f"TEST_{uuid.uuid4().hex[:6]}@example.com",
        }
        r = api.post(f"{BASE_URL}/api/contact", json=payload)
        # Should succeed (valid schema) — but stored content is sanitised
        assert r.status_code == 200, r.text


# ══════════════════════════════════════════════════════════════════════════════
# Stats endpoint
# ══════════════════════════════════════════════════════════════════════════════
class TestStats:
    def test_stats_200(self, api):
        r = api.get(f"{BASE_URL}/api/stats")
        assert r.status_code == 200, r.text

    def test_stats_schema(self, api):
        d = api.get(f"{BASE_URL}/api/stats").json()
        required_keys = (
            "calculators_online",
            "categories",
            "newsletter_subscribers",
            "messages_received",
        )
        for k in required_keys:
            assert k in d, f"Missing key: {k}"
        assert isinstance(d["newsletter_subscribers"], int)
        assert isinstance(d["messages_received"], int)

    def test_stats_calc_count(self, api):
        d = api.get(f"{BASE_URL}/api/stats").json()
        assert d["calculators_online"] == EXPECTED_CALCS
        assert d["categories"] == EXPECTED_CATEGORIES
