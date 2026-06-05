from datetime import datetime, timezone

import certifi
from pymongo import MongoClient
from pymongo.errors import PyMongoError, ServerSelectionTimeoutError


from app.config.settings import (
    MONGODB_URI,
    MONGODB_DATABASE,
)

DATABASE_NAME = MONGODB_DATABASE


def safe_database_error(error):
    message = str(error).split("\n")[0]

    if "Username and password must be escaped" in message:
        return (
            "MongoDB username/password contains special characters. "
            "Use MONGODB_USERNAME, MONGODB_PASSWORD, and MONGODB_CLUSTER_HOST "
            "in server/.env so the app can encode them automatically."
        )

    if "bad auth" in message.lower() or "authentication failed" in message.lower():
        return "MongoDB authentication failed. Check username, password, and database user permissions."

    if "certificate verify failed" in message.lower():
        return "MongoDB TLS certificate verification failed. Install/use the certifi CA bundle."

    return message


def get_database():
    client = MongoClient(
        MONGODB_URI,
        serverSelectionTimeoutMS=1500,
        tlsCAFile=certifi.where(),
    )
    client.admin.command("ping")
    return client[DATABASE_NAME]


def save_student_upload(student_data):
    try:
        database = get_database()
        payload = {
            **student_data,
            "createdAt": datetime.now(timezone.utc),
        }
        result = database.student_uploads.insert_one(payload)

        return {
            "saved": True,
            "studentId": str(result.inserted_id),
        }
    except (PyMongoError, ServerSelectionTimeoutError) as error:
        return {
            "saved": False,
            "error": safe_database_error(error),
        }


def list_student_uploads(limit=25):
    database = get_database()
    uploads = database.student_uploads.find(
        {},
        {
            "resumeText": 0,
        },
    ).sort("createdAt", -1).limit(limit)

    students = []

    for upload in uploads:
        upload["_id"] = str(upload["_id"])
        students.append(upload)

    return students
