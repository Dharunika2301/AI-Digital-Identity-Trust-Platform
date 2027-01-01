
import cv2
import json
import statistics
from pathlib import Path
from collections import Counter

# Paths
AI_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = AI_DIR.parent

MODEL_PATH = PROJECT_ROOT / "models" / "face_model.yml"
LABEL_MAP_PATH = PROJECT_ROOT / "models" / "label_map.json"
VALIDATION_DIR = AI_DIR / "validation"

CONFIDENCE_THRESHOLD = 130

# Load model
recognizer = cv2.face.LBPHFaceRecognizer_create()
recognizer.read(str(MODEL_PATH))

with open(LABEL_MAP_PATH, "r") as file:
    label_map = {
        int(key): value
        for key, value in json.load(file).items()
    }

print("\nModel loaded successfully.")
print("Label mapping:", label_map)
print("Threshold:", CONFIDENCE_THRESHOLD)

# Load face detector
cascade = cv2.CascadeClassifier(
    cv2.data.haarcascades +
    "haarcascade_frontalface_default.xml"
)

datasets = {
    "Deepak": VALIDATION_DIR / "known" / "Deepak",
    "Dharunika": VALIDATION_DIR / "known" / "Dharunika",
    "UnknownPerson": VALIDATION_DIR / "unknown" / "UnknownPerson"
}

# Evaluate each dataset
for actual_name, folder in datasets.items():

    print("\n" + "=" * 60)
    print("ACTUAL IDENTITY:", actual_name)
    print("=" * 60)

    predictions = []
    distances = []
    no_face = 0
    rejected = 0

    for image_path in sorted(folder.glob("*")):

        if image_path.suffix.lower() not in (
            ".jpg", ".jpeg", ".png"
        ):
            continue

        image = cv2.imread(
            str(image_path),
            cv2.IMREAD_GRAYSCALE
        )

        if image is None:
            continue

        faces = cascade.detectMultiScale(
            image,
            scaleFactor=1.1,
            minNeighbors=5
        )

        if len(faces) == 0:
            no_face += 1
            continue

        x, y, w, h = max(
            faces,
            key=lambda f: f[2] * f[3]
        )

        face = image[y:y+h, x:x+w]
        face = cv2.resize(face, (200, 200))

        label, distance = recognizer.predict(face)

        predicted_name = label_map.get(
            label, "InvalidLabel"
        )

        accepted = distance < CONFIDENCE_THRESHOLD

        if not accepted:
            rejected += 1

        predictions.append(predicted_name)
        distances.append(float(distance))

        print(
            f"{image_path.name:8} | "
            f"Predicted: {predicted_name:12} | "
            f"Distance: {distance:.2f} | "
            f"{'ACCEPTED' if accepted else 'REJECTED'}"
        )

    print("\nPREDICTION SUMMARY")

    for name, count in Counter(predictions).items():
        print(f"{name}: {count}")

    print("Rejected:", rejected)
    print("No face detected:", no_face)

    if distances:
        print(f"Minimum distance: {min(distances):.2f}")
        print(f"Maximum distance: {max(distances):.2f}")
        print(
            f"Average distance: "
            f"{statistics.mean(distances):.2f}"
        )
        print(
            f"Median distance: "
            f"{statistics.median(distances):.2f}"
        )

print("\nDetailed evaluation completed.")
