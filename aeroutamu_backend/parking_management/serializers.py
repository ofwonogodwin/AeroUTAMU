from rest_framework import serializers
from .models import ParkingSlot
from django.utils import timezone


class ParkingSlotSerializer(serializers.ModelSerializer):
    class Meta:
        model = ParkingSlot
        fields = '__all__'
        read_only_fields = ('updated_at',)
    
    def update(self, instance, validated_data):
        # Set occupied_since when slot becomes occupied
        if validated_data.get('occupied') and not instance.occupied:
            validated_data['occupied_since'] = timezone.now()
        elif not validated_data.get('occupied', True) and instance.occupied:
            # Clear occupied_since when slot becomes available
            validated_data['occupied_since'] = None
            validated_data['vehicle_plate'] = None
        
        return super().update(instance, validated_data)


class ParkingSlotUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = ParkingSlot
        fields = ('occupied', 'vehicle_plate')
