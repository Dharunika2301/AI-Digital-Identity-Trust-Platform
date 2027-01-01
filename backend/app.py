import os
import sys
import shutil
import subprocess
from pathlib import Path
from datetime import datetime

import pandas as pd

from flask import (
    Flask,
    jsonify,
    request,
    send_file,
    send_from_directory
)

from flask_cors import CORS
from pymongo import MongoClient
from pymongo.errors import PyMongoError
from bson.objectid import ObjectId

from reportlab.platypus import SimpleDocTemplate, Table, TableStyle
from reportlab.lib import colors


# =========================================================
# APPLICATION CONFIGURATION
# =========================================================

app = Flask(__name__)
CORS(app)

PROJECT_DIR = Path(__file__).resolve().parent.parent
AI_SERVICE_DIR = PROJECT_DIR / "ai-service"
DATASET_DIR = AI_SERVICE_DIR / "dataset"
UNKNOWN_FACES_DIR = AI_SERVICE_DIR / "unknown_faces"
EXPORT_DIR = Path(__file__).resolve().parent


# =========================================================
# MONGODB CONNECTION
# =========================================================

MONGO_URI = "mongodb://localhost:27017/"

client = MongoClient(
    MONGO_URI,
    serverSelectionTimeoutMS=5000
)

db = client["FaceRecognition"]

attendance_collection = db["Attendance"]
unknown_collection = db["UnknownFaces"]
faculty_collection = db["Faculty"]
subjects_collection = db["Subjects"]
students_collection = db["Students"]
assignment_collection = db["Assignments"]
latest_verification_collection = db["LatestVerification"]
access_logs_collection = db["AccessLogs"]

# New collection for configurable role-based permissions.
permissions_collection = db["ServicePermissions"]


def check_database_connection():
    try:
        client.admin.command("ping")
        return True
    except PyMongoError as error:
        print("MongoDB connection error:", error)
        return False


# =========================================================
# HOME API
# =========================================================

@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "Face Recognition Attendance API Running",
        "database": "MongoDB",
        "status": "Running"
    })


# =========================================================
# ATTENDANCE API
# =========================================================

@app.route("/attendance", methods=["GET"])
def get_attendance():
    try:
        records = []

        cursor = attendance_collection.find().sort("_id", -1)

        for record in cursor:
            records.append({
                "_id": str(record["_id"]),
                "identity": record.get("identity"),
                "service": record.get("service", "Library"),
                "date": record.get("date"),
                "time": record.get("time"),
                "status": record.get("status")
            })

        return jsonify(records)

    except PyMongoError as error:
        return jsonify({"error": str(error)}), 500


# =========================================================
# STUDENT ATTENDANCE API
# =========================================================

@app.route("/student_attendance/<student_name>", methods=["GET"])
def student_attendance(student_name):
    try:
        records = []

        # Attendance documents store the student's name
        # in "identity", not "name".
        attendance_cursor = attendance_collection.find(
            {"identity": student_name}
        ).sort("_id", -1)

        for record in attendance_cursor:
            records.append({
                "date": record.get("date", "--"),
                "time": record.get("time", "--"),
                "service": record.get("service", "Library"),
                "status": record.get("status", "Unknown")
            })

        return jsonify(records)

    except PyMongoError as error:
        return jsonify({"error": str(error)}), 500


# =========================================================
# LOW ATTENDANCE API
# =========================================================

@app.route("/low_attendance", methods=["GET"])
def low_attendance():
    try:
        students = []

        for student in students_collection.find():
            student_name = student.get("name")

            if not student_name:
                continue

            attendance_count = attendance_collection.count_documents(
                {"identity": student_name}
            )

            # Prototype assumption: replace with actual scheduled
            # class counts when academic attendance is implemented.
            total_classes = 10

            percentage = (attendance_count / total_classes) * 100

            if percentage < 75:
                latest_record = attendance_collection.find_one(
                    {"identity": student_name},
                    sort=[("_id", -1)]
                )

                students.append({
                    "name": student_name,
                    "percentage": round(percentage, 2),
                    "time": (
                        latest_record.get("time", "--")
                        if latest_record else "--"
                    ),
                    "subject": (
                        latest_record.get("service", "Library")
                        if latest_record else "Library"
                    ),
                    "status": "High Risk"
                })

        return jsonify(students)

    except PyMongoError as error:
        return jsonify({"error": str(error)}), 500


