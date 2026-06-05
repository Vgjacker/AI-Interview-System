import os
from pathlib import Path
from urllib.parse import quote_plus


BASE_DIR = Path(__file__).resolve().parents[2]
ENV_FILE = BASE_DIR / ".env"


def load_env_file(path):
    if not path.exists():
        return

    for line in path.read_text().splitlines():
        line = line.strip()

        if not line or line.startswith("#") or "=" not in line:
            continue

        key, value = line.split("=", 1)
        key = key.strip()
        value = value.strip().strip('"').strip("'")

        if key and key not in os.environ:
            os.environ[key] = value


load_env_file(ENV_FILE)

MONGODB_USERNAME = os.getenv("MONGODB_USERNAME", "")
MONGODB_PASSWORD = os.getenv("MONGODB_PASSWORD", "")
MONGODB_CLUSTER_HOST = os.getenv("MONGODB_CLUSTER_HOST", "")
MONGODB_OPTIONS = os.getenv("MONGODB_OPTIONS", "retryWrites=true&w=majority")
MONGODB_DATABASE = os.getenv("MONGODB_DATABASE", "ai_interview_system")


def build_mongodb_uri():
    if MONGODB_USERNAME and MONGODB_PASSWORD and MONGODB_CLUSTER_HOST:
        username = quote_plus(MONGODB_USERNAME)
        password = quote_plus(MONGODB_PASSWORD)
        return (
            f"mongodb+srv://{username}:{password}@{MONGODB_CLUSTER_HOST}/"
            f"?{MONGODB_OPTIONS}"
        )

    return os.getenv("MONGODB_URI", "mongodb://127.0.0.1:27017")


MONGODB_URI = build_mongodb_uri()
