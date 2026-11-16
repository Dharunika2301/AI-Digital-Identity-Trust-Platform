import cv2
import os
import sys

student_name = sys.argv[1]

dataset_path = f"dataset/{student_name}"

if not os.path.exists(dataset_path):
    os.makedirs(dataset_path)

camera = cv2.VideoCapture(0)

face_cascade = cv2.CascadeClassifier(
    cv2.data.haarcascades +
    "haarcascade_frontalface_default.xml"
)

count = 0

while count < 100:

    success, frame = camera.read()

    if not success:
        break

    gray = cv2.cvtColor(
        frame,
        cv2.COLOR_BGR2GRAY
    )

    faces = face_cascade.detectMultiScale(
        gray,
        1.1,
        5
    )

    for (x, y, w, h) in faces:

        face = gray[y:y+h, x:x+w]

        count += 1

        cv2.imwrite(
            f"{dataset_path}/{count}.jpg",
            face
        )

        cv2.rectangle(
            frame,
            (x, y),
            (x+w, y+h),
            (0, 255, 0),
            2
        )

    cv2.imshow(
        "Capturing Faces",
        frame
    )

    if cv2.waitKey(1) == 27:
        break

camera.release()
cv2.destroyAllWindows()

print("Face Capture Completed")