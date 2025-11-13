from django.http import JsonResponse
from .models import CustomSession
from customAdmin.models import CustomAdmin
from customClient.models import CustomClient
from datetime import datetime, timedelta

TOKEN_EXPIRY_HOURS = 2  # token expires in 2 hours

class TokenAuthMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        # Skip login or signup endpoints
        if request.path.startswith('/api/auth/admin-login/') or request.path.startswith('/api/auth/client-login/') or request.path.startswith('/api/auth/client-signup/'):
            return self.get_response(request)

        request.admin = None
        request.client = None
        auth_header = request.headers.get('Authorization')

        if auth_header and (auth_header.startswith('Bearer ') or auth_header.startswith('Token ')):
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
                    
                    # Update session usage tracking
                    try:
                        session = CustomSession.objects.get(auth_token=token)
                        if session.is_valid():
                            session.requests_count += 1
                            session.last_request_at = datetime.utcnow()
                            session.save(update_fields=['requests_count', 'last_request_at'])
                    except CustomSession.DoesNotExist:
                        pass
                    
                    request.client = client
                    
                    # add client's API key to request headers automatically (will change in future)
                    # if client.api_key:
                    #     request.META['X-API-KEY'] = client.api_key

                    # if request.path.startswith('/api/modules/'):
                    #     if not request.META['X-API-KEY']:
                    #         return JsonResponse({'error': 'Missing API KEY'}, status=403)
                    #     if request.client.api_key != request.META['X-API-KEY']:
                    #         return JsonResponse({'error': 'API KEY mismatch'}, status=403)
                    
                except CustomClient.DoesNotExist:
                    return JsonResponse({'error': 'Invalid auth token'}, status=403)

        return self.get_response(request)

    def _is_token_expired(self, token: str) -> bool:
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
