from rest_framework.views import APIView
from rest_framework.response import Response
from customAdmin.models import CustomAdmin
from customClient.models import CustomClient
from .serializers import AdminLoginSerializer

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
            if user.password != password:  # replace with hashed check in production
                return Response({'error': 'Invalid credentials'}, status=403)
        except CustomAdmin.DoesNotExist:
            return Response({'error': 'Invalid credentials'}, status=403)

        if not user.is_admin:
            return Response({'error': 'Not admin'}, status=403)

        token = user.generate_token()
        return Response({'token': token, 'admin': AdminLoginSerializer(user).data})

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
        client_data = ClientLoginSerializer(client).data
        return Response({'token': token, 'client': client_data})