# =========================================================
# EXCEL EXPORT API
# =========================================================

@app.route("/export_excel", methods=["GET"])
def export_excel():
    try:
        data = []

        for record in attendance_collection.find():
            data.append({
                "Name": record.get("identity"),
                "Service": record.get("service"),
                "Date": record.get("date"),
                "Time": record.get("time"),
                "Status": record.get("status")
            })

        df = pd.DataFrame(data)
        file_name = EXPORT_DIR / "attendance.xlsx"
        df.to_excel(file_name, index=False)

        return send_file(
            file_name,
            as_attachment=True,
            download_name="attendance.xlsx"
        )

    except Exception as error:
        return jsonify({"error": str(error)}), 500


# =========================================================
# PDF EXPORT API
# =========================================================

@app.route("/export_pdf", methods=["GET"])
def export_pdf():
    try:
        pdf_file = EXPORT_DIR / "attendance.pdf"
        document = SimpleDocTemplate(str(pdf_file))

        data = [[
            "Name",
            "Service",
            "Date",
            "Time",
            "Status"
        ]]

        for record in attendance_collection.find():
            data.append([
                record.get("identity", "--"),
                record.get("service", "Library"),
                record.get("date", "--"),
                record.get("time", "--"),
                record.get("status", "--")
            ])

        table = Table(data)

        table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.lightblue),
            ("GRID", (0, 0), (-1, -1), 1, colors.black),
            ("ALIGN", (0, 0), (-1, -1), "CENTER"),
            ("PADDING", (0, 0), (-1, -1), 8)
        ]))

        document.build([table])

        return send_file(
            pdf_file,
            as_attachment=True,
            download_name="attendance.pdf"
        )

    except Exception as error:
        return jsonify({"error": str(error)}), 500


# =========================================================
# UNKNOWN FACES API
# =========================================================

@app.route("/unknown_faces", methods=["GET"])
def get_unknown_faces():
    try:
        records = []

        for record in unknown_collection.find().sort("_id", -1):
            records.append({
                "image": record.get("image"),
                "date": record.get("date"),
                "time": record.get("time")
            })

        return jsonify(records)

    except PyMongoError as error:
        return jsonify({"error": str(error)}), 500


# =========================================================
# UNKNOWN FACE IMAGE API
# =========================================================

@app.route("/unknown_image/<path:filename>", methods=["GET"])
def get_unknown_image(filename):
    try:
        return send_from_directory(
            str(UNKNOWN_FACES_DIR),
            filename
        )
    except Exception as error:
        return jsonify({"error": str(error)}), 404


# =========================================================
# REGISTER STUDENT API
# =========================================================

@app.route("/register_student", methods=["POST"])
def register_student():
    data = request.get_json(silent=True) or {}

    student_name = data.get("name")
    department = data.get("department")
    student_class = data.get("class")
    role = data.get("role", "Student")

    if not student_name or not department or not student_class:
        return jsonify({
            "message": "Name, department and class are required."
        }), 400

    student_name = student_name.strip()

    if not student_name:
        return jsonify({
            "message": "Student name cannot be empty."
        }), 400

    student_created = False

    try:
        existing_student = students_collection.find_one({
            "name": student_name
        })

        if existing_student:
            return jsonify({
                "message": "Student already exists."
            }), 409

        capture_result = subprocess.run(
            [
                sys.executable,
                str(AI_SERVICE_DIR / "capture_faces.py"),
                student_name
            ],
            cwd=str(AI_SERVICE_DIR),
            check=True
        )

        training_result = subprocess.run(
            [
                sys.executable,
                str(AI_SERVICE_DIR / "train_model.py")
            ],
            cwd=str(AI_SERVICE_DIR),
            check=True
        )

        students_collection.insert_one({
            "identity_id": f"ID_{student_name}",
            "name": student_name,
            "department": department,
            "class": student_class,
            "role": role,
            "trust_score": 100,
            "verification_status": "Verified"
        })

        student_created = True

        return jsonify({
            "message": (
                f"{student_name} registered successfully "
                "and model trained!"
            ),
            "status": "success"
        }), 201

    except subprocess.CalledProcessError as error:
        if student_created:
            students_collection.delete_one({"name": student_name})

        return jsonify({
            "message": "Face capture or model training failed.",
            "details": str(error)
        }), 500

    except Exception as error:
        if student_created:
            students_collection.delete_one({"name": student_name})

        return jsonify({
            "message": str(error)
        }), 500
    # =========================================================
# STUDENTS API
# =========================================================

@app.route("/students", methods=["GET"])
def get_students():
    try:
        students = []

        for student in students_collection.find():
            students.append({
                "identity_id": student.get("identity_id"),
                "name": student.get("name"),
                "department": student.get("department"),
                "class": student.get("class"),
                "role": student.get("role", "Student"),
                "trust_score": student.get("trust_score", 100),
                "verification_status": student.get(
                    "verification_status", "Verified"
                )
            })

        return jsonify(students)

    except PyMongoError as error:
        return jsonify({"error": str(error)}), 500


# =========================================================
# DELETE STUDENT API
# =========================================================

@app.route("/delete_student/<student_name>", methods=["DELETE"])
def delete_student(student_name):
    try:
        dataset_path = DATASET_DIR / student_name

        student = students_collection.find_one({
            "name": student_name
        })

        if not student:
            return jsonify({
                "message": "Student not found."
            }), 404

        if dataset_path.exists():
            shutil.rmtree(dataset_path)

        subprocess.run(
            [
                sys.executable,
                str(AI_SERVICE_DIR / "train_model.py")
            ],
            cwd=str(AI_SERVICE_DIR),
            check=True
        )

        students_collection.delete_one({
            "name": student_name
        })

        return jsonify({
            "message": f"{student_name} deleted successfully."
        })

    except subprocess.CalledProcessError as error:
        return jsonify({
            "message": "Model retraining failed.",
            "details": str(error)
        }), 500

    except Exception as error:
        return jsonify({"message": str(error)}), 500


# =========================================================
# FACULTY MANAGEMENT APIs
# =========================================================

@app.route("/add_faculty", methods=["POST"])
def add_faculty():
    data = request.get_json(silent=True) or {}

    name = data.get("name")
    department = data.get("department")
    subject = data.get("subject")

    if not name or not department or not subject:
        return jsonify({
            "message": "All faculty fields are required."
        }), 400

    try:
        faculty_collection.insert_one({
            "name": name,
            "department": department,
            "subject": subject
        })

        return jsonify({
            "message": "Faculty Added"
        }), 201

    except PyMongoError as error:
        return jsonify({"error": str(error)}), 500


@app.route("/faculty", methods=["GET"])
def get_faculty():
    try:
        faculty = []

        for item in faculty_collection.find():
            faculty.append({
                "name": item.get("name"),
                "department": item.get("department"),
                "subject": item.get("subject")
            })

        return jsonify(faculty)

    except PyMongoError as error:
        return jsonify({"error": str(error)}), 500


# =========================================================
# SUBJECT MANAGEMENT APIs
# =========================================================

@app.route("/add_subject", methods=["POST"])
def add_subject():
    data = request.get_json(silent=True) or {}

    subject = data.get("subject")
    department = data.get("department")
    student_class = data.get("class")

    if not subject or not department or not student_class:
        return jsonify({
            "message": "All subject fields are required."
        }), 400

    try:
        subjects_collection.insert_one({
            "subject": subject,
            "department": department,
            "class": student_class
        })

        return jsonify({
            "message": "Subject Added"
        }), 201

    except PyMongoError as error:
        return jsonify({"error": str(error)}), 500


@app.route("/subjects", methods=["GET"])
def get_subjects():
    try:
        subjects = []

        for item in subjects_collection.find():
            subjects.append({
                "subject": item.get("subject"),
                "department": item.get("department"),
                "class": item.get("class")
            })

        return jsonify(subjects)

    except PyMongoError as error:
        return jsonify({"error": str(error)}), 500


