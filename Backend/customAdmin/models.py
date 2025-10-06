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
    MODULE_CHOICES = [
        ("audio_to_audio", "Audio to Audio"),
        ("audio_to_text", "Audio to Text"),
        ("text_to_audio", "Text to Audio"),
        ("text_to_text", "Text to Text"),
    ]

    name = models.CharField(max_length=50)
    price = models.DecimalField(max_digits=8, decimal_places=2)
    limits = models.JSONField(default=dict)
    active = models.BooleanField(default=True)

    def allowed_modules(self):
        return [choice[0] for choice in self.MODULE_CHOICES]

    def __str__(self):
        return self.name