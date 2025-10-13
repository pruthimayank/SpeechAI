from rest_framework.views import APIView
from rest_framework.response import Response
from .models import SubscriptionPlan
from .serializers import SubscriptionPlanSerializer

class PlanAPI(APIView):
    def get(self, request, pk=None):
        if not getattr(request, 'admin', None) or not getattr(request, 'client', None):
            return Response({"error": "Unauthorized"}, status=403)
        if pk:
            try:
                plan = SubscriptionPlan.objects.get(id=pk)
                return Response(SubscriptionPlanSerializer(plan).data)
            except SubscriptionPlan.DoesNotExist:
                return Response({"error": "Plan not found"}, status=404)
        plans = SubscriptionPlan.objects.all()
        return Response(SubscriptionPlanSerializer(plans, many=True).data)

    def post(self, request):
        if not getattr(request, 'admin', None):
            return Response({"error": "Unauthorized"}, status=403)
        serializer = SubscriptionPlanSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=201)
        return Response(serializer.errors, status=400)

    def put(self, request, pk=None):
        if not getattr(request, 'admin', None):
            return Response({"error": "Unauthorized"}, status=403)
        if not pk:
            return Response({"error": "Plan ID required"}, status=400)
        try:
            plan = SubscriptionPlan.objects.get(id=pk)
        except SubscriptionPlan.DoesNotExist:
            return Response({"error": "Plan not found"}, status=404)
        serializer = SubscriptionPlanSerializer(plan, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=400)

    def delete(self, request, pk=None):
        if not getattr(request, 'admin', None):
            return Response({"error": "Unauthorized"}, status=403)
        if not pk:
            return Response({"error": "Plan ID required"}, status=400)
        try:
            plan = SubscriptionPlan.objects.get(id=pk)
            plan.delete()
            return Response({"success": "Plan deleted"}, status=204)
        except SubscriptionPlan.DoesNotExist:
            return Response({"error": "Plan not found"}, status=404)
