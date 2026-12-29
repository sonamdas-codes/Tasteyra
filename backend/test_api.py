import json
import os
import pytest

from urllib.request import Request, urlopen
from urllib.error import HTTPError
from urllib.parse import urlencode

BASE_URL = os.getenv(
    "TEST_API_URL",
    "http://127.0.0.1:8000"
)


def api_request(endpoint, payload=None):
    if payload is None:
        request = Request(BASE_URL + endpoint)
    else:
        request = Request(
            BASE_URL + endpoint,
            data=json.dumps(payload).encode(),
            headers={"Content-Type": "application/json"},
            method="POST"
        )

    with urlopen(request, timeout=60) as response:
        assert response.status == 200
        return json.loads(response.read())


restaurant = {
    "country_code": 1,
    "city": "New Delhi",
    "currency": "Indian Rupees(Rs.)",
    "average_cost_for_two": 1000,
    "price_range": 2,
    "has_table_booking": "Yes",
    "has_online_delivery": "Yes"
}

rating_input = {
    **restaurant,
    "cuisines": ["North Indian", "Chinese"]
}


def test_health():
    result = api_request("/api/health")
    assert result["status"] == "healthy"


def test_options():
    result = api_request("/api/options")
    assert len(result["locations"]) > 0


def test_rating_prediction():
    result = api_request(
        "/api/predict-rating",
        rating_input
    )
    assert 0 <= result["predicted_rating"] <= 5


def test_rating_explanation():
    result = api_request(
        "/api/explain-rating",
        rating_input
    )
    assert len(result["explanation"]) > 0


def test_cuisine_classification():
    result = api_request(
        "/api/classify-cuisine",
        {
            **restaurant,
            "restaurant_name": "Royal Punjabi Kitchen"
        }
    )

    assert "predicted_cuisines" in result
    assert isinstance(result["predicted_cuisines"], list)


def test_restaurant_recommendations():
    result = api_request(
        "/api/recommend",
        {
            "preferred_cuisines": [
                "North Indian",
                "Chinese"
            ],
            "country_code": 1,
            "city": "New Delhi",
            "max_price_range": 2,
            "max_cost": 1000,
            "currency": "Indian Rupees(Rs.)",
            "limit": 5
        }
    )

    assert 0 < len(result["recommendations"]) <= 5


def test_analytics():
    result = api_request("/api/analytics")
    assert isinstance(result, dict)
    assert result


def test_location_analytics():
    query = urlencode({
        "country_code": 1,
        "city": "New Delhi",
        "limit": 10
    })

    result = api_request(
        "/api/analytics/locations?" + query
    )

    assert 0 < len(result["locations"]) <= 10

    for location in result["locations"]:
        assert "latitude" in location
        assert "longitude" in location
        assert location["city"] == "New Delhi"


def test_model_metrics():
    result = api_request("/api/metrics")
    assert isinstance(result, dict)
    assert result


def test_invalid_input_validation():
    with pytest.raises(HTTPError) as error:
        api_request(
            "/api/predict-rating",
            {
                **rating_input,
                "price_range": 10
            }
        )

    assert error.value.code == 422