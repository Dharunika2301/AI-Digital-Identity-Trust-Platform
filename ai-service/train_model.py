
import cv2
import os
import json
import numpy as np

from pathlib import Path

# --------------------------------------------------
# 1. DEFINE PROJECT PATHS
# --------------------------------------------------

AI_SERVICE_DIR = Path(__file__).resolve().parent

DATASET_PATH = AI_SERVICE_DIR / "dataset"

PROJECT_ROOT = AI_SERVICE_DIR.parent

MODEL_DIR = PROJECT_ROOT / "models"

MODEL_PATH = MODEL_DIR / "face_model.yml"

LABEL_MAP_PATH = MODEL_DIR / "label_map.json"

FACE_SIZE = (200, 200)


# --------------------------------------------------
# 2. INITIALIZE TRAINING DATA
# --------------------------------------------------

faces = []
labels = []

label_map = {}

current_label = 0


# --------------------------------------------------
# 3. CHECK DATASET DIRECTORY
# --------------------------------------------------

if not DATASET_PATH.exists():
    raise FileNotFoundError(
        f"Dataset directory not found: {DATASET_PATH}"
    )


# --------------------------------------------------
# 4. LOAD FACE IMAGES
# --------------------------------------------------

for person_name in sorted(os.listdir(DATASET_PATH)):

    person_folder = DATASET_PATH / person_name

    if not person_folder.is_dir():
        continue

    person_images = []

    for image_name in sorted(os.listdir(person_folder)):

        image_path = person_folder / image_name

        image = cv2.imread(
            str(image_path),
            cv2.IMREAD_GRAYSCALE
        )

        if image is None:
            print(f"Skipping invalid image: {image_path}")
            continue

        image = cv2.resize(image, FACE_SIZE)

        person_images.append(image)

    # Skip people without valid training images
    if not person_images:
        print(f"No valid images found for: {person_name}")
        continue

    # Assign a unique label
    label_map[current_label] = person_name

    for image in person_images:

        faces.append(image)

        labels.append(current_label)

    print(
        f"Loaded {len(person_images)} images for {person_name} "
        f"(Label: {current_label})"
    )

    current_label += 1


# --------------------------------------------------
# 5. VALIDATE TRAINING DATA
# --------------------------------------------------

if len(faces) == 0:

    raise ValueError(
        "No valid face images found. "
        "Please add images to the dataset directory."
    )

if not hasattr(cv2, "face"):

    raise RuntimeError(
        "OpenCV face module is unavailable. "
        "Install opencv-contrib-python."
    )


# --------------------------------------------------
# 6. CREATE LBPH RECOGNIZER
# --------------------------------------------------

recognizer = cv2.face.LBPHFaceRecognizer_create()


# --------------------------------------------------
# 7. TRAIN MODEL
# --------------------------------------------------

recognizer.train(
    faces,
    np.array(labels, dtype=np.int32)
)


# --------------------------------------------------
# 8. SAVE MODEL AND LABEL MAPPING
# --------------------------------------------------

MODEL_DIR.mkdir(
    parents=True,
    exist_ok=True
)

recognizer.save(str(MODEL_PATH))

# JSON converts integer dictionary keys to strings.
# Recognition code converts them back to integers.

with open(LABEL_MAP_PATH, "w", encoding="utf-8") as file:

    json.dump(
        label_map,
        file,
        indent=4
    )


# --------------------------------------------------
# 9. DISPLAY TRAINING RESULTS
# --------------------------------------------------

print("\n====================================")
print("MODEL TRAINED SUCCESSFULLY!")
print("====================================")

print(f"Total training images: {len(faces)}")

print(f"Total registered identities: {len(label_map)}")

print(f"Model saved at: {MODEL_PATH}")

print(f"Label mapping saved at: {LABEL_MAP_PATH}")

print("\nRegistered identities:")

for label, name in label_map.items():

    print(f"{label}: {name}")

print("\nTraining completed successfully!")
