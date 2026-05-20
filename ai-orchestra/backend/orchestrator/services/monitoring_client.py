import requests

from config import MONITORING_SERVICE_URL


def get_status():
	response = requests.get(f"{MONITORING_SERVICE_URL}/all_services")
	return response.json()
