
import cv2
import sys
from pathlib import Path

AI_DIR = Path(__file__).resolve().parent
DATASET_DIR = AI_DIR / "dataset"

PERSON_NAME = sys.argv[1] if len(sys.argv) > 1 else "Deepak"
SAVE_DIR = DATASET_DIR / PERSON_NAME

SAVE_DIR.mkdir(parents=True, exist_ok=True)

FACE_SIZE = (200, 200)
TARGET_IMAGES = 100

face_cascade = cv2.CascadeClassifier(
    cv2.data.haarcascades +
    "haarcascade_frontalface_default.xml"
)

camera = cv2.VideoCapture(0)

if not camera.isOpened():
    raise RuntimeError("Cannot open webcam.")

count = len(list(SAVE_DIR.glob("*.jpg")))

print(f"Collecting images for: {PERSON_NAME}")
print(f"Existing images: {count}")
print("Position your face in front of the camera.")
print("Press SPACE to capture an image.")
print("Press Q to quit.")

try:
    while count < TARGET_IMAGES:
        success, frame = camera.read()

        if not success:
            print("Unable to read camera frame.")
            break

        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)

        faces = face_cascade.detectMultiScale(
            gray,
            scaleFactor=1.1,
            minNeighbors=5,
            minSize=(80, 80)
        )

        for (x, y, w, h) in faces:
            cv2.rectangle(
                frame, (x, y), (x+w, y+h),
                (0, 255, 0), 2
            )

        cv2.putText(
            frame,
            f"{PERSON_NAME}: {count}/{TARGET_IMAGES}",
            (20, 35),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.8,
            (0, 255, 0),
            2
        )

        cv2.imshow("TrustID - Face Collection", frame)

        key = cv2.waitKey(1) & 0xFF

        if key == ord('q'):
            break

        if key == 32:
            if len(faces) != 1:
                print("Please ensure exactly one face is visible.")
                continue

            x, y, w, h = faces[0]
            face = gray[y:y+h, x:x+w]
            face = cv2.resize(face, FACE_SIZE)

            count += 1

            image_path = SAVE_DIR / f"{PERSON_NAME}_{count:03d}.jpg"

            cv2.imwrite(str(image_path), face)

            print(f"Saved image {count}: {image_path.name}")

    if count >= TARGET_IMAGES:
        print(f"\nSuccessfully collected {count} images.")

finally:
    camera.release()
    cv2.destroyAllWindows()
    print("Camera released.")
