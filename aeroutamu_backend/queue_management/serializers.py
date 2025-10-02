from rest_framework import serializers
from .models import QueueToken
import random
import string


class QueueTokenSerializer(serializers.ModelSerializer):
    estimated_wait_minutes = serializers.ReadOnlyField()
    
    class Meta:
        model = QueueToken
        fields = '__all__'
        read_only_fields = ('token_number', 'created_at')
    
    def create(self, validated_data):
        # Generate unique token number
        service = validated_data['service']
        service_prefix = service[0].upper()  # C for checkin, S for security, I for immigration
        
        # Get next token number for this service
        existing_tokens = QueueToken.objects.filter(service=service).count()
        token_number = f"{service_prefix}{existing_tokens + 1:03d}"
        
        validated_data['token_number'] = token_number
        
        # Calculate estimated wait time (simple heuristic)
        queue_count = QueueToken.objects.filter(service=service, served=False).count()
        estimated_wait = queue_count * random.randint(3, 8)  # 3-8 minutes per person
        validated_data['estimated_wait_minutes'] = estimated_wait
        
        return super().create(validated_data)


class QueueStatusSerializer(serializers.Serializer):
    service = serializers.CharField()
    total_waiting = serializers.IntegerField()
    currently_serving = serializers.CharField(allow_blank=True)
    average_wait_time = serializers.IntegerField()
