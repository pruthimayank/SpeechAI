from rest_framework import serializers
from .models import CustomClient
from customAdmin.serializers import SubscriptionPlanSerializer

class ClientSerializer(serializers.ModelSerializer):
    subscription_plan = SubscriptionPlanSerializer(read_only=True)

    class Meta:
        model = CustomClient
        fields = ['id', 'name', 'username', 'email', 'password', 'api_key', 'subscription_plan', 'auth_token', 'is_active']
        read_only_fields = ['api_key', 'auth_token']
