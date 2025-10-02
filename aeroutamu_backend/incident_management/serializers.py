from rest_framework import serializers
from .models import Incident
from django.utils import timezone


class IncidentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Incident
        fields = '__all__'
        read_only_fields = ('created_at', 'updated_at')
    
    def update(self, instance, validated_data):
        # Set resolved_at when status changes to resolved
        if validated_data.get('status') == 'resolved' and instance.status != 'resolved':
            validated_data['resolved_at'] = timezone.now()
        
        return super().update(instance, validated_data)


class IncidentCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Incident
        fields = ('incident_type', 'description', 'location', 'opened_by')


class IncidentStatusUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Incident
        fields = ('status',)
