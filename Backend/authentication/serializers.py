from rest_framework import serializers
from customAdmin.models import CustomAdmin

class VerifyAdminTokenSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomAdmin
        fields = ['id', 'username', 'email', 'is_admin']

class VerifyClientTokenSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomClient
        fields = ['id', 'name', 'email', 'api_key', 'subscription_plan']

class AdminLoginSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomAdmin
        fields = ['id', 'username', 'email', 'is_admin']

class ClientLoginSerializer(serializers.ModelSerializer):
    subscription_plan = SubscriptionPlanSerializer(read_only=True)

    class Meta:
        model = CustomClient
        fields = ['id', 'name', 'email', 'api_key', 'subscription_plan']
