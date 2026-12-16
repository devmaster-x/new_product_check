import asyncio
from unittest.mock import AsyncMock
from fastapi.testclient import TestClient

from app.main import app
from app.jobs import JobRegistry


def test_job_registry_create():
    registry = JobRegistry()
    job = registry.create("collect")
    assert job.status == "queued"
    assert job.done == 0
    assert registry.get(job.id) is job
    assert registry.get("missing") is None


def test_job_registry_max_jobs():
    registry = JobRegistry(max_jobs=2)
    job1 = registry.create("collect")
    registry.create("collect")
    registry.create("collect")
    jobs = registry.list()
    assert len(jobs) == 2
    assert job1.id not in [j.id for j in jobs]


def test_job_registry_run_success():
    registry = JobRegistry()
    job = registry.create("test")

    async def work(job):
        job.total = 2
        job.done = 2
        return {"ok": True}

    asyncio.run(registry.run(job, work))
    assert job.status == "done"
    assert job.result == {"ok": True}
    assert job.finished_at is not None


def test_job_registry_run_failure():
    registry = JobRegistry()
    job = registry.create("test")

    async def work(job):
        raise RuntimeError("boom")

    asyncio.run(registry.run(job, work))
    assert job.status == "failed"
    assert job.errors == ["boom"]


def test_job_routes():
    client = TestClient(app)
    import app.main as main
    original_func = main._collect_all_work
    main._collect_all_work = AsyncMock(return_value={"total": 0})
    
    try:
        response = client.post("/jobs/collect")
        assert response.status_code == 202
        data = response.json()
        assert data["kind"] == "collect"
        
        job_id = data["id"]
        response = client.get(f"/jobs/{job_id}")
        assert response.status_code == 200
        assert response.json()["id"] == job_id
        
        response = client.get("/jobs/unknown")
        assert response.status_code == 404
    finally:
        main._collect_all_work = original_func