@app.route("/delete_subject/<subject_name>", methods=["DELETE"])
def delete_subject(subject_name):
    try:
        result = subjects_collection.delete_one({
            "subject": subject_name
        })

        if result.deleted_count == 0:
            return jsonify({
                "message": "Subject not found."
            }), 404

        return jsonify({
            "message": "Subject Deleted Successfully"
        })

    except PyMongoError as error:
        return jsonify({"error": str(error)}), 500


# =========================================================
# FACULTY SUBJECT ASSIGNMENT APIs
# =========================================================

@app.route("/assign_subject", methods=["POST"])
def assign_subject():
    data = request.get_json(silent=True) or {}

    faculty = data.get("faculty")
    subject = data.get("subject")

    if not faculty or not subject:
        return jsonify({
            "message": "Faculty and subject are required."
        }), 400

    try:
        assignment_collection.insert_one({
            "role": faculty,
            "service": subject,
            "permission": "Granted"
        })

        return jsonify({
            "message": "Subject Assigned Successfully"
        }), 201

    except PyMongoError as error:
        return jsonify({"error": str(error)}), 500


@app.route("/assignments", methods=["GET"])
def get_assignments():
    try:
        assignments = []

        for item in assignment_collection.find():
            assignments.append({
                "faculty": item.get("role"),
                "subject": item.get("service"),
                "permission": item.get("permission")
            })

        return jsonify(assignments)

    except PyMongoError as error:
        return jsonify({"error": str(error)}), 500


# =========================================================
# PLATFORM STATISTICS API
# =========================================================

@app.route("/platform_stats", methods=["GET"])
def platform_stats():
    try:
        verified = students_collection.count_documents({})
        access_requests = attendance_collection.count_documents({})
        unknown = unknown_collection.count_documents({})

        return jsonify({
            "verified_identities": verified,
            "access_requests": access_requests,
            "unverified_identities": unknown
        })

    except PyMongoError as error:
        return jsonify({"error": str(error)}), 500


# =========================================================
# LATEST VERIFICATION API
# =========================================================

@app.route("/latest_verification", methods=["GET"])
def latest_verification():
    try:
        verification_records = list(
            latest_verification_collection.find()
        )

        if not verification_records:
            return jsonify({})

        def verification_datetime(record):
            try:
                date_value = record.get("date", "")
                time_value = record.get("time", "00:00:00")

                return datetime.strptime(
                    f"{date_value} {time_value}",
                    "%d-%m-%Y %H:%M:%S"
                )

            except (ValueError, TypeError):
                return datetime.min

        latest_record = max(
            verification_records,
            key=verification_datetime
        )

        return jsonify({
            "identity": latest_record.get("identity"),
            "role": latest_record.get("role"),
            "service": latest_record.get("service"),
            "status": latest_record.get("status"),
            "date": latest_record.get("date"),
            "time": latest_record.get("time")
        })

    except PyMongoError as error:
        return jsonify({"error": str(error)}), 500
    # =========================================================
# SERVICE PERMISSIONS / ROLE-BASED ACCESS CONTROL APIs
# =========================================================

def normalize_permission_value(value):
    """
    Normalize role and service names for case-insensitive matching.
    Example: " Library " becomes "library".
    """
    if not isinstance(value, str):
        return ""

    return value.strip().casefold()


def serialize_permission(permission):
    """Convert a MongoDB permission document into JSON-safe data."""
    return {
        "_id": str(permission["_id"]),
        "role": permission.get("role", ""),
        "service": permission.get("service", ""),
        "allowed": permission.get("allowed", False)
    }


# ---------------------------------------------------------
# GET ALL PERMISSIONS
# ---------------------------------------------------------

@app.route("/permissions", methods=["GET"])
def get_permissions():
    try:
        permission_records = []

        cursor = permissions_collection.find().sort(
            [
                ("role_key", 1),
                ("service_key", 1)
            ]
        )

        for permission in cursor:
            permission_records.append(
                serialize_permission(permission)
            )

        return jsonify(permission_records)

    except PyMongoError as error:
        return jsonify({
            "message": "Unable to retrieve permissions.",
            "error": str(error)
        }), 500


# ---------------------------------------------------------
# CREATE A PERMISSION
# ---------------------------------------------------------

