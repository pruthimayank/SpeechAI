from rest_framework.views import APIView
from rest_framework.response import Response
from customAdmin.models import CustomAdmin
from customClient.models import CustomClient
from .serializers import AdminLoginSerializer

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


# ----- Client Login -----
class ClientLoginAPI(APIView):
    def post(self, request):
        api_key = request.data.get('api_key')
        try:
            client = CustomClient.objects.get(api_key=api_key)
        except CustomClient.DoesNotExist:
            return Response({'error': 'Invalid API key'}, status=403)

        token = client.generate_token()  # optional, if you want client token
        return Response({'token': token, 'client': {'id': client.id, 'name': client.name}})
