
from pymongo import MongoClient, errors
from datetime import datetime


# ==================================================
# 1. MONGODB CONFIGURATION
# ==================================================

MONGO_URI = "mongodb://localhost:27017/"
DATABASE_NAME = "FaceRecognition"

client = MongoClient(
    MONGO_URI,
    serverSelectionTimeoutMS=5000
)

db = client[DATABASE_NAME]

attendance_collection = db["Attendance"]
latest_verification_collection = db["LatestVerification"]
access_logs_collection = db["AccessLogs"]

print("mongodb_attendance.py LOADED")


# ==================================================
# 2. DATABASE CONNECTION CHECK
# ==================================================

def check_database_connection():

    try:
        client.admin.command("ping")
        print("MongoDB connection successful.")
        return True

    except errors.PyMongoError as error:
        print("MongoDB connection failed:", error)
        return False


# ==================================================
# 3. COMMON TIMESTAMP
# ==================================================

def get_current_timestamp():

    now = datetime.now()

    return {
        "datetime": now,
        "date": now.strftime("%d-%m-%Y"),
        "time": now.strftime("%H:%M:%S")
    }


# ==================================================
# 4. UPDATE LATEST VERIFICATION
# ==================================================

def update_latest_verification(
    name,
    service,
    today,
    current_time,
    role=None,
    status="Access Granted",
    reason=None
):
    """
    Store the latest verification for a service.

    Only one latest record is maintained per service.
    Full access history is stored separately in AccessLogs.
    """

    try:

        verification_data = {
            "identity": name,
            "role": role,
            "service": service,
            "status": status,
            "date": today,
            "time": current_time
        }

        if reason is not None:
            verification_data["reason"] = reason
        else:
            verification_data["reason"] = None

        latest_verification_collection.update_one(
            {"service": service},
            {
                "$set": verification_data
            },
            upsert=True
        )

        print(
            f"Latest verification updated: "
            f"{name} -> {service} -> {status}"
        )

        return True

    except errors.PyMongoError as error:

        print("Latest verification update failed:", error)
        return False


# ==================================================
# 5. RECORD ACCESS ATTEMPT
# ==================================================

def record_access_attempt(
    name,
    role,
    service,
    status,
    reason=None,
    attendance_recorded=False,
    attendance_action=None
):
    """
    Insert an individual access decision into AccessLogs.

    Unlike LatestVerification, this collection maintains
    multiple historical access records.
    """

    if not isinstance(name, str) or not name.strip():
        print("Invalid identity for access logging.")
        return False

    if not isinstance(service, str) or not service.strip():
        print("Invalid service for access logging.")
        return False

    if status not in ("Access Granted", "Access Denied"):
        print("Invalid access status.")
        return False

    try:

        timestamp = get_current_timestamp()

        log_record = {
            "identity": name.strip(),
            "role": role,
            "service": service.strip(),
            "status": status,
            "reason": reason,
            "date": timestamp["date"],
            "time": timestamp["time"],
            "timestamp": timestamp["datetime"],
            "attendance_recorded": attendance_recorded,
            "attendance_action": attendance_action
        }

        result = access_logs_collection.insert_one(log_record)

        print(
            f"ACCESS HISTORY SAVED: "
            f"{name} -> {service} -> {status}"
        )

        return result.inserted_id

    except errors.PyMongoError as error:

        print("Access history insertion failed:", error)
        return False


# ==================================================
# 6. RECORD ACCESS DENIAL
# ==================================================

def record_access_denial(
    name,
    role,
    service,
    reason="Permission denied."
):
    """
    Record a denied access attempt.

    Denied attempts are stored in AccessLogs.
    They are NOT inserted into Attendance.
    """

    if not isinstance(name, str) or not name.strip():
        print("Invalid identity for denied verification.")
        return "error"

    if not isinstance(service, str) or not service.strip():
        print("Invalid service for denied verification.")
        return "error"

    name = name.strip()
    service = service.strip()

    try:

        client.admin.command("ping")

        timestamp = get_current_timestamp()

        # ------------------------------------------
        # SAVE DENIED ACCESS HISTORY
        # ------------------------------------------

        log_id = record_access_attempt(
            name=name,
            role=role,
            service=service,
            status="Access Denied",
            reason=reason,
            attendance_recorded=False,
            attendance_action=None
        )

        if not log_id:
            return "error"

        # ------------------------------------------
        # UPDATE LATEST VERIFICATION
        # ------------------------------------------

        updated = update_latest_verification(
            name=name,
            service=service,
            today=timestamp["date"],
            current_time=timestamp["time"],
            role=role,
            status="Access Denied",
            reason=reason
        )

        if not updated:

            print(
                "WARNING: Access history saved, "
                "but LatestVerification update failed."
            )

        print(
            f"ACCESS DENIED: {name} -> {service}"
        )

        print("Reason:", reason)

        return "denied"

    except errors.PyMongoError as error:

        print("MongoDB operation failed:", error)
        return "error"

    except Exception as error:

        print("Unexpected denial logging error:", error)
        return "error"


# ==================================================
# 7. CREATE ACCESS LOG
# ==================================================

def create_access_log(
    name,
    service="Library",
    role="Student"
):
    """
    Record a successful authorization and attendance.

    Call this function ONLY after authorize_access()
    confirms that the person is authorized.
    """

    if not isinstance(name, str) or not name.strip():
        print("Invalid identity.")
        return "error"

    if not isinstance(service, str) or not service.strip():
        print("Invalid service.")
        return "error"

    if not isinstance(role, str) or not role.strip():
        print("Invalid role.")
        return "error"

    name = name.strip()
    service = service.strip()
    role = role.strip()

    try:

        # ------------------------------------------
        # CHECK DATABASE CONNECTION
        # ------------------------------------------

        client.admin.command("ping")

        timestamp = get_current_timestamp()

        today = timestamp["date"]
        current_time = timestamp["time"]

        # ------------------------------------------
        # CHECK EXISTING ATTENDANCE
        # ------------------------------------------

        existing_record = attendance_collection.find_one({
            "identity": name,
            "service": service,
            "date": today
        })

        attendance_action = None

        # ------------------------------------------
        # INSERT ATTENDANCE IF NOT ALREADY RECORDED
        # ------------------------------------------

        if existing_record:

            print(
                f"Attendance already logged for {name} "
                f"for {service} today."
            )

            attendance_action = "duplicate"

        else:

            attendance_record = {
                "identity": name,
                "role": role,
                "service": service,
                "date": today,
                "time": current_time,
                "status": "Access Granted"
            }

            attendance_collection.insert_one(attendance_record)

            print("INSERTED:", attendance_record)

            attendance_action = "created"

        # ------------------------------------------
        # SAVE SUCCESSFUL ACCESS HISTORY
        # ------------------------------------------

        log_id = record_access_attempt(
            name=name,
            role=role,
            service=service,
            status="Access Granted",
            reason=None,
            attendance_recorded=True,
            attendance_action=attendance_action
        )

        if not log_id:

            print(
                "WARNING: Attendance was processed, "
                "but AccessLogs insertion failed."
            )

        # ------------------------------------------
        # UPDATE LATEST VERIFICATION
        # ------------------------------------------

        updated = update_latest_verification(
            name=name,
            service=service,
            today=today,
            current_time=current_time,
            role=role,
            status="Access Granted",
            reason=None
        )

        if not updated:

            print(
                "WARNING: LatestVerification could not be updated."
            )

        # ------------------------------------------
        # FINAL RESULT
        # ------------------------------------------

        print(
            f"ACCESS GRANTED: {name} -> {service}"
        )

        if attendance_action == "duplicate":
            return "duplicate"

        return "created"

    except errors.PyMongoError as error:

        print("MongoDB operation failed:", error)
        return "error"

    except Exception as error:

        print("Unexpected database error:", error)
        return "error"


# ==================================================
# 8. CLOSE DATABASE CONNECTION
# ==================================================

def close_database_connection():

    try:
        client.close()
        print("MongoDB connection closed.")

    except Exception as error:
        print("Error closing MongoDB connection:", error)