@app.route("/permissions", methods=["POST"])
def create_permission():
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "message": "A JSON request body is required."
        }), 400

    role = data.get("role")
    service = data.get("service")
    allowed = data.get("allowed")

    if not isinstance(role, str) or not role.strip():
        return jsonify({
            "message": "A valid role is required."
        }), 400

    if not isinstance(service, str) or not service.strip():
        return jsonify({
            "message": "A valid service is required."
        }), 400

    if not isinstance(allowed, bool):
        return jsonify({
            "message": "'allowed' must be true or false."
        }), 400

    role = role.strip()
    service = service.strip()

    permission_document = {
        "role": role,
        "service": service,
        "role_key": normalize_permission_value(role),
        "service_key": normalize_permission_value(service),
        "allowed": allowed
    }

    try:
        existing_permission = permissions_collection.find_one({
            "role_key": permission_document["role_key"],
            "service_key": permission_document["service_key"]
        })

        if existing_permission:
            return jsonify({
                "message": (
                    "A permission for this role and service "
                    "already exists. Update the existing record instead."
                )
            }), 409

        result = permissions_collection.insert_one(
            permission_document
        )

        created_permission = permissions_collection.find_one({
            "_id": result.inserted_id
        })

        return jsonify({
            "message": "Permission created successfully.",
            "permission": serialize_permission(created_permission)
        }), 201

    except PyMongoError as error:
        return jsonify({
            "message": "Unable to create permission.",
            "error": str(error)
        }), 500


# ---------------------------------------------------------
# UPDATE A PERMISSION
# ---------------------------------------------------------

@app.route("/permissions/<permission_id>", methods=["PUT"])
def update_permission(permission_id):
    if not ObjectId.is_valid(permission_id):
        return jsonify({
            "message": "Invalid permission ID."
        }), 400

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "message": "A JSON request body is required."
        }), 400

    permitted_fields = {"role", "service", "allowed"}
    supplied_fields = set(data.keys())

    if not supplied_fields or not supplied_fields.issubset(
        permitted_fields
    ):
        return jsonify({
            "message": (
                "Provide at least one supported field: "
                "role, service, or allowed."
            )
        }), 400

    object_id = ObjectId(permission_id)

    try:
        existing_permission = permissions_collection.find_one({
            "_id": object_id
        })

        if not existing_permission:
            return jsonify({
                "message": "Permission not found."
            }), 404

        updated_role = existing_permission.get("role", "")
        updated_service = existing_permission.get("service", "")
        updated_allowed = existing_permission.get("allowed", False)

        if "role" in data:
            role_value = data["role"]

            if (
                not isinstance(role_value, str)
                or not role_value.strip()
            ):
                return jsonify({
                    "message": "A valid role is required."
                }), 400

            updated_role = role_value.strip()

        if "service" in data:
            service_value = data["service"]

            if (
                not isinstance(service_value, str)
                or not service_value.strip()
            ):
                return jsonify({
                    "message": "A valid service is required."
                }), 400

            updated_service = service_value.strip()

        if "allowed" in data:
            if not isinstance(data["allowed"], bool):
                return jsonify({
                    "message": "'allowed' must be true or false."
                }), 400

            updated_allowed = data["allowed"]

        role_key = normalize_permission_value(updated_role)
        service_key = normalize_permission_value(updated_service)

        duplicate_permission = permissions_collection.find_one({
            "role_key": role_key,
            "service_key": service_key,
            "_id": {"$ne": object_id}
        })

        if duplicate_permission:
            return jsonify({
                "message": (
                    "Another permission already exists "
                    "for this role and service."
                )
            }), 409

        permissions_collection.update_one(
            {"_id": object_id},
            {
                "$set": {
                    "role": updated_role,
                    "service": updated_service,
                    "role_key": role_key,
                    "service_key": service_key,
                    "allowed": updated_allowed
                }
            }
        )

        updated_permission = permissions_collection.find_one({
            "_id": object_id
        })

        return jsonify({
            "message": "Permission updated successfully.",
            "permission": serialize_permission(updated_permission)
        })

    except PyMongoError as error:
        return jsonify({
            "message": "Unable to update permission.",
            "error": str(error)
        }), 500


# ---------------------------------------------------------
# DELETE A PERMISSION
# ---------------------------------------------------------

@app.route("/permissions/<permission_id>", methods=["DELETE"])
def delete_permission(permission_id):
    if not ObjectId.is_valid(permission_id):
        return jsonify({
            "message": "Invalid permission ID."
        }), 400

    try:
        result = permissions_collection.delete_one({
            "_id": ObjectId(permission_id)
        })

        if result.deleted_count == 0:
            return jsonify({
                "message": "Permission not found."
            }), 404

        return jsonify({
            "message": "Permission deleted successfully."
        })

    except PyMongoError as error:
        return jsonify({
            "message": "Unable to delete permission.",
            "error": str(error)
        }), 500


# =========================================================
# DELETE UNKNOWN FACE API
# =========================================================

@app.route("/delete_unknown/<path:filename>", methods=["DELETE"])
def delete_unknown(filename):
    try:
        print("Trying to delete:", filename)

        result = unknown_collection.delete_one({
            "image": filename
        })

        print("Deleted count:", result.deleted_count)

        if result.deleted_count == 0:
            return jsonify({
                "message": "Unknown face record not found.",
                "deleted": 0
            }), 404

        image_path = UNKNOWN_FACES_DIR / filename

        if image_path.is_file():
            image_path.unlink()

        return jsonify({
            "message": "Unknown face deleted successfully.",
            "deleted": result.deleted_count
        })

    except Exception as error:
        return jsonify({"error": str(error)}), 500

# =========================================================
# ACCESS HISTORY APIs
# =========================================================

# ---------------------------------------------------------
# GET ALL ACCESS HISTORY
# ---------------------------------------------------------

@app.route("/access_logs", methods=["GET"])
def get_access_logs():
    try:
        records = []

        cursor = access_logs_collection.find().sort(
            "_id", -1
        )

        for record in cursor:
            records.append({
                "_id": str(record["_id"]),
                "identity": record.get("identity", "Unknown"),
                "role": record.get("role"),
                "service": record.get("service", "--"),
                "status": record.get("status", "Unknown"),
                "reason": record.get("reason"),
                "date": record.get("date", "--"),
                "time": record.get("time", "--"),
                "attendance_recorded": record.get(
                    "attendance_recorded", False
                ),
                "attendance_action": record.get(
                    "attendance_action"
                )
            })

        return jsonify(records)

    except PyMongoError as error:
        print("Access history retrieval error:", error)

        return jsonify({
            "message": "Unable to retrieve access history.",
            "error": str(error)
        }), 500


# ---------------------------------------------------------
# DELETE ACCESS HISTORY RECORD
# ---------------------------------------------------------

@app.route("/delete_access_log/<record_id>", methods=["DELETE"])
def delete_access_log(record_id):
    try:
        if not ObjectId.is_valid(record_id):
            return jsonify({
                "message": "Invalid access log ID."
            }), 400

        result = access_logs_collection.delete_one({
            "_id": ObjectId(record_id)
        })

        if result.deleted_count == 0:
            return jsonify({
                "message": "Access history record not found."
            }), 404

        return jsonify({
            "message": "Access history record deleted successfully."
        })

    except PyMongoError as error:
        print("Access history deletion error:", error)

        return jsonify({
            "message": "Unable to delete access history.",
            "error": str(error)
        }), 500


# =========================================================
# DELETE ATTENDANCE API
# =========================================================

@app.route("/delete_attendance/<record_id>", methods=["DELETE"])
def delete_attendance(record_id):
    try:
        if not ObjectId.is_valid(record_id):
            return jsonify({
                "message": "Invalid attendance record ID."
            }), 400

        result = attendance_collection.delete_one({
            "_id": ObjectId(record_id)
        })

        if result.deleted_count == 0:
            return jsonify({
                "message": "Attendance record not found."
            }), 404

        return jsonify({
            "message": "Attendance deleted successfully."
        })

    except PyMongoError as error:
        return jsonify({"error": str(error)}), 500
    # =========================================================
# APPLICATION START
# =========================================================

if __name__ == "__main__":

    print("\n========================================")
    print("TRUSTID - AI DIGITAL IDENTITY PLATFORM")
    print("========================================")

    if check_database_connection():
        print("MongoDB connection successful.")
    else:
        print("WARNING: MongoDB connection failed.")

    print("Flask backend starting...")

    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True
    )