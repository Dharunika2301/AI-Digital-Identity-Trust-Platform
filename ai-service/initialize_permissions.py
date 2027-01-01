
from pymongo import MongoClient, errors

MONGO_URI = "mongodb://localhost:27017/"
DATABASE_NAME = "FaceRecognition"

client = MongoClient(
    MONGO_URI,
    serverSelectionTimeoutMS=5000
)

db = client[DATABASE_NAME]

permissions_collection = db["ServicePermissions"]

# Initial default permission rules.
default_permissions = [
    {
        "role": "Student",
        "service": "Library",
        "allowed": True
    },
    {
        "role": "Student",
        "service": "Laboratory",
        "allowed": False
    },
    {
        "role": "Faculty",
        "service": "Library",
        "allowed": True
    },
    {
        "role": "Faculty",
        "service": "Laboratory",
        "allowed": True
    },
    {
        "role": "Admin",
        "service": "Library",
        "allowed": True
    },
    {
        "role": "Admin",
        "service": "Laboratory",
        "allowed": True
    }
]

try:
    client.admin.command("ping")

    # Ensure one permission per role and service.
    permissions_collection.create_index(
        [("role_key", 1), ("service_key", 1)],
        unique=True
    )

    for permission in default_permissions:

        role_key = permission["role"].casefold()
        service_key = permission["service"].casefold()

        permissions_collection.update_one(
            {
                "role_key": role_key,
                "service_key": service_key
            },
            {
                "$set": {
                    **permission,
                    "role_key": role_key,
                    "service_key": service_key
                }
            },
            upsert=True
        )

        print(
            f"Configured: {permission['role']} -> "
            f"{permission['service']} -> "
            f"{'ALLOW' if permission['allowed'] else 'DENY'}"
        )

    print("\nPermission initialization completed.")

except errors.PyMongoError as error:
    print("MongoDB error:", error)

finally:
    client.close()
