"""
Via Valet — Python seed script
Inserts services and cars_metadata via Supabase client.
Run from /backend: python -m scripts.seed
"""

import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from app.db import supabase

SERVICES = [
    {"name": "Quick Wash", "base_price": 15.00},
    {"name": "Silver",     "base_price": 30.00},
    {"name": "Gold",       "base_price": 60.00},
    {"name": "Platinum",   "base_price": 150.00},
]

CARS = [
    {"id": 1,  "make": "Rolls-Royce",      "model": "Phantom",              "year": 2024, "body_type": "Sedan",       "luxury_level": 3},
    {"id": 2,  "make": "Bentley",          "model": "Continental GT",       "year": 2023, "body_type": "Coupe",       "luxury_level": 3},
    {"id": 3,  "make": "Ferrari",          "model": "Purosangue",           "year": 2025, "body_type": "SUV",         "luxury_level": 3},
    {"id": 4,  "make": "Lamborghini",      "model": "Revuelto",             "year": 2024, "body_type": "Coupe",       "luxury_level": 3},
    {"id": 5,  "make": "Aston Martin",     "model": "DBX707",               "year": 2023, "body_type": "SUV",         "luxury_level": 3},
    {"id": 6,  "make": "McLaren",          "model": "Artura",               "year": 2022, "body_type": "Coupe",       "luxury_level": 3},
    {"id": 7,  "make": "Porsche",          "model": "911 Turbo S",          "year": 2024, "body_type": "Coupe",       "luxury_level": 2},
    {"id": 8,  "make": "Mercedes-Benz",    "model": "S-Class",              "year": 2023, "body_type": "Sedan",       "luxury_level": 2},
    {"id": 9,  "make": "Land Rover",       "model": "Range Rover SV",       "year": 2024, "body_type": "SUV",         "luxury_level": 2},
    {"id": 10, "make": "BMW",              "model": "i7",                   "year": 2024, "body_type": "Sedan",       "luxury_level": 2},
    {"id": 11, "make": "Audi",             "model": "RS6 Avant",            "year": 2023, "body_type": "Wagon",       "luxury_level": 2},
    {"id": 12, "make": "BMW",              "model": "5 Series",             "year": 2024, "body_type": "Sedan",       "luxury_level": 1},
    {"id": 13, "make": "Audi",             "model": "A4",                   "year": 2022, "body_type": "Sedan",       "luxury_level": 1},
    {"id": 14, "make": "Mercedes-Benz",    "model": "C-Class",              "year": 2023, "body_type": "Sedan",       "luxury_level": 1},
    {"id": 15, "make": "Volvo",            "model": "XC60",                 "year": 2024, "body_type": "SUV",         "luxury_level": 1},
    {"id": 16, "make": "Jaguar",           "model": "F-Pace",               "year": 2023, "body_type": "SUV",         "luxury_level": 1},
    {"id": 17, "make": "Tesla",            "model": "Model S Plaid",        "year": 2023, "body_type": "Sedan",       "luxury_level": 2},
    {"id": 18, "make": "Bugatti",          "model": "Chiron Super Sport",   "year": 2022, "body_type": "Coupe",       "luxury_level": 3},
    {"id": 19, "make": "Rolls-Royce",      "model": "Cullinan",             "year": 2025, "body_type": "SUV",         "luxury_level": 3},
    {"id": 20, "make": "Bentley",          "model": "Bentayga EWB",         "year": 2024, "body_type": "SUV",         "luxury_level": 3},
    {"id": 21, "make": "Maserati",         "model": "MC20",                 "year": 2023, "body_type": "Coupe",       "luxury_level": 3},
    {"id": 22, "make": "Lamborghini",      "model": "Urus Performante",     "year": 2024, "body_type": "SUV",         "luxury_level": 3},
    {"id": 23, "make": "Porsche",          "model": "Taycan Turbo S",       "year": 2024, "body_type": "Sedan",       "luxury_level": 2},
    {"id": 24, "make": "BMW",              "model": "X7",                   "year": 2024, "body_type": "SUV",         "luxury_level": 2},
    {"id": 25, "make": "Mercedes-Benz",    "model": "G-Class",              "year": 2024, "body_type": "SUV",         "luxury_level": 2},
    {"id": 26, "make": "Audi",             "model": "Q8",                   "year": 2023, "body_type": "SUV",         "luxury_level": 1},
    {"id": 27, "make": "Lexus",            "model": "LC 500",               "year": 2024, "body_type": "Coupe",       "luxury_level": 2},
    {"id": 28, "make": "Jaguar",           "model": "F-Type",               "year": 2023, "body_type": "Coupe",       "luxury_level": 2},
    {"id": 29, "make": "BMW",              "model": "M3 Competition",       "year": 2024, "body_type": "Sedan",       "luxury_level": 1},
    {"id": 30, "make": "Mercedes-Benz",    "model": "EQE",                  "year": 2024, "body_type": "Sedan",       "luxury_level": 1},
    {"id": 31, "make": "Audi",             "model": "e-tron GT",            "year": 2023, "body_type": "Sedan",       "luxury_level": 2},
    {"id": 32, "make": "Land Rover",       "model": "Defender 110",         "year": 2024, "body_type": "SUV",         "luxury_level": 1},
    {"id": 33, "make": "Rolls-Royce",      "model": "Spectre",              "year": 2024, "body_type": "Coupe",       "luxury_level": 3},
    {"id": 34, "make": "Ferrari",          "model": "296 GTB",              "year": 2023, "body_type": "Coupe",       "luxury_level": 3},
    {"id": 35, "make": "Bentley",          "model": "Flying Spur",          "year": 2024, "body_type": "Sedan",       "luxury_level": 3},
    {"id": 36, "make": "McLaren",          "model": "750S",                 "year": 2024, "body_type": "Coupe",       "luxury_level": 3},
    {"id": 37, "make": "Aston Martin",     "model": "Vantage",              "year": 2024, "body_type": "Coupe",       "luxury_level": 2},
    {"id": 38, "make": "BMW",              "model": "8 Series Gran Coupe",  "year": 2023, "body_type": "Sedan",       "luxury_level": 2},
    {"id": 39, "make": "Mercedes-Benz",    "model": "SL 63 AMG",            "year": 2024, "body_type": "Convertible", "luxury_level": 2},
    {"id": 40, "make": "Audi",             "model": "A8 L",                 "year": 2024, "body_type": "Sedan",       "luxury_level": 2},
    {"id": 41, "make": "Porsche",          "model": "Panamera",             "year": 2024, "body_type": "Sedan",       "luxury_level": 2},
    {"id": 42, "make": "Lexus",            "model": "RX 500h",              "year": 2023, "body_type": "SUV",         "luxury_level": 1},
    {"id": 43, "make": "Tesla",            "model": "Model X",              "year": 2024, "body_type": "SUV",         "luxury_level": 2},
    {"id": 44, "make": "Genesis",          "model": "G80",                  "year": 2024, "body_type": "Sedan",       "luxury_level": 1},
    {"id": 45, "make": "Range Rover",      "model": "Sport",                "year": 2024, "body_type": "SUV",         "luxury_level": 2},
    {"id": 46, "make": "BMW",              "model": "X5",                   "year": 2024, "body_type": "SUV",         "luxury_level": 1},
    {"id": 47, "make": "Audi",             "model": "Q7",                   "year": 2023, "body_type": "SUV",         "luxury_level": 1},
    {"id": 48, "make": "Mercedes-Benz",    "model": "GLE",                  "year": 2024, "body_type": "SUV",         "luxury_level": 1},
    {"id": 49, "make": "Ferrari",          "model": "SF90 Stradale",        "year": 2023, "body_type": "Coupe",       "luxury_level": 3},
    {"id": 50, "make": "Lamborghini",      "model": "Huracan Sterrato",     "year": 2024, "body_type": "Coupe",       "luxury_level": 3},
    {"id": 51, "make": "Pagani",           "model": "Utopia",               "year": 2024, "body_type": "Coupe",       "luxury_level": 3},
    {"id": 52, "make": "Lotus",            "model": "Eletre",               "year": 2024, "body_type": "SUV",         "luxury_level": 2},
    {"id": 53, "make": "Maserati",         "model": "GranTurismo",          "year": 2024, "body_type": "Coupe",       "luxury_level": 2},
    {"id": 54, "make": "Porsche",          "model": "Cayenne Turbo GT",     "year": 2023, "body_type": "SUV",         "luxury_level": 2},
    {"id": 55, "make": "BMW",              "model": "M4",                   "year": 2024, "body_type": "Coupe",       "luxury_level": 1},
    {"id": 56, "make": "Mercedes-Benz",    "model": "E-Class",              "year": 2024, "body_type": "Sedan",       "luxury_level": 1},
    {"id": 57, "make": "Audi",             "model": "A6",                   "year": 2023, "body_type": "Sedan",       "luxury_level": 1},
    {"id": 58, "make": "Volvo",            "model": "XC90",                 "year": 2024, "body_type": "SUV",         "luxury_level": 1},
    {"id": 59, "make": "Rolls-Royce",      "model": "Ghost",                "year": 2023, "body_type": "Sedan",       "luxury_level": 3},
    {"id": 60, "make": "Ferrari",          "model": "Roma Spider",          "year": 2024, "body_type": "Convertible", "luxury_level": 3},
    {"id": 61, "make": "Aston Martin",     "model": "DBS",                  "year": 2023, "body_type": "Coupe",       "luxury_level": 3},
    {"id": 62, "make": "McLaren",          "model": "GT",                   "year": 2022, "body_type": "Coupe",       "luxury_level": 3},
    {"id": 63, "make": "Koenigsegg",       "model": "Jesko",                "year": 2024, "body_type": "Coupe",       "luxury_level": 3},
    {"id": 64, "make": "Mercedes-Maybach", "model": "S 680",                "year": 2024, "body_type": "Sedan",       "luxury_level": 3},
    {"id": 65, "make": "Porsche",          "model": "718 Cayman GT4 RS",    "year": 2023, "body_type": "Coupe",       "luxury_level": 2},
    {"id": 66, "make": "BMW",              "model": "XM",                   "year": 2024, "body_type": "SUV",         "luxury_level": 2},
    {"id": 67, "make": "Audi",             "model": "RS7 Sportback",        "year": 2024, "body_type": "Sedan",       "luxury_level": 2},
    {"id": 68, "make": "Lexus",            "model": "LS 500",               "year": 2024, "body_type": "Sedan",       "luxury_level": 2},
    {"id": 69, "make": "Land Rover",       "model": "Range Rover Velar",    "year": 2024, "body_type": "SUV",         "luxury_level": 1},
    {"id": 70, "make": "Jaguar",           "model": "I-Pace",               "year": 2023, "body_type": "SUV",         "luxury_level": 1},
    {"id": 71, "make": "Tesla",            "model": "Model 3 Performance",  "year": 2024, "body_type": "Sedan",       "luxury_level": 1},
    {"id": 72, "make": "Alfa Romeo",       "model": "Giulia Quadrifoglio",  "year": 2024, "body_type": "Sedan",       "luxury_level": 1},
    {"id": 73, "make": "Rimac",            "model": "Nevera",               "year": 2023, "body_type": "Coupe",       "luxury_level": 3},
    {"id": 74, "make": "Bugatti",          "model": "Mistral",              "year": 2024, "body_type": "Convertible", "luxury_level": 3},
    {"id": 75, "make": "Ferrari",          "model": "812 Competizione",     "year": 2023, "body_type": "Coupe",       "luxury_level": 3},
    {"id": 76, "make": "Bentley",          "model": "Batur",                "year": 2024, "body_type": "Coupe",       "luxury_level": 3},
    {"id": 77, "make": "Gordon Murray",    "model": "T.50",                 "year": 2024, "body_type": "Coupe",       "luxury_level": 3},
    {"id": 78, "make": "Lucid",            "model": "Air Sapphire",         "year": 2024, "body_type": "Sedan",       "luxury_level": 2},
    {"id": 79, "make": "BMW",              "model": "M5",                   "year": 2025, "body_type": "Sedan",       "luxury_level": 2},
    {"id": 80, "make": "Mercedes-Benz",    "model": "EQS SUV",              "year": 2024, "body_type": "SUV",         "luxury_level": 2},
    {"id": 81, "make": "Audi",             "model": "RS Q8",                "year": 2023, "body_type": "SUV",         "luxury_level": 2},
    {"id": 82, "make": "Porsche",          "model": "Macan GTS",            "year": 2024, "body_type": "SUV",         "luxury_level": 1},
    {"id": 83, "make": "BMW",              "model": "X3 M",                 "year": 2023, "body_type": "SUV",         "luxury_level": 1},
    {"id": 84, "make": "Mercedes-Benz",    "model": "GLC 63 AMG",           "year": 2024, "body_type": "SUV",         "luxury_level": 1},
    {"id": 85, "make": "Polestar",         "model": "3",                    "year": 2024, "body_type": "SUV",         "luxury_level": 1},
    {"id": 86, "make": "Genesis",          "model": "GV80",                 "year": 2024, "body_type": "SUV",         "luxury_level": 1},
    {"id": 87, "make": "McLaren",          "model": "765LT",                "year": 2022, "body_type": "Coupe",       "luxury_level": 3},
    {"id": 88, "make": "Lamborghini",      "model": "Sian",                 "year": 2021, "body_type": "Coupe",       "luxury_level": 3},
    {"id": 89, "make": "Rolls-Royce",      "model": "Dawn",                 "year": 2023, "body_type": "Convertible", "luxury_level": 3},
    {"id": 90, "make": "Aston Martin",     "model": "Valour",               "year": 2024, "body_type": "Coupe",       "luxury_level": 3},
    {"id": 91, "make": "Ferrari",          "model": "F8 Tributo",           "year": 2022, "body_type": "Coupe",       "luxury_level": 3},
    {"id": 92, "make": "Maserati",         "model": "Grecale Trofeo",       "year": 2024, "body_type": "SUV",         "luxury_level": 2},
    {"id": 93, "make": "Range Rover",      "model": "Evoque",               "year": 2024, "body_type": "SUV",         "luxury_level": 1},
    {"id": 94, "make": "Audi",             "model": "TT RS",                "year": 2023, "body_type": "Coupe",       "luxury_level": 1},
    {"id": 95, "make": "Mercedes-Benz",    "model": "CLA 45 AMG",           "year": 2024, "body_type": "Sedan",       "luxury_level": 1},
    {"id": 96, "make": "BMW",              "model": "Z4 M40i",              "year": 2024, "body_type": "Convertible", "luxury_level": 1},
    {"id": 97, "make": "Porsche",          "model": "911 GT3 RS",           "year": 2024, "body_type": "Coupe",       "luxury_level": 3},
    {"id": 98, "make": "Lotus",            "model": "Emira",                "year": 2024, "body_type": "Coupe",       "luxury_level": 2},
    {"id": 99, "make": "Bentley",          "model": "Mulliner Batur",       "year": 2025, "body_type": "Coupe",       "luxury_level": 3},
    {"id": 100,"make": "Mercedes-Maybach", "model": "GLS 600",              "year": 2024, "body_type": "SUV",         "luxury_level": 3},
]


def seed_services():
    print("Seeding services...")
    res = supabase.table("services").upsert(SERVICES, on_conflict="name").execute()
    print(f"  -> {len(res.data)} services upserted.")


def seed_cars():
    print("Seeding cars_metadata (100 vehicles)...")
    # Supabase upsert in batches of 50 to stay within limits
    for i in range(0, len(CARS), 50):
        batch = CARS[i:i+50]
        res = supabase.table("cars_metadata").upsert(batch, on_conflict="id").execute()
        print(f"  -> Batch {i//50 + 1}: {len(res.data)} rows upserted.")


if __name__ == "__main__":
    seed_services()
    seed_cars()
    print("\nSeeding complete.")
