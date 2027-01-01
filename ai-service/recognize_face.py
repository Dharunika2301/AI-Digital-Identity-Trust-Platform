import cv2
import json
import time

from pathlib import Path

from access_control import authorize_access

from mongodb_attendance import (
    create_access_log,
    record_access_denial,
    check_database_connection
)

from unknown_alert import save_unknown_alert


# ==================================================
# 1. PROJECT PATHS AND CONFIGURATION
# ==================================================

AI_SERVICE_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = AI_SERVICE_DIR.parent

MODEL_PATH = PROJECT_ROOT / "models" / "face_model.yml"
LABEL_MAP_PATH = PROJECT_ROOT / "models" / "label_map.json"
UNKNOWN_DIR = AI_SERVICE_DIR / "unknown_faces"

FACE_SIZE = (200, 200)

CONFIDENCE_THRESHOLD = 80

REQUESTED_SERVICE = "Library"

UNKNOWN_SAVE_INTERVAL = 10
DATABASE_RETRY_INTERVAL = 5
ACCESS_EVENT_COOLDOWN = 30

IDENTITY_CONFIRMATION_FRAMES = 3


# ==================================================
# 2. LOAD TRAINED MODEL
# ==================================================

if not MODEL_PATH.exists():
    raise FileNotFoundError(
        f"Trained model not found: {MODEL_PATH}\n"
        "Run train_model.py first."
    )

if not LABEL_MAP_PATH.exists():
    raise FileNotFoundError(
        f"Label mapping not found: {LABEL_MAP_PATH}\n"
        "Run train_model.py first."
    )

if not hasattr(cv2, "face"):
    raise RuntimeError(
        "OpenCV face module is unavailable. "
        "Install opencv-contrib-python."
    )

recognizer = cv2.face.LBPHFaceRecognizer_create()
recognizer.read(str(MODEL_PATH))


# ==================================================
# 3. LOAD REGISTERED IDENTITIES
# ==================================================

with open(
    LABEL_MAP_PATH,
    "r",
    encoding="utf-8"
) as file:

    saved_label_map = json.load(file)


label_map = {
    int(label): name
    for label, name in saved_label_map.items()
}

if not label_map:
    raise ValueError(
        "No registered identities found in label_map.json"
    )

print("\nRegistered identities:")

for label, name in label_map.items():
    print(f"{label}: {name}")


# ==================================================
# 4. LOAD FACE DETECTOR
# ==================================================

face_cascade = cv2.CascadeClassifier(
    cv2.data.haarcascades
    + "haarcascade_frontalface_default.xml"
)

if face_cascade.empty():
    raise RuntimeError(
        "Unable to load Haar Cascade face detector."
    )


# ==================================================
# 5. CHECK DATABASE CONNECTION
# ==================================================

database_available = check_database_connection()

if not database_available:
    print("\nWARNING: MongoDB is unavailable.")
    print(
        "Access cannot be granted without a successful "
        "identity and permission check."
    )


# ==================================================
# 6. INITIALIZE CAMERA
# ==================================================

camera = cv2.VideoCapture(0)

if not camera.isOpened():
    camera.release()

    raise RuntimeError(
        "Unable to open webcam. "
        "Check camera connection and permissions."
    )


# ==================================================
# 7. INITIALIZE TRACKING VARIABLES
# ==================================================

last_database_attempt = {}

authorization_results = {}

last_displayed_status = {}

last_access_event = {}

last_unknown_save = 0

# Temporal face-recognition stabilization state.
candidate_label = None
candidate_count = 0
unknown_frame_count = 0

UNKNOWN_DIR.mkdir(
    parents=True,
    exist_ok=True
)


# ==================================================
# 8. ACCESS EVENT COOLDOWN FUNCTIONS
# ==================================================

def should_record_access_event(
    identity,
    service,
    status,
    current_time,
    role=None,
    reason=None
):
    """
    Return True when this is a new event, a changed result,
    or the previous identical event has passed its cooldown.
    """

    key = (
        str(identity).strip().casefold(),
        str(service).strip().casefold()
    )

    previous = last_access_event.get(key)

    if previous is None:
        return True

    if (
        previous["status"] != status
        or previous.get("role") != role
        or previous.get("reason") != reason
    ):
        return True

    return (
        current_time - previous["time"]
        >= ACCESS_EVENT_COOLDOWN
    )


def mark_access_event(
    identity,
    service,
    status,
    current_time,
    role=None,
    reason=None
):
    """
    Remember an access event only after its database
    operation has succeeded.
    """

    key = (
        str(identity).strip().casefold(),
        str(service).strip().casefold()
    )

    last_access_event[key] = {
        "status": status,
        "time": current_time,
        "role": role,
        "reason": reason
    }


# ==================================================
# 9. APPLICATION INFORMATION
# ==================================================

print("\n==========================================")
print("TRUSTID - AI DIGITAL IDENTITY VERIFICATION")
print("==========================================")

print("Camera started successfully.")
print("Requested service:", REQUESTED_SERVICE)
print("Confidence threshold:", CONFIDENCE_THRESHOLD)
print("Access authorization is enabled.")
print("Access event cooldown:", ACCESS_EVENT_COOLDOWN, "seconds")
print("Identity confirmation frames:", IDENTITY_CONFIRMATION_FRAMES)
print("Press ESC to exit.\n")


# ==================================================
# 10. FACE RECOGNITION LOOP
# ==================================================

try:

    while True:

        success, frame = camera.read()

        if not success:
            print("Unable to read frame from camera.")
            break

        gray = cv2.cvtColor(
            frame,
            cv2.COLOR_BGR2GRAY
        )

        faces = face_cascade.detectMultiScale(
            gray,
            scaleFactor=1.1,
            minNeighbors=5
        )

        # ==================================================
        # 11. PROCESS DETECTED FACES
        # ==================================================

        if len(faces) == 0:
            candidate_label = None
            candidate_count = 0
            unknown_frame_count = 0

        for (x, y, w, h) in faces:

            face = gray[y:y + h, x:x + w]

            if face.size == 0:
                continue

            face = cv2.resize(
                face,
                FACE_SIZE
            )

            try:

                label, confidence = recognizer.predict(face)

            except cv2.error as error:

                print(f"Recognition error: {error}")
                continue

            print(
                f"Predicted Label: {label} | "
                f"Distance: {confidence:.2f}"
            )

            # ==================================================
            # 12. CONFIRM IDENTITY ACROSS MULTIPLE FRAMES
            # ==================================================

            is_registered_prediction = label in label_map

            is_good_match = (
                is_registered_prediction
                and confidence < CONFIDENCE_THRESHOLD
            )

            if is_good_match:

                if candidate_label == label:
                    candidate_count += 1

                else:
                    candidate_label = label
                    candidate_count = 1

                unknown_frame_count = 0

                if candidate_count < IDENTITY_CONFIRMATION_FRAMES:

                    progress = (
                        f"Confirming identity "
                        f"{candidate_count}/{IDENTITY_CONFIRMATION_FRAMES}"
                    )

                    color = (0, 165, 255)

                    cv2.rectangle(
                        frame,
                        (x, y),
                        (x + w, y + h),
                        color,
                        2
                    )

                    cv2.putText(
                        frame,
                        progress,
                        (x, max(y - 10, 20)),
                        cv2.FONT_HERSHEY_SIMPLEX,
                        0.65,
                        color,
                        2
                    )

                    continue

                is_registered = True

            else:

                candidate_label = None
                candidate_count = 0
                unknown_frame_count += 1

                if unknown_frame_count < IDENTITY_CONFIRMATION_FRAMES:

                    progress = (
                        f"Verifying face "
                        f"{unknown_frame_count}/{IDENTITY_CONFIRMATION_FRAMES}"
                    )

                    color = (0, 165, 255)

                    cv2.rectangle(
                        frame,
                        (x, y),
                        (x + w, y + h),
                        color,
                        2
                    )

                    cv2.putText(
                        frame,
                        progress,
                        (x, max(y - 10, 20)),
                        cv2.FONT_HERSHEY_SIMPLEX,
                        0.65,
                        color,
                        2
                    )

                    continue

                is_registered = False

            # ==================================================
            # 13. PROCESS CONFIRMED IDENTITY
            # ==================================================

            if is_registered:

                display_name = label_map[label]

                current_time = time.monotonic()

                previous_attempt = last_database_attempt.get(label)

                should_check_authorization = (
                    previous_attempt is None
                    or current_time - previous_attempt
                    >= DATABASE_RETRY_INTERVAL
                )

                if should_check_authorization:

                    last_database_attempt[label] = current_time

                    print(
                        f"\nIdentity Recognized: {display_name}"
                    )

                    print(
                        f"Requested Service: {REQUESTED_SERVICE}"
                    )

                    print("\nChecking role and service permission...")

                    try:

                        # --------------------------------------
                        # STEP 1: CHECK ROLE-BASED AUTHORIZATION
                        # --------------------------------------

                        authorization = authorize_access(
                            display_name,
                            REQUESTED_SERVICE
                        )

                        if not isinstance(authorization, dict):
                            raise ValueError(
                                "Invalid authorization response."
                            )

                        role = authorization.get("role")

                        authorized = (
                            authorization.get("authorized") is True
                        )

                        reason = authorization.get(
                            "reason",
                            "No authorization reason provided."
                        )

                        print("Identity:", display_name)
                        print("Role:", role)
                        print("Service:", REQUESTED_SERVICE)

                        # --------------------------------------
                        # STEP 2: HANDLE AUTHORIZATION DENIAL
                        # --------------------------------------

                        if not authorized:

                            access_status = "Access Denied"
                            color = (0, 0, 255)

                            if should_record_access_event(
                                display_name,
                                REQUESTED_SERVICE,
                                access_status,
                                current_time,
                                role,
                                reason
                            ):

                                denial_result = record_access_denial(
                                    display_name,
                                    role,
                                    REQUESTED_SERVICE,
                                    reason
                                )

                                if denial_result != "error":

                                    mark_access_event(
                                        display_name,
                                        REQUESTED_SERVICE,
                                        access_status,
                                        current_time,
                                        role,
                                        reason
                                    )

                                    print(
                                        "Access denial recorded in history."
                                    )

                                else:

                                    print(
                                        "Warning: Denial could not be "
                                        "saved to Access History."
                                    )

                            else:

                                print(
                                    "Repeated denial suppressed by "
                                    f"{ACCESS_EVENT_COOLDOWN}-second cooldown."
                                )

                            authorization_results[label] = {
                                "status": access_status,
                                "color": color,
                                "role": role
                            }

                            last_displayed_status[label] = "denied"

                            print("\nACCESS DENIED")
                            print("Reason:", reason)

                        # --------------------------------------
                        # STEP 3: HANDLE AUTHORIZATION APPROVAL
                        # --------------------------------------

                        else:

                            print(
                                "Permission verified successfully."
                            )

                            access_status = "Access Granted"
                            color = (0, 255, 0)

                            if should_record_access_event(
                                display_name,
                                REQUESTED_SERVICE,
                                access_status,
                                current_time,
                                role,
                                None
                            ):

                                attendance_result = create_access_log(
                                    display_name,
                                    REQUESTED_SERVICE,
                                    role
                                )

                                if attendance_result in (
                                    "created",
                                    "duplicate"
                                ):

                                    mark_access_event(
                                        display_name,
                                        REQUESTED_SERVICE,
                                        access_status,
                                        current_time,
                                        role,
                                        None
                                    )

                                    if attendance_result == "created":

                                        print("\nACCESS GRANTED")
                                        print(
                                            "Attendance successfully recorded."
                                        )

                                    else:

                                        print("\nACCESS GRANTED")
                                        print(
                                            "Attendance already exists for today."
                                        )

                                else:

                                    access_status = "Database Error"
                                    color = (0, 165, 255)

                                    print(
                                        "\nDatabase error: attendance "
                                        "could not be confirmed."
                                    )

                            else:

                                print(
                                    "Repeated successful event suppressed "
                                    f"by {ACCESS_EVENT_COOLDOWN}-second cooldown."
                                )

                            authorization_results[label] = {
                                "status": access_status,
                                "color": color,
                                "role": role
                            }

                            last_displayed_status[label] = (
                                "granted"
                                if access_status == "Access Granted"
                                else "error"
                            )

                    except Exception as error:

                        print(
                            f"Authorization integration error: {error}"
                        )

                        access_status = "Verification Error"
                        color = (0, 165, 255)

                        authorization_results[label] = {
                            "status": access_status,
                            "color": color,
                            "role": None
                        }

                        last_displayed_status[label] = "error"

                # ----------------------------------------------
                # DISPLAY CACHED RESULT BETWEEN DATABASE CHECKS
                # ----------------------------------------------

                cached_result = authorization_results.get(label)

                if cached_result:

                    access_status = cached_result["status"]
                    color = cached_result["color"]

                else:

                    access_status = "Checking Permission"
                    color = (0, 165, 255)

                print(
                    f"Identity: {display_name} | "
                    f"Status: {access_status}"
                )

            else:

                # ==================================================
                # 14. UNKNOWN FACE HANDLING
                # ==================================================

                display_name = "Unknown"

                access_status = "Access Denied"

                color = (0, 0, 255)

                current_time = time.monotonic()

                # ----------------------------------------------
                # SAVE UNKNOWN-FACE IMAGES INDEPENDENTLY
                # ----------------------------------------------

                if (
                    current_time - last_unknown_save
                    >= UNKNOWN_SAVE_INTERVAL
                ):

                    timestamp = time.strftime(
                        "%Y%m%d_%H%M%S"
                    )

                    filename = (
                        UNKNOWN_DIR
                        / f"unknown_{timestamp}_{time.time_ns()}.jpg"
                    )

                    try:

                        saved = cv2.imwrite(
                            str(filename),
                            frame
                        )

                        if saved:

                            try:

                                save_unknown_alert(str(filename))

                                print(
                                    f"Unknown face alert saved: {filename}"
                                )

                            except Exception as error:

                                print(
                                    f"Unknown alert logging failed: {error}"
                                )

                            last_unknown_save = current_time

                        else:

                            print(
                                "Unable to save unknown face image."
                            )

                    except Exception as error:

                        print(
                            f"Unknown image saving failed: {error}"
                        )

                # ----------------------------------------------
                # LOG UNKNOWN ACCESS DENIAL WITH COOLDOWN
                # ----------------------------------------------

                unknown_reason = "Identity not recognized."

                if should_record_access_event(
                    "Unknown",
                    REQUESTED_SERVICE,
                    access_status,
                    current_time,
                    None,
                    unknown_reason
                ):

                    try:

                        unknown_result = record_access_denial(
                            name="Unknown",
                            role=None,
                            service=REQUESTED_SERVICE,
                            reason=unknown_reason
                        )

                        if unknown_result != "error":

                            mark_access_event(
                                "Unknown",
                                REQUESTED_SERVICE,
                                access_status,
                                current_time,
                                None,
                                unknown_reason
                            )

                            print(
                                "Unknown access denial recorded in history."
                            )

                        else:

                            print(
                                "Unknown access denial could not be saved."
                            )

                    except Exception as error:

                        print(
                            f"Unknown denial logging failed: {error}"
                        )

                else:

                    print(
                        "Repeated unknown denial suppressed by "
                        f"{ACCESS_EVENT_COOLDOWN}-second cooldown."
                    )

                print("Unverified Identity Alert!")
                print("Access Denied.")

            # ==================================================
            # 15. DISPLAY RECOGNITION RESULT
            # ==================================================

            cv2.rectangle(
                frame,
                (x, y),
                (x + w, y + h),
                color,
                2
            )

            cv2.putText(
                frame,
                f"{display_name} ({confidence:.1f})",
                (x, max(y - 10, 20)),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.8,
                color,
                2
            )

            cv2.putText(
                frame,
                access_status,
                (x, y + h + 25),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.6,
                color,
                2
            )

        # ==================================================
        # 16. DISPLAY CAMERA WINDOW
        # ==================================================

        cv2.imshow(
            "TrustID - Access Verification Center",
            frame
        )

        if cv2.waitKey(1) & 0xFF == 27:

            print("\nCamera stopped by user.")
            break


# ==================================================
# 17. ERROR HANDLING
# ==================================================

except KeyboardInterrupt:

    print("\nRecognition interrupted by user.")

except Exception as error:

    print(
        f"\nUnexpected recognition error: {error}"
    )


# ==================================================
# 18. RELEASE CAMERA
# ==================================================

finally:

    camera.release()

    cv2.destroyAllWindows()

    print("\nCamera resources released.")
    print("Recognition system stopped.")