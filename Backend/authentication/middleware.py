from django.http import JsonResponse
from customAdmin.models import CustomAdmin
from customClient.models import CustomClient
from datetime import datetime, timedelta

TOKEN_EXPIRY_HOURS = 2  # token expires in 2 hours

class TokenAuthMiddleware:
    """
    Middleware to authenticate admin and client requests via Bearer token in the Authorization header.
    """
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        # Skip login endpoints
        if request.path.startswith('/api/auth/admin-login/') or request.path.startswith('/api/auth/client-login/'):
            return self.get_response(request)

        request.admin = None
        request.client = None
        auth_header = request.headers.get('Authorization')

        if auth_header and auth_header.startswith('Bearer '):
            token = auth_header.split(' ')[1]
            
            # Check Admin first
            try:
                admin = CustomAdmin.objects.get(auth_token=token)
                if self._is_token_expired(token):
                    return JsonResponse({'error': 'Admin token expired'}, status=403)
                request.admin = admin
            except CustomAdmin.DoesNotExist:
                # Check Client if not admin
                try:
                    client = CustomClient.objects.get(auth_token=token)
                    if self._is_token_expired(token):
                        return JsonResponse({'error': 'Client token expired'}, status=403)
                    request.client = client
                    
                    #  add client's API key to request headers
                    if client.api_key and request.path.startswith('/api/modules-prompt/'):
                        request.META['HTTP_X_API_KEY'] = client.api_key
                    else:
                        print(f" DEBUG: API key NOT added. Reason:")
                        if not client.api_key:
                            print(f"   - Client has no API key")
                        if not request.path.startswith('/api/modules-prompt/'):
                            print(f"   - Path doesn't match")
                        
                except CustomClient.DoesNotExist:
                    return JsonResponse({'error': 'Invalid auth token'}, status=403)

        return self.get_response(request)

    def _is_token_expired(self, token: str) -> bool:
        """
        Check token expiration based on timestamp suffix.
        Expected format: <randomstring>-<timestamp>
        """
        try:
            if "-" in token:
                _, token_time = token.rsplit("-", 1)
                token_time = int(token_time)
                token_created = datetime.utcfromtimestamp(token_time)
                if datetime.utcnow() > token_created + timedelta(hours=TOKEN_EXPIRY_HOURS):
                    return True
        except Exception:
            return True  # consider invalid format as expired
        return False
