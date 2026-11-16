from deepface import DeepFace

result = DeepFace.verify(
    img1_path="dataset/Dharunika/1.jpg",
    img2_path="dataset/Dharunika/2.jpg",
    enforce_detection=False
)

print(result)