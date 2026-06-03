from pymongo import MongoClient

client = MongoClient(
    "mongodb://localhost:27017/"
)

db = client["FaceRecognition"]

identity_collection = db["Identities"]


def update_trust_score(
    name,
    change
):

    identity_collection.update_one(

        {
            "name": name
        },

        {
            "$inc": {
                "trust_score": change
            }
        }

    )