import os
from rest_framework.views import APIView
from rest_framework.response import Response
from .models import CustomSession
from .serializers import VerifyAdminTokenSerializer, VerifyClientTokenSerializer
from customAdmin.models import CustomAdmin, SubscriptionPlan
from customAdmin.serializers import AdminSerializer
from customClient.models import CustomClient
from customClient.serializers import ClientSerializer
from backend.settings import SUPERADMIN_USERNAME, SUPERADMIN_PASSWORD, SUPERADMIN_EMAIL
from datetime import datetime, timedelta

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
            return Response({'error': 'User does not exists'}, status=403)

        token = user.generate_token()
        admin_data = AdminSerializer(user).data if hasattr(user, 'id') else {'username': ENV_ADMIN_USERNAME}

        return Response({'token': token, 'admin': admin_data}, status=200)


# ----- Admin Change Password -----
class AdminChangePasswordAPI(APIView):
    def post(self, request):
        admin = getattr(request, 'admin', None)
        if not admin:
            return Response({'error': 'Unauthorized'}, status=403)

        current_password = request.data.get('current_password')
        new_password = request.data.get('new_password')

        if not current_password:
            return Response({'error': 'Current password is required'}, status=400)
        if not new_password:
            return Response({'error': 'New password is required'}, status=400)
        if len(new_password) < 8:
            return Response({'error': 'New password must be at least 8 characters'}, status=400)

        # Verify current password
        # Note: Currently passwords are stored plaintext (matching login behavior)
        # If using check_password(), you'd need to update login API too
        if admin.password != current_password:
            return Response({'error': 'Current password is incorrect'}, status=403)

        # Update password
        admin.password = new_password
        admin.save()

        return Response({'message': 'Password updated successfully'}, status=200)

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

        # Create or update session
        expires_at = datetime.utcnow() + timedelta(hours=2)
        session, created = CustomSession.objects.update_or_create(
            auth_token=token,
            defaults={
                'client': client,
                'api_key': client.api_key or '',
                'expires_at': expires_at,
                'requests_count': 0
            }
        )

        client_data = ClientSerializer(client).data

        return Response({'token': token, 'client': client_data, 'api_key': client.api_key}, status=200)


class ClientLogoutAPI(APIView):
    """Logout client and invalidate session"""
    def post(self, request):
        client = getattr(request, 'client', None)
        if not client:
            return Response({'error': 'Unauthorized'}, status=403)
        
        try:
            # Delete the session
            session = CustomSession.objects.filter(auth_token=client.auth_token).first()
            if session:
                session.delete()
            
            # Clear client's auth token (optional - depends on your security model)
            # client.auth_token = None
            # client.save()
            
            return Response({'message': 'Logged out successfully'}, status=200)
        except Exception as e:
            return Response({'error': str(e)}, status=500)

# ----- Client Signup -----
class ClientSignupAPI(APIView):
    def post(self, request):
        name = request.data.get('name') or "john doe"
        username = request.data.get('username')
        email = request.data.get('email')
        password = request.data.get('password')

        # Required fields
        if not username:
            return Response({'error': 'Username is required'}, status=400)
        if not email:
            return Response({'error': 'Email is required'}, status=400)
        if not password:
            return Response({'error': 'Password is required'}, status=400)

        # Duplicate checks
        if CustomClient.objects.filter(username=username).exists():
            return Response({'error': 'Username already exists'}, status=400)
        if CustomClient.objects.filter(email=email).exists():
            return Response({'error': 'Email already exists'}, status=400)

        # Plan selection (optional)
        plan = None
        plan_id = request.data.get('subscription_plan_id')
        if plan_id:
            plan = SubscriptionPlan.objects.get(id=plan_id)
        else:
            plan = SubscriptionPlan.objects.filter(name__iexact="Free").first()

        try:
            client = CustomClient(
                name=name,
                username=username,
                email=email,
                password=password,
                subscription_plan=plan
            )
            client.generate_api_key()
            # Initialize daily usage tracking on signup
            client.usage = { 'last_reset': datetime.utcnow().strftime('%Y-%m-%d'), 'modules': {}, 'history': {} }
            
            # Set subscription expiry: Free plan never expires, paid plans expire in 30 days
            if plan:
                client.subscription_purchased_at = datetime.utcnow()
                if plan.name.lower() == 'free':
                    client.subscription_expires_at = None  # Free never expires
                else:
                    client.subscription_expires_at = datetime.utcnow() + timedelta(days=30)
            
            client.save()
            return Response(ClientSerializer(client).data, status=201)
        except Exception as e:
            return Response({'error': str(e)}, status=500)
