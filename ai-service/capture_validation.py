
import cv2
import sys
import time

from pathlib import Path

# --------------------------------------------------
# CONFIGURATION
# --------------------------------------------------

AI_SERVICE_DIR = Path(__file__).resolve().parent

VALIDATION_DIR = AI_SERVICE_DIR / "validation"

FACE_SIZE = (200, 200)

TARGET_IMAGES = 40

CAPTURE_INTERVAL = 0.35

MIN_FACE_SIZE = 100


# --------------------------------------------------
# READ COMMAND-LINE ARGUMENTS
# --------------------------------------------------

if len(sys.argv) != 3:

    print("Usage:")
    print("python capture_validation.py known Dharunika")
    print("python capture_validation.py unknown Stranger1")

    sys.exit(1)


person_type = sys.argv[1].lower()

person_name = sys.argv[2].strip()

if person_type not in ("known", "unknown"):

    print("Type must be known or unknown.")

    sys.exit(1)

if not person_name:

    print("Please provide a person name or test ID.")

    sys.exit(1)


# --------------------------------------------------
# CREATE VALIDATION DIRECTORY
# --------------------------------------------------

save_dir = VALIDATION_DIR / person_type / person_name

save_dir.mkdir(
    parents=True,
    exist_ok=True
)

count = len(list(save_dir.glob("*.jpg")))

if count >= TARGET_IMAGES:

    print(
        f"{TARGET_IMAGES} validation images already exist."
    )

    sys.exit(0)


# --------------------------------------------------
# INITIALIZE FACE DETECTOR
# --------------------------------------------------

face_cascade = cv2.CascadeClassifier(
    cv2.data.haarcascades
    + "haarcascade_frontalface_default.xml"
)

if face_cascade.empty():

    raise RuntimeError("Unable to load Haar Cascade.")


# --------------------------------------------------
# INITIALIZE CAMERA
# --------------------------------------------------

camera = cv2.VideoCapture(0)

if not camera.isOpened():

    raise RuntimeError("Unable to open webcam.")


last_capture_time = 0

print("\nValidation image capture started.")

print(f"Category: {person_type}")

print(f"Person/Test ID: {person_name}")

print(f"Images to capture: {TARGET_IMAGES - count}")

print("Move your head slightly between captures.")

print("Press ESC to stop.\n")


try:

    while count < TARGET_IMAGES:

        success, frame = camera.read()

        if not success:

            print("Unable to read camera frame.")

            break

        gray = cv2.cvtColor(
            frame,
            cv2.COLOR_BGR2GRAY
        )

        faces = face_cascade.detectMultiScale(
            gray,
            scaleFactor=1.1,
            minNeighbors=5,
            minSize=(MIN_FACE_SIZE, MIN_FACE_SIZE)
        )

        # Capture only when exactly one face is detected.
        if len(faces) == 1:

            x, y, w, h = faces[0]

            face = gray[y:y+h, x:x+w]

            face = cv2.resize(
                face,
                FACE_SIZE
            )

            current_time = time.monotonic()

            if (
                current_time - last_capture_time
                >= CAPTURE_INTERVAL
            ):

                count += 1

                image_path = (
                    save_dir / f"{count}.jpg"
                )

                saved = cv2.imwrite(
                    str(image_path),
                    face
                )

                if saved:

                    last_capture_time = current_time

                    print(
                        f"Captured {count}/{TARGET_IMAGES}"
                    )

            cv2.rectangle(
                frame,
                (x, y),
                (x+w, y+h),
                (0, 255, 0),
                2
            )

        else:

            cv2.putText(
                frame,
                "Keep exactly one face in view",
                (20, 40),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.7,
                (0, 0, 255),
                2
            )

        cv2.putText(
            frame,
            f"Captured: {count}/{TARGET_IMAGES}",
            (20, 80),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.7,
            (0, 255, 0),
            2
        )

        cv2.imshow(
            "Validation Image Capture",
            frame
        )

        if cv2.waitKey(1) & 0xFF == 27:

            print("\nCapture stopped by user.")

            break

finally:

    camera.release()

    cv2.destroyAllWindows()


print("\nValidation capture completed.")

print(f"Images captured: {count}")

print(f"Saved in: {save_dir}")
