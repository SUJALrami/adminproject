from django.db import models


class CustomerModel(models.Model):
    GENDER_CHOICES = [
        ("m", "Male"),
        ("f", "Female"),
        ("other", "Other"),
    ]
    STATUS_CHOICES = [
        ("active", "Active"),
        ("inactive", "Inactive"),
    ]

    name = models.CharField(max_length=100)
    photo = models.ImageField(upload_to="photos/", blank=True, null=True)
    email = models.EmailField(unique=True)
    
    gender = models.CharField(max_length=10, choices=GENDER_CHOICES, default="m")
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default="inactive")

    class Meta:
        db_table = "customers"

    def __str__(self):
        return str(self.name)
# Status = models.BooleanField(default=True)