from django_seed import Seed
from myapp.models.customer import Customer
import random


def run():
    seeder = Seed.seeder()

    seeder.add_entity(
        Customer,
        100,
        {
            "name": lambda x: seeder.faker.name(),
            "photo": lambda x: "default.jpg",  # Or generate dynamically
            "email": lambda x: seeder.faker.email(),
            "gender": lambda x: random.choice(["M", "F", "Other"]),
            "status": lambda x: random.choice(["Active", "Inactive"]),
        },
    )

    inserted_pks = seeder.execute()
    print("✔️ Seeding complete.")
