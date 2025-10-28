from django.db import models
from customClient.models import CustomClient
from datetime import datetime, timedelta

TOKEN_EXPIRY_HOURS = 2  # token expires in 2 hours

class CustomSession(models.Model):
    client = models.ForeignKey('customClient.CustomClient', on_delete=models.CASCADE)
    auth_token = models.CharField(max_length=64, unique=True, db_index=True)
    api_key = models.CharField(max_length=64)
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()
    
    # Usage tracking (cumulative for this session)
    requests_count = models.IntegerField(default=0)
    last_request_at = models.DateTimeField(auto_now=True)
    
    def is_expired(self):
        return datetime.utcnow() > self.expires_at.replace(tzinfo=None)
    
    def is_valid(self):
        return not self.is_expired()
    
    def __str__(self):
        return f"Session {self.id} - {self.client.username}"

