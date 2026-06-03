import subprocess
import os
import shutil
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
from bson.objectid import ObjectId

from reportlab.platypus import (
    SimpleDocTemplate,
    Table,
    TableStyle
)

from reportlab.lib import colors


app = Flask(__name__)
CORS(app)

# MongoDB Connection
client = MongoClient(
    "mongodb://localhost:27017/"
)

db = client["FaceRecognition"]

attendance_collection = db["Attendance"]
unknown_collection = db["UnknownFaces"]
faculty_collection = db["Faculty"]
subjects_collection = db["Subjects"]
students_collection = db["Students"]
assignment_collection = db["Assignments"]
@app.route("/")
def home():

    return jsonify({
        "message":
        "Face Recognition Attendance API Running"
    })


# -------------------------
# Attendance API
# -------------------------

@app.route("/low_attendance")
def low_attendance():

    students = []

    for student in students_collection.find():

        student_name = student.get("name")

        attendance_count = attendance_collection.count_documents(
            {"identity": student_name}
        )

        total_classes = 10

        percentage = (
            attendance_count / total_classes
        ) * 100

        if percentage < 75:

            latest_record = attendance_collection.find_one(
                {"identity": student_name},
                sort=[("_id", -1)]
            )

            students.append({
                "name": student_name,
                "percentage": round(
                    percentage,
                    2
                ),
                "time": latest_record.get(
                    "time",
                    "--"
                ) if latest_record else "--",

                "subject": latest_record.get(
                    "service",
                    "Library"
                ) if latest_record else "Library",

                "status": "High Risk"
            })

    return jsonify(students)


# -------------------------
# Export Excel
# -------------------------

@app.route("/export_excel")
def export_excel():

    data = []

    for record in attendance_collection.find():

        data.append({
            "Name": record.get("identity"),
            "Date": record.get("date"),
            "Time": record.get("time"),
            "Status": record.get("status")
        })

    df = pd.DataFrame(data)

    file_name = "attendance.xlsx"

    df.to_excel(
        file_name,
        index=False
    )

    return send_file(
        file_name,
        as_attachment=True
    )


# -------------------------
# Export PDF
# -------------------------

@app.route("/export_pdf")
def export_pdf():

    pdf_file = "attendance.pdf"

    document = SimpleDocTemplate(
        pdf_file
    )

    data = [
        ["Name", "Date", "Time", "Status"]
    ]

    for record in attendance_collection.find():

        data.append([
            record.get("identity"),
            record.get("date"),
            record.get("time"),
            record.get("status")
        ])

    table = Table(data)

    table.setStyle(
        TableStyle([
            (
                "BACKGROUND",
                (0, 0),
                (-1, 0),
                colors.lightblue
            ),
            (
                "GRID",
                (0, 0),
                (-1, -1),
                1,
                colors.black
            )
        ])
    )

    document.build([table])

    return send_file(
        pdf_file,
        as_attachment=True
    )


# -------------------------
# Unknown Faces API
# -------------------------

@app.route("/unknown_faces")
def get_unknown_faces():

    records = []

    for record in unknown_collection.find():

        records.append({
            "image": record.get("image"),
            "date": record.get("date"),
            "time": record.get("time")
        })

    return jsonify(records)


@app.route("/unknown_image/<filename>")
def get_unknown_image(filename):

    return send_from_directory(
        "../ai-service/unknown_faces",
        filename
    )


# -------------------------
# Register Student
# -------------------------
@app.route(
    "/register_student",
    methods=["POST"]
)
def register_student():

    data = request.json

    student_name = data.get("name")
    department = data.get("department")
    student_class = data.get("class")

    try:

        # Save student details to MongoDB
        students_collection.insert_one({
    "identity_id": f"ID_{student_name}",
    "name": student_name,
    "department": department,
    "class": student_class,
    "role": data.get("role", "Student"),
    "trust_score": 100,
    "verification_status": "Verified"
})

        # Capture face images
        subprocess.run(
            [
                "python",
                "../ai-service/capture_faces.py",
                student_name
            ],
            check=True
        )

        # Retrain model
        subprocess.run(
            [
                "python",
                "../ai-service/train_model.py"
            ],
            check=True
        )

        return jsonify({
            "message":
            f"{student_name} registered successfully and model trained!"
        })

    except Exception as e:

        return jsonify({
            "message": str(e)
        }), 500
@app.route("/attendance")
def get_attendance():

    records = []

    for record in attendance_collection.find():

        records.append({
            "_id": str(record["_id"]),
            "identity": record.get("identity"),
            "service": record.get("service"),
            "date": record.get("date"),
            "time": record.get("time"),
            "status": record.get("status")
        })

    return jsonify(records)
# -------------------------
# Students API
# -------------------------

