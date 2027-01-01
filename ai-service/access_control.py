
from pymongo import MongoClient, errors

# ==========================================
# MONGODB CONFIGURATION
# ==========================================

MONGO_URI = "mongodb://localhost:27017/"
DATABASE_NAME = "FaceRecognition"

client = MongoClient(
    MONGO_URI,
    serverSelectionTimeoutMS=5000
)

db = client[DATABASE_NAME]

students_collection = db["Students"]
permissions_collection = db["ServicePermissions"]


# ==========================================
# NORMALIZE INPUT
# ==========================================

def normalize(value):
    if not isinstance(value, str):
        return ""

    return value.strip().casefold()


# ==========================================
# GET REGISTERED IDENTITY AND ROLE
# ==========================================

def get_identity_role(identity_name):
    """
    Find a registered identity and retrieve its role.

    Returns:
        role string if found
        None if identity is not registered
    """

    name = normalize(identity_name)

    if not name:
        return None

    try:
        student = students_collection.find_one({
            "name": {
                "$regex": f"^{name}$",
                "$options": "i"
            }
        })

        if not student:
            return None

        role = student.get("role")

        if not isinstance(role, str) or not role.strip():
            return None

        return role.strip()

    except errors.PyMongoError as error:
        print("Identity lookup failed:", error)
        return None


# ==========================================
# CHECK SERVICE PERMISSION
# ==========================================

def check_service_permission(role, service):
    """
    Check whether a role is allowed to access
    a requested service.

    Missing permission records are DENIED.

    Returns:
        (True, message)  if allowed
        (False, message) if denied
    """

    role_key = normalize(role)
    service_key = normalize(service)

    if not role_key or not service_key:
        return False, "Invalid role or service."

    try:
        permission = permissions_collection.find_one({
            "role_key": role_key,
            "service_key": service_key
        })

        if not permission:
            return False, (
                f"No permission configured for "
                f"{role} to access {service}."
            )

        if permission.get("allowed") is True:
            return True, "Permission granted."

        return False, "Permission denied."

    except errors.PyMongoError as error:
        print("Permission lookup failed:", error)

        return False, "Permission service unavailable."


# ==========================================
# COMPLETE ACCESS AUTHORIZATION
# ==========================================

def authorize_access(identity_name, requested_service):
    """
    Verify identity, retrieve role, and check
    the requested service permission.

    Returns a structured decision.
    """

    role = get_identity_role(identity_name)

    if role is None:
        return {
            "authorized": False,
            "identity": identity_name,
            "role": None,
            "service": requested_service,
            "status": "Access Denied",
            "reason": "Identity is not registered."
        }

    allowed, message = check_service_permission(
        role,
        requested_service
    )

    return {
        "authorized": allowed,
        "identity": identity_name,
        "role": role,
        "service": requested_service,
        "status": (
            "Access Granted"
            if allowed
            else "Access Denied"
        ),
        "reason": message
    }
