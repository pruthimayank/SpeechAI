import os
from rest_framework.views import APIView
from rest_framework.response import Response
from .serializers import VerifyAdminTokenSerializer, VerifyClientTokenSerializer, AdminSerializer, ClientSerializer
from customAdmin.models import CustomAdmin
from customAdmin.serializers import AdminSerializer
from customClient.models import CustomClient
from customClient.serializers import ClientSerializer
from backend.settings import SUPERADMIN_USERNAME, SUPERADMIN_PASSWORD, SUPERADMIN_EMAIL

# ----- Admin token verify -----
class VerifyAdminTokenAPI(APIView):
    def get(self, request):
        admin = getattr(request, 'admin', None)
        if not admin:
            return Response({'valid': False, 'error': 'Invalid or missing auth token'}, status=403)

        return Response({
            'valid': True,
            'admin': VerifyAdminTokenSerializer(admin).data
        }, status=200)

# ----- Admin Login -----
class AdminLoginAPI(APIView):
    def post(self, request):
        email = request.data.get('email')
        password = request.data.get('password')

        try:
            user = CustomAdmin.objects.get(email=email)
            if user.password != password:
                return Response({'error': 'Invalid credentials'}, status=403)
        except CustomAdmin.DoesNotExist:
            user = None

        ENV_ADMIN_EMAIL = SUPERADMIN_EMAIL
        ENV_ADMIN_PASSWORD = SUPERADMIN_PASSWORD
        ENV_ADMIN_USERNAME = SUPERADMIN_USERNAME

        if not user and ENV_ADMIN_PASSWORD and ENV_ADMIN_EMAIL and ENV_ADMIN_USERNAME:
            if email == ENV_ADMIN_EMAIL and password == ENV_ADMIN_PASSWORD:
                user, created = CustomAdmin.objects.get_or_create(
                    email=email,
                    defaults={
                        "password": password,
                        "username": ENV_ADMIN_USERNAME,
                    }
                )

        if not user:
            return Response({'error': 'Invalid credentials'}, status=403)

        token = user.generate_token()
        admin_data = AdminSerializer(user).data if hasattr(user, 'id') else {'username': username}

        return Response({'token': token, 'admin': admin_data}, status=200)

# ----- Client token verify -----
class VerifyClientTokenAPI(APIView):
    def get(self, request):
        client = getattr(request, 'client', None)
        if not client:
            return Response({'valid': False, 'error': 'Invalid or missing auth token'}, status=403)

        return Response({
            'valid': True,
            'client': VerifyClientTokenSerializer(client).data
        }, status=200)

# ----- Client Login -----
class ClientLoginAPI(APIView):
    def post(self, request):
        email = request.data.get('email')
        password = request.data.get('password')

        if not email or not password:
            return Response({'error': 'Email and Password are required'}, status=400)

        try:
            client = CustomClient.objects.get(email=email)
        except CustomClient.DoesNotExist:
            return Response({'error': 'User does not exist'}, status=403)

        if client.password != password:
            return Response({'error': 'Invalid credentials'}, status=403)

        token = client.generate_token()
        client_data = ClientSerializer(client).data

        return Response({'token': token, 'client': client_data, 'api_key': client.api_key}, status=200)
