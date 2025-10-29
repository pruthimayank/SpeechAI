from django.contrib import admin
from .models import CustomSession

@admin.register(CustomSession)
class CustomSessionAdmin(admin.ModelAdmin):
    list_filter = ('created_at', 'expires_at',)