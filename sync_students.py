
from pymongo import MongoClient

# Connect to MongoDB
client = MongoClient("mongodb://localhost:27017/")

db = client["FaceRecognition"]

students_collection = db["Students"]

# Students to synchronize with the Identity Registry
students = [
    {
        "identity_id": "ID_Deepak",
        "name": "Deepak",
        "department": "AIDS",
        "class": "III AIDS A",
        "role": "Student",
        "trust_score": 100,
        "verification_status": "Verified"
    },
    {
        "identity_id": "ID_Dharunika",
        "name": "Dharunika",
        "department": "IT",
        "class": "III IT B",
        "role": "Student",
        "trust_score": 100,
        "verification_status": "Verified"
    }
]

try:

    client.admin.command("ping")

    print("MongoDB connected successfully.\n")

    for student in students:

        result = students_collection.update_one(
            {"name": student["name"]},
            {"$set": student},
            upsert=True
        )

        if result.upserted_id:
            print(student["name"], "added successfully.")

        elif result.modified_count:
            print(student["name"], "updated successfully.")

        else:
            print(student["name"], "already exists with these details.")

    print("\nStudent synchronization completed.")

except Exception as error:

    print("Error:", error)

finally:

    client.close()
