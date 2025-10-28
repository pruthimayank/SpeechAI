from django.db import models
import secrets, time

class CustomClient(models.Model):
    name = models.CharField(max_length=150)
    username = models.CharField(max_length=256, unique=True)
    email = models.EmailField(unique=True)
    password = models.CharField(max_length=128)
    api_key = models.CharField(max_length=64, unique=True, blank=True, null=True)
    subscription_plan = models.ForeignKey('customAdmin.SubscriptionPlan', on_delete=models.SET_NULL, null=True, blank=True)
    auth_token = models.CharField(max_length=64, unique=True, blank=True, null=True)
    is_active = models.BooleanField(default=True)
    usage = models.JSONField(default=dict)

    def generate_api_key(self):
        self.api_key = secrets.token_hex(32)
        self.save()
        return self.api_key

    def generate_token(self):
        timestamp = int(time.time())
        token = f"{secrets.token_hex(16)}-{timestamp}"
        self.auth_token = token
        self.save()
        return self.auth_token

    def __str__(self):
        return self.name
