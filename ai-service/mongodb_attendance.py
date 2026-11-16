from pymongo import MongoClient
from datetime import datetime

client = MongoClient(
    "mongodb://localhost:27017/"
)

db = client["FaceRecognition"]

attendance_collection = db["Attendance"]
latest_verification_collection = db["LatestVerification"]

print("mongodb_attendance.py LOADED")


def create_access_log(name, service="Library"):

    today = datetime.now().strftime("%d-%m-%Y")

    record = {
        "identity": name,
        "service": service,
        "date": today,
        "time": datetime.now().strftime("%H:%M:%S"),
        "status": "Access Granted"
    }

    attendance_collection.insert_one(record)

    print("INSERTED:", record)

    latest_verification_collection.delete_many({})

    latest_verification_collection.insert_one({
        "identity": name,
        "role": "Student",
        "service": service,
        "status": "Access Granted"
    })

    print(
        f"Access Granted for {name} -> {service}"
    )