import io
import os
import sys
from pathlib import Path

# Use an isolated SQLite DB for unit/API verification so tests never touch prod DB
os.environ["DATABASE_URL"] = "sqlite:///./test_krishimitra.db"
os.environ["JWT_SECRET"] = "test-secret-for-unit-tests"
os.environ["GEMINI_API_KEY"] = ""
os.environ["DATA_GOV_API_KEY"] = ""

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402
from PIL import Image, ImageDraw  # noqa: E402
from app.main import app  # noqa: E402
from app.database import init_db  # noqa: E402

init_db()
client = TestClient(app)


def _make_leaf_image_bytes(width=320, height=320, color=(45, 145, 55)) -> bytes:
    img = Image.new("RGB", (width, height), (220, 230, 220))
    draw = ImageDraw.Draw(img)
    draw.ellipse((40, 40, width - 40, height - 40), fill=color)
    # Add veins/spots for realistic edge sharpness
    draw.line((width // 2, 50, width // 2, height - 50), fill=(30, 100, 35), width=4)
    for y in range(90, height - 90, 40):
        draw.line((width // 2, y, width // 2 + 65, y - 20), fill=(35, 110, 40), width=2)
        draw.line((width // 2, y, width // 2 - 65, y - 20), fill=(35, 110, 40), width=2)
    buf = io.BytesIO()
    img.save(buf, format="JPEG")
    return buf.getvalue()


def test_health_and_locations():
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"

    states = client.get("/locations/states")
    assert states.status_code == 200
    assert "Maharashtra" in states.json()["states"]

    rev = client.get("/locations/reverse?lat=21.14&lon=79.08")
    assert rev.status_code == 200
    assert rev.json()["district"] == "Nagpur"


def test_auth_and_profile_flow():
    signup = client.post(
        "/auth/signup",
        json={
            "name": "Test Farmer",
            "email": "testfarmer@example.com",
            "password": "password123",
            "preferred_lang": "hi",
            "farm_profile": {
                "state": "Punjab",
                "district": "Ludhiana",
                "mandi": "Khanna Mandi",
                "primary_crop": "Wheat",
                "soil_type": "Alluvial Loam",
                "irrigation_type": "Drip Irrigation",
                "farm_size_acres": 5.0,
            },
        },
    )
    assert signup.status_code == 201
    token = signup.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    me = client.get("/auth/me", headers=headers)
    assert me.status_code == 200
    assert me.json()["farm_profile"]["primary_crop"] == "Wheat"

    upd = client.put(
        "/auth/profile",
        headers=headers,
        json={"primary_crop": "Cotton", "state": "Maharashtra", "district": "Nagpur"},
    )
    assert upd.status_code == 200
    assert upd.json()["farm_profile"]["primary_crop"] == "Cotton"

    login = client.post(
        "/auth/login",
        json={"email": "testfarmer@example.com", "password": "password123"},
    )
    assert login.status_code == 200
    assert "access_token" in login.json()


def test_weather_mandi_advisory_disease_chat():
    w = client.get("/weather?state=Maharashtra&district=Nagpur")
    assert w.status_code == 200
    assert "spraying_window" in w.json()
    assert len(w.json()["spraying_window"]["hourly"]) == 24

    m = client.get("/mandi?state=Maharashtra&commodity=Cotton")
    assert m.status_code == 200
    assert len(m.json()["records"]) >= 1
    assert len(m.json()["trend_series"]) > 10

    adv = client.get("/advisory?state=Maharashtra&district=Nagpur&crop=Cotton")
    assert adv.status_code == 200
    assert len(adv.json()["cards"]) >= 4
    assert len(adv.json()["cards"][0]["triggered_rules"]) >= 1

    img_bytes = _make_leaf_image_bytes()
    dis = client.post(
        "/disease/predict",
        files={"file": ("leaf.jpg", img_bytes, "image/jpeg")},
        data={"crop_name": "Cotton"},
    )
    assert dis.status_code == 200
    djson = dis.json()
    assert djson["quality"]["passed"] is True
    assert djson["quality"]["score"] >= 50
    assert "diagnosis_en" in djson

    chat = client.post(
        "/chat",
        json={
            "message": "Should I spray today?",
            "lang": "en",
            "state": "Maharashtra",
            "district": "Nagpur",
            "crop": "Cotton",
        },
    )
    assert chat.status_code == 200
    assert len(chat.json()["reply"]) > 20


if __name__ == "__main__":
    test_health_and_locations()
    test_auth_and_profile_flow()
    test_weather_mandi_advisory_disease_chat()
    print("ALL BACKEND TESTS PASSED")
