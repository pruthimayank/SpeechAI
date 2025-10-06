from rest_framework import serializers
from customAdmin.models import CustomAdmin

class AdminLoginSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomAdmin
        fields = ['id', 'username', 'email', 'is_admin']
