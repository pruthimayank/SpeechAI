from rest_framework import serializers
from .models import CustomAdmin, SubscriptionPlan

class AdminSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomAdmin
        fields = ['id', 'username', 'email', 'is_admin']

class SubscriptionPlanSerializer(serializers.ModelSerializer):
    class Meta:
        model = SubscriptionPlan
        fields = '__all__'