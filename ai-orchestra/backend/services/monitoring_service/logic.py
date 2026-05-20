import psutil
import requests

from config import SERVICE_NAME, SERVICES


def get_health() -> dict:
	return {
		"status": "ok",
		"service": SERVICE_NAME,
	}


def get_cpu_usage() -> float:
	return float(psutil.cpu_percent())


def get_memory_usage() -> float:
	return float(psutil.virtual_memory().percent)


def get_system_metrics() -> dict:
	return {
		"cpu_usage": get_cpu_usage(),
		"memory_usage": get_memory_usage(),
	}


def check_all_services() -> dict:
	results = {}

	for service_name, service_url in SERVICES.items():
		try:
			response = requests.get(service_url, timeout=3)
			results[service_name] = {
				"service_name": "ok" if response.status_code == 200 else "failed",
				"status_code": int(response.status_code),
			}
		except requests.RequestException:
			results[service_name] = {
				"service_name": "failed",
				"status_code": None,
			}

	return results
