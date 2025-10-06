from django.contrib import admin
from .models import CustomAdmin, SubscriptionPlan

admin.site.register(CustomAdmin)
admin.site.register(SubscriptionPlan)
