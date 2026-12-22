import pytest
from httpx import ASGITransport, AsyncClient
from backend.app.main import app


@pytest.mark.asyncio
async def test_root_endpoint():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        res = await client.get("/")
        assert res.status_code == 200
        data = res.json()
        assert data["status"] == "online"
        assert "SIGNPAL" in data["name"]


@pytest.mark.asyncio
async def test_health_endpoint():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        res = await client.get("/health")
        assert res.status_code == 200
        data = res.json()
        assert "components" in data
        assert "api" in data["components"]
        assert "circuit_breakers" in data


@pytest.mark.asyncio
async def test_inference_pipeline_endpoint():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        payload = {"text": "I need some water"}
        res = await client.post("/api/inference", json=payload)
        assert res.status_code == 200
        data = res.json()
        assert data["transcript"] == "I need some water"
        assert "WATER" in data["gloss"]
        assert len(data["motions"]) > 0
        assert data["latency_ms"] > 0
        assert data["confidence"] > 0.5
        assert "latency_breakdown" in data
        assert data["latency_breakdown"]["total_ms"] > 0


@pytest.mark.asyncio
async def test_dataset_stats_endpoint():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        res = await client.get("/api/datasets/stats")
        assert res.status_code == 200
        stats = res.json()
        assert "total_sentences" in stats
        assert "total_signers" in stats
