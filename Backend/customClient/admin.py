from django.contrib import admin
from .models import CustomClient, SubscriptionHistory, SubscriptionPurchase, ClientBolnaAgent

@admin.register(CustomClient)
class CustomClientAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'email', 'api_key', 'subscription_plan')
    search_fields = ('name', 'email', 'api_key')
    list_filter = ('subscription_plan',)

@admin.register(ClientBolnaAgent)
class ClientBolnaAgentAdmin(admin.ModelAdmin):
    list_display = ('id', 'client', 'agent_name', 'bolna_agent_id', 'is_active', 'created_at')
    search_fields = ('client__username', 'client__email', 'agent_name', 'bolna_agent_id')
    list_filter = ('is_active', 'created_at')
    raw_id_fields = ('client',)
    readonly_fields = ('created_at', 'updated_at')
    fieldsets = (
        ('Client & Agent', {
            'fields': ('client', 'bolna_agent_id', 'agent_name')
        }),
        ('Status', {
            'fields': ('is_active', 'notes')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )

admin.site.register(SubscriptionHistory)
admin.site.register(SubscriptionPurchase)