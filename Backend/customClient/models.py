from django.db import models
from datetime import datetime, timedelta
import secrets, time

class CustomClient(models.Model):
    name = models.CharField(max_length=150)
    username = models.CharField(max_length=256, unique=True)
    email = models.EmailField(unique=True)
    password = models.CharField(max_length=128)
    api_key = models.CharField(max_length=64, unique=True, blank=True, null=True)
    subscription_plan = models.ForeignKey('customAdmin.SubscriptionPlan', on_delete=models.SET_NULL, null=True, blank=True)
    subscription_purchased_at = models.DateTimeField(null=True, blank=True)
    subscription_expires_at = models.DateTimeField(null=True, blank=True)
    auth_token = models.CharField(max_length=64, unique=True, blank=True, null=True)
    is_active = models.BooleanField(default=True)
    usage = models.JSONField(default=dict)

    def generate_api_key(self):
        self.api_key = secrets.token_hex(32)
        self.save()
        return self.api_key

    def generate_token(self):
        timestamp = int(time.time())
        token = f"{secrets.token_hex(16)}-{timestamp}"
        self.auth_token = token
        self.save()
        return self.auth_token

    def is_subscription_expired(self):
        if not self.subscription_expires_at:
            return True
        return datetime.utcnow() > self.subscription_expires_at.replace(tzinfo=None)
    
    def get_effective_plan(self):
        """Returns the effective plan (Free if expired, otherwise current plan)"""
        if self.is_subscription_expired() and self.subscription_plan:
            # Auto-switch to Free if expired
            free_plan = None
            try:
                from customAdmin.models import SubscriptionPlan
                free_plan = SubscriptionPlan.objects.filter(name__iexact="Free").first()
            except:
                pass
            if free_plan and (not self.subscription_plan or self.subscription_plan.id != free_plan.id):
                self._switch_to_plan(free_plan, auto_switch=True)
                return free_plan
        return self.subscription_plan
    
    def _switch_to_plan(self, plan, auto_switch=False):
        """Internal method to switch plans and reset usage"""
        self.subscription_plan = plan
        if not auto_switch:
            self.subscription_purchased_at = datetime.utcnow()
            # Set expiry: Free never expires, others expire in 30 days
            if plan.name.lower() == 'free':
                self.subscription_expires_at = None
            else:
                self.subscription_expires_at = datetime.utcnow() + timedelta(days=30)
        
        # Reset usage when switching plans (preserve history structure)
        today = datetime.utcnow().strftime('%Y-%m-%d')
        existing_history = self.usage.get('history', {}) if self.usage else {}
        self.usage = {
            'last_reset': today,
            'history': existing_history,  # Preserve existing history
            'modules': {}  # Reset today's usage
        }
        # Initialize today's entry in history if not exists
        if today not in existing_history:
            self.usage['history'][today] = {}
        self.save()
        
        # Create history record (SubscriptionHistory is defined below)
        SubscriptionHistory.objects.create(
            client=self,
            plan=plan,
            purchased_at=self.subscription_purchased_at if not auto_switch else datetime.utcnow(),
            auto_switched=auto_switch
        )

    def __str__(self):
        return self.name


class SubscriptionHistory(models.Model):
    """Tracks all subscription plan changes for a client"""
    client = models.ForeignKey(CustomClient, on_delete=models.CASCADE, related_name='subscription_history')
    plan = models.ForeignKey('customAdmin.SubscriptionPlan', on_delete=models.SET_NULL, null=True)
    purchased_at = models.DateTimeField(auto_now_add=True)
    auto_switched = models.BooleanField(default=False)  # True if auto-switched to Free on expiry
    
    class Meta:
        ordering = ['-purchased_at']
        verbose_name_plural = 'Subscription Histories'
    
    def __str__(self):
        return f"{self.client.username} - {self.plan.name if self.plan else 'None'} - {self.purchased_at}"


class SubscriptionPurchase(models.Model):
    """Tracks pending subscription purchases requiring admin approval"""
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('approved', 'Approved'),
        ('declined', 'Declined'),
    ]
    
    client = models.ForeignKey(CustomClient, on_delete=models.CASCADE, related_name='purchases')
    plan = models.ForeignKey('customAdmin.SubscriptionPlan', on_delete=models.SET_NULL, null=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    
    # Billing details
    billing_name = models.CharField(max_length=200)
    billing_email = models.EmailField()
    billing_address = models.TextField()
    billing_city = models.CharField(max_length=100)
    billing_state = models.CharField(max_length=100)
    billing_zip = models.CharField(max_length=20)
    billing_country = models.CharField(max_length=100)
    payment_method = models.CharField(max_length=50)  # e.g., "Bank Transfer", "Credit Card", etc.
    payment_reference = models.CharField(max_length=200, blank=True, null=True)  # Transaction ID, etc.
    additional_notes = models.TextField(blank=True, null=True)
    
    # Admin tracking
    submitted_at = models.DateTimeField(auto_now_add=True)
    reviewed_by = models.ForeignKey('customAdmin.CustomAdmin', on_delete=models.SET_NULL, null=True, blank=True)
    reviewed_at = models.DateTimeField(null=True, blank=True)
    admin_notes = models.TextField(blank=True, null=True)  # Admin can add notes when approving/declining
    
    class Meta:
        ordering = ['-submitted_at']
        
    def __str__(self):
        return f"{self.client.username} - {self.plan.name if self.plan else 'No Plan'} - {self.status}"


class ClientBolnaAgent(models.Model):
    """Links clients to their Bolna AI agents for multi-tenant isolation"""
    client = models.ForeignKey(CustomClient, on_delete=models.CASCADE, related_name='bolna_agents')
    bolna_agent_id = models.CharField(max_length=100, db_index=True, help_text="Bolna Agent UUID")
    agent_name = models.CharField(max_length=255, help_text="Agent display name")
    is_active = models.BooleanField(default=True, help_text="Whether agent is active")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    notes = models.TextField(blank=True, null=True, help_text="Optional notes about this agent")
    
    class Meta:
        ordering = ['-created_at']
        unique_together = ('client', 'bolna_agent_id')
        verbose_name = 'Client Bolna Agent'
        verbose_name_plural = 'Client Bolna Agents'
        indexes = [
            models.Index(fields=['client', 'is_active']),
            models.Index(fields=['bolna_agent_id']),
        ]
    
    def __str__(self):
        return f"{self.client.username} - {self.agent_name}"
