from rest_framework import serializers
from customAdmin.models import CustomAdmin
from customClient.models import CustomClient
from customAdmin.serializers import SubscriptionPlanSerializer

class VerifyAdminTokenSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomAdmin
        fields = ['username', 'email']

class VerifyClientTokenSerializer(serializers.ModelSerializer):
    subscription_plan = SubscriptionPlanSerializer(read_only=True)
    
    class Meta:
        model = CustomClient
        fields = ['name', 'username', 'email', 'api_key', 'subscription_plan']
