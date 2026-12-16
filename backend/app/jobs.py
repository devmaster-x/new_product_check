import logging
import threading
import uuid
from dataclasses import dataclass, field, asdict
from datetime import datetime
from typing import Any, Awaitable, Callable, Dict, List, Optional

logger = logging.getLogger(__name__)

MAX_JOBS = 50


@dataclass
class Job:
    id: str
    kind: str
    status: str = "queued"
    total: int = 0
    done: int = 0
    errors: List[str] = field(default_factory=list)
    result: Optional[Dict[str, Any]] = None
    created_at: datetime = field(default_factory=datetime.utcnow)
    started_at: Optional[datetime] = None
    finished_at: Optional[datetime] = None

    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)


class JobRegistry:
    def __init__(self, max_jobs: int = MAX_JOBS):
        self._jobs: Dict[str, Job] = {}
        self._lock = threading.Lock()
        self._max_jobs = max_jobs

    def create(self, kind: str) -> Job:
        job = Job(id=uuid.uuid4().hex, kind=kind)
        with self._lock:
            self._jobs[job.id] = job
            while len(self._jobs) > self._max_jobs:
                oldest = next(iter(self._jobs))
                del self._jobs[oldest]
        logger.info(f"Job {job.id} ({kind}) created")
        return job

    def get(self, job_id: str) -> Optional[Job]:
        with self._lock:
            return self._jobs.get(job_id)

    def list(self, limit: int = 20) -> List[Job]:
        with self._lock:
            jobs = list(self._jobs.values())
        return sorted(jobs, key=lambda job: job.created_at, reverse=True)[:limit]

    async def run(self, job: Job, work: Callable[[Job], Awaitable[Dict[str, Any]]]) -> None:
        job.status = "running"
        job.started_at = datetime.utcnow()
        try:
            job.result = await work(job)
            job.status = "done"
            logger.info(f"Job {job.id} ({job.kind}) done: {job.done}/{job.total}, {len(job.errors)} errors")
        except Exception as e:
            job.status = "failed"
            job.errors.append(str(e))
            logger.error(f"Job {job.id} ({job.kind}) failed: {e}")
        finally:
            job.finished_at = datetime.utcnow()