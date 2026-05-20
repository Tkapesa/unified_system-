from fastapi import APIRouter

from logic import check_all_services, get_cpu_usage, get_memory_usage

router = APIRouter()


@router.get("/health")
def health() -> dict:
	return {"status": "ok"}


@router.get("/system")
def system() -> dict:
	return {
		"cpu_usage": get_cpu_usage(),
		"memory_usage": get_memory_usage(),
	}


@router.get("/all_services")
def all_services() -> dict:
	return check_all_services()
