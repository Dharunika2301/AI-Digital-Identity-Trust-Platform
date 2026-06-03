from pymongo import MongoClient
from datetime import datetime

client = MongoClient("mongodb://localhost:27017")

db = client["FaceRecognition"]

collection = db["UnknownFaces"]

def save_unknown_alert(image_name):

    data = {
        "image": image_name,
        "date": datetime.now().strftime("%d-%m-%Y"),
        "time": datetime.now().strftime("%H:%M:%S")
    }

    collection.insert_one(data)

    print("Unknown alert saved.")