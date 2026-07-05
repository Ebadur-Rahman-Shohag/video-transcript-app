from app.db.mongo import get_jobs_collection


def update_progress(job_id: str, progress: float, stage: str) -> None:
    get_jobs_collection().update_one(
        {"jobId": job_id},
        {"$set": {"progress": progress, "stage": stage}},
    )


def is_cancelled(job_id: str) -> bool:
    doc = get_jobs_collection().find_one({"jobId": job_id}, {"status": 1})
    return doc is not None and doc.get("status") == "cancelled"


def set_cancelled(job_id: str) -> None:
    get_jobs_collection().update_one(
        {"jobId": job_id},
        {
            "$set": {
                "status": "cancelled",
                "progress": 0,
                "stage": "cancelled",
                "error": "Cancelled by user",
            }
        },
    )


def set_completed(job_id: str, result: dict) -> None:
    get_jobs_collection().update_one(
        {"jobId": job_id},
        {
            "$set": {
                "status": "completed",
                "progress": 100,
                "stage": "completed",
                "result": result,
                "error": None,
            }
        },
    )


def set_failed(job_id: str, error_message: str) -> None:
    get_jobs_collection().update_one(
        {"jobId": job_id},
        {
            "$set": {
                "status": "failed",
                "progress": 0,
                "stage": "failed",
                "error": error_message,
            }
        },
    )
