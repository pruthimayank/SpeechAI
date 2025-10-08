import os
from dotenv import load_dotenv
from rest_framework.views import APIView
from rest_framework.response import Response
from .serializers import VerifyAdminTokenSerializer, VerifyClientTokenSerializer
from customAdmin.models import CustomAdmin
from customAdmin.serializers import AdminSerializer
from customClient.models import CustomClient
from customClient.serializers import ClientSerializer
from backend.settings import SUPERADMIN_USERNAME, SUPERADMIN_PASSWORD, SUPERADMIN_EMAIL

# ----- Admin token verify -----
class VerifyAdminTokenAPI(APIView):
    """
    Verify current X-Admin-Token
    """
    def get(self, request):
        admin = getattr(request, 'admin', None)
        if not admin:
            return Response({'valid': False, 'error': 'Invalid or missing token'}, status=403)

        return Response({
            'valid': True,
            'admin': VerifyAdminTokenSerializer(admin).data
        })

# ----- Admin Login -----
class AdminLoginAPI(APIView):
    def post(self, request):
        username = request.data.get('username')
        password = request.data.get('password')

        try:
            user = CustomAdmin.objects.get(username=username)
            if user.password != password:
                return Response({'error': 'Invalid credentials'}, status=403)
        except CustomAdmin.DoesNotExist:
            user = None

        ENV_ADMIN_USERNAME = SUPERADMIN_USERNAME
        ENV_ADMIN_PASSWORD = SUPERADMIN_PASSWORD
        ENV_ADMIN_EMAIL = SUPERADMIN_EMAIL

        if not user and ENV_ADMIN_USERNAME and ENV_ADMIN_PASSWORD and ENV_ADMIN_EMAIL:
            if username == ENV_ADMIN_USERNAME and password == ENV_ADMIN_PASSWORD:
                user, created = CustomAdmin.objects.get_or_create(
                    username=username,
                    defaults={
                        "password": password,
                        "is_admin": True,
                        "email": ENV_ADMIN_EMAIL,
                    }
                )

        if not user:
            return Response({'error': 'Invalid credentials'}, status=403)

        if not getattr(user, "is_admin", False):
            return Response({'error': 'Not admin'}, status=403)

        token = user.generate_token()
        admin_data = AdminSerializer(user).data if hasattr(user, 'id') else {'username': username}

        return Response({'token': token, 'admin': admin_data})

# ----- Client token verify -----
class VerifyClientTokenAPI(APIView):
    def get(self, request):
        api_key = request.headers.get('X-API-Key')
        if not api_key:
            return Response({'valid': False, 'error': 'Missing API key'}, status=403)
        try:
            client = CustomClient.objects.get(api_key=api_key)
        except CustomClient.DoesNotExist:
            return Response({'valid': False, 'error': 'Invalid API key'}, status=403)

        return Response({
            'valid': True,
            'client': VerifyClientTokenSerializer(client).data
        })

# ----- Client Login -----
class ClientLoginAPI(APIView):
    def post(self, request):
        api_key = request.data.get('api_key')
        try:
            client = CustomClient.objects.get(api_key=api_key)
        except CustomClient.DoesNotExist:
            return Response({'error': 'Invalid API key'}, status=403)

        token = client.generate_token()
        client_data = ClientSerializer(client).data
        return Response({'token': token, 'client': client_data})
