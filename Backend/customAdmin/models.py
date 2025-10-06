from django.db import models
import secrets
import hashlib

class CustomAdmin(models.Model):
    username = models.CharField(max_length=150, unique=True)
    email = models.EmailField(unique=True)
    password = models.CharField(max_length=128)  # hashed password
    is_admin = models.BooleanField(default=True)
    auth_token = models.CharField(max_length=64, unique=True, blank=True, null=True)

    def set_password(self, raw_password):
        self.password = hashlib.sha256(raw_password.encode()).hexdigest()
        self.save()

    def check_password(self, raw_password):
        return self.password == hashlib.sha256(raw_password.encode()).hexdigest()

    def generate_token(self):
        self.auth_token = secrets.token_hex(32)
        self.save()
        return self.auth_token

    def __str__(self):
        return self.username


class SubscriptionPlan(models.Model):
    name = models.CharField(max_length=50)
    price = models.DecimalField(max_digits=8, decimal_places=2)
    limits = models.JSONField(default=dict)  # e.g., {"text_to_text": 1000}
    modules = models.JSONField(default=list) # e.g., ["text_to_text", "text_to_audio"]
    active = models.BooleanField(default=True)

    def __str__(self):
        return self.name