@app.route("/students")
def get_students():

    students = []

    for student in students_collection.find():

        students.append({
    "identity_id":
        student.get("identity_id"),

    "name":
        student.get("name"),

    "department":
        student.get("department"),

    "class":
        student.get("class"),

    "role":
        student.get(
            "role",
            "Student"
        ),

    "trust_score":
        student.get(
            "trust_score",
            100
        ),

    "verification_status":
        student.get(
            "verification_status",
            "Verified"
        )
})

    return jsonify(students)

# -------------------------
# Delete Student
# -------------------------

@app.route(
    "/delete_student/<student_name>",
    methods=["DELETE"]
)
def delete_student(student_name):

    dataset_path = os.path.join(
        "../ai-service/dataset",
        student_name
    )

    if os.path.exists(dataset_path):

        shutil.rmtree(dataset_path)

        subprocess.run(
            [
                "python",
                "../ai-service/train_model.py"
            ]
        )

        students_collection.delete_one({
            "name": student_name
        })

        return jsonify({
            "message":
            f"{student_name} deleted successfully"
        })

    return jsonify({
        "message":
        "Student not found"
    })


# -------------------------
# Student Attendance
# -------------------------

@app.route("/student_attendance/<student_name>")
def student_attendance(student_name):

    records = []

    for record in attendance_collection.find(
        {"name": student_name}
    ):

        records.append({
            "date": record.get("date"),
            "time": record.get("time"),
            "status": record.get("status")
        })

    return jsonify(records)


# -------------------------
# Low Attendance
# ------------------------

# -------------------------
# Faculty Management
# -------------------------

@app.route(
    "/add_faculty",
    methods=["POST"]
)
def add_faculty():

    data = request.json

    faculty_collection.insert_one({
        "name": data.get("name"),
        "department": data.get("department"),
        "subject": data.get("subject")
    })

    return jsonify({
        "message": "Faculty Added"
    })


@app.route("/faculty")
def get_faculty():

    faculty = []

    for item in faculty_collection.find():

        faculty.append({
            "name": item.get("name"),
            "department": item.get("department"),
            "subject": item.get("subject")
        })

    return jsonify(faculty)


# -------------------------
# Subject Management
# -------------------------

# -------------------------
# Subject Management
# -------------------------

@app.route(
    "/add_subject",
    methods=["POST"]
)
def add_subject():

    data = request.json

    subjects_collection.insert_one({
        "subject": data.get("subject"),
        "department": data.get("department"),
        "class": data.get("class")
    })

    return jsonify({
        "message": "Subject Added"
    })


@app.route("/subjects")
def get_subjects():

    subjects = []

    for item in subjects_collection.find():

        subjects.append({
            "subject": item.get("subject"),
            "department": item.get("department"),
            "class": item.get("class")
        })

    return jsonify(subjects)


@app.route(
    "/delete_subject/<subject_name>",
    methods=["DELETE"]
)
def delete_subject(subject_name):

    subjects_collection.delete_one({
        "subject": subject_name
    })

    return jsonify({
        "message":
        "Subject Deleted Successfully"
    })
# -------------------------
# Faculty Subject Assignment
# -------------------------

@app.route(
    "/assign_subject",
    methods=["POST"]
)
def assign_subject():

    data = request.json

    assignment_collection.insert_one({

    "role":
        data.get("faculty"),

    "service":
        data.get("subject"),

    "permission":
        "Granted"

})

    return jsonify({
        "message":
        "Subject Assigned Successfully"
    })
@app.route("/assignments")
def get_assignments():

    assignments = []

    for item in assignment_collection.find():

        assignments.append({

    "faculty":
        item.get("role"),

    "subject":
        item.get("service"),

    "permission":
        item.get(
            "permission"
        )

})

    return jsonify(assignments)
@app.route("/platform_stats")
def platform_stats():

    verified = students_collection.count_documents(
            {}
        )

    access_requests = attendance_collection.count_documents(
            {}
        )

    unknown = unknown_collection.count_documents(
            {}
        )

    return jsonify({

        "verified_identities":
            verified,

        "access_requests":
            access_requests,

        "unverified_identities":
            unknown

    })
@app.route(
    "/latest_verification"
)
def latest_verification():

    data = db[
        "LatestVerification"
    ].find_one()

    if not data:

        return jsonify({})

    return jsonify({

        "identity":
            data.get(
                "identity"
            ),

        "role":
            data.get(
                "role"
            ),

        "service":
            data.get(
                "service"
            ),

        "status":
            data.get(
                "status"
            )

    })
@app.route(
    "/delete_unknown/<path:filename>",
    methods=["DELETE"]
)
def delete_unknown(filename):

    print(
        "Trying to delete:",
        filename
    )

    result = unknown_collection.delete_one({
        "image": filename
    })

    print(
        "Deleted count:",
        result.deleted_count
    )

    return jsonify({
        "deleted":
        result.deleted_count
    })
@app.route(
    "/delete_attendance/<id>",
    methods=["DELETE"]
)
def delete_attendance(id):

    attendance_collection.delete_one(
        {"_id": ObjectId(id)}
    )

    return jsonify(
        {"message": "Deleted"}
    )


if __name__ == "__main__":
    app.run(debug=True)