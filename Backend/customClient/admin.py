from django.contrib import admin
from .models import CustomClient

@admin.register(CustomClient)
class CustomClientAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'email', 'api_key', 'subscription_plan')
    search_fields = ('name', 'email', 'api_key')
    list_filter = ('subscription_plan',)
