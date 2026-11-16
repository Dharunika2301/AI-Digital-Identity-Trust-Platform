import csv
import os
from datetime import datetime

def mark_attendance(name):

    file_name = "../attendance.csv"

    # Create CSV if it doesn't exist
    if not os.path.exists(file_name):
        with open(file_name, "w", newline="") as file:
            writer = csv.writer(file)
            writer.writerow(["Name", "Date", "Time"])

    current_date = datetime.now().strftime("%d-%m-%Y")
    current_time = datetime.now().strftime("%H:%M:%S")

    already_marked = False

    with open(file_name, "r") as file:
        reader = csv.reader(file)

        for row in reader:
            if len(row) >= 2:
                if row[0] == name and row[1] == current_date:
                    already_marked = True
                    break

    if not already_marked:

        with open(file_name, "a", newline="") as file:
            writer = csv.writer(file)

            writer.writerow([
                name,
                current_date,
                current_time
            ])

        print(f"{name} attendance marked!")

    else:
        print(f"{name} already marked today.")
print("Program Started")
mark_attendance("Dharunika")
