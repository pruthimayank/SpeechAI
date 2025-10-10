from rest_framework import serializers
from customAdmin.models import CustomAdmin
from customClient.models import CustomClient

class VerifyAdminTokenSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomAdmin
        fields = ['username', 'email']

class VerifyClientTokenSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomClient
        fields = ['name', 'email', 'api_key', 'subscription_plan']
