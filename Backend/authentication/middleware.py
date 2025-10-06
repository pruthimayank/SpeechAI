from django.http import JsonResponse
from customAdmin.models import CustomAdmin

class AdminTokenAuthMiddleware:
    """
    Middleware to authenticate admin requests via X-Admin-Token header
    """
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        # Skip login endpoints
        if (request.path.startswith('/api/auth/login/admin/') or request.path.startswith('/api/auth/login/client/')):
            return self.get_response(request)

        token = request.headers.get('X-Admin-Token')
        if token:
            try:
                # Only authenticate admins with X-Admin-Token
                request.admin = CustomAdmin.objects.get(auth_token=token, is_admin=True)
            except CustomAdmin.DoesNotExist:
                return JsonResponse({'error': 'Invalid admin token'}, status=403)
        else:
            request.admin = None

        return self.get_response(request)
