import cv2
import os
import time

from mongodb_attendance import create_access_log
from unknown_alert import save_unknown_alert
from trust_score import update_trust_score

# Load trained model
recognizer = cv2.face.LBPHFaceRecognizer_create()
recognizer.read("../models/face_model.yml")

# IMPORTANT:
# Change this mapping to match the output of train_model.py
# Example:
# {0: 'Arun', 1: 'Dharunika', 2: 'TestStudent'}

label_map = {
    0: "Deepak",
    1: "Dharunika",
}

# Load face detector
face_cascade = cv2.CascadeClassifier(
    cv2.data.haarcascades +
    "haarcascade_frontalface_default.xml"
)

# Start webcam
camera = cv2.VideoCapture(0)

attendance_marked = False
requested_service = "Library"
last_unknown_save = 0

while True:

    success, frame = camera.read()

    if not success:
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

    for (x, y, w, h) in faces:

        face = gray[y:y+h, x:x+w]

        try:
            face = cv2.resize(
                face,
                (200, 200)
            )
        except Exception:
            continue

        label, confidence = recognizer.predict(face)

        print("Label:", label)
        print("Confidence:", confidence)

        if confidence < 130:

          display_name = label_map.get(
           label,
           "Unknown"
           )

          print(
            f"Identity Verified: {display_name}"
          )

          print(
            f"Requested Service: {requested_service}"
          )

          print(
            "Access Granted"
          )

          if not attendance_marked:
            create_access_log(
    display_name,
    requested_service
)
            attendance_marked = True

            color = (0, 255, 0)

        else:

            display_name = "Unknown"
            color = (0, 0, 255)

            if not os.path.exists("unknown_faces"):
                os.makedirs("unknown_faces")

            current_time = time.time()

            if current_time - last_unknown_save > 10:

                image_count = (
                    len(os.listdir("unknown_faces"))
                    + 1
                )

                filename = (
                    f"unknown_faces/{image_count}.jpg"
                )

                cv2.imwrite(
                    filename,
                    frame
                )

                save_unknown_alert(
                    filename
                )

                print(
    f"Unverified Identity Alert: {filename}"
)

                last_unknown_save = current_time

        cv2.rectangle(
            frame,
            (x, y),
            (x + w, y + h),
            color,
            2
        )

        cv2.putText(
            frame,
            f"{display_name} ({int(confidence)})",
            (x, y - 10),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.8,
            color,
            2
        )

    cv2.imshow(
        "AI Digital Identity Verification Center",
        frame
    )

    if cv2.waitKey(1) == 27:
        break

camera.release()
cv2.destroyAllWindows()