from rest_framework import serializers
from .models import SubscriptionPlan
from authentication.serializers import AdminLoginSerializer

class AdminSerializer(AdminLoginSerializer):
    class Meta:
        model = AdminLoginSerializer.Meta.model
        fields = ['id', 'username', 'email', 'is_admin']

class SubscriptionPlanSerializer(serializers.ModelSerializer):
    class Meta:
        model = SubscriptionPlan
        fields = '__all__'
