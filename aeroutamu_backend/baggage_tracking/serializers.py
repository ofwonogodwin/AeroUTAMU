from rest_framework import serializers
from .models import Baggage
from flight_management.models import Flight
import qrcode
import io
import base64
import uuid


class BaggageSerializer(serializers.ModelSerializer):
    flight_number = serializers.CharField(source='flight.flight_number', read_only=True)
    qr_code_image = serializers.SerializerMethodField()
    
    class Meta:
        model = Baggage
        fields = '__all__'
        read_only_fields = ('tag_id', 'qr_code', 'created_at', 'last_updated')
    
    def get_qr_code_image(self, obj):
        """Return base64 encoded QR code image"""
        if obj.qr_code:
            return obj.qr_code
        return None
    
    def create(self, validated_data):
        # Generate unique tag ID
        tag_id = f"BG{uuid.uuid4().hex[:8].upper()}"
        validated_data['tag_id'] = tag_id
        
        # Create baggage instance
        baggage = super().create(validated_data)
        
        # Generate QR code
        qr_data = f"BAGGAGE:{baggage.tag_id}:{baggage.flight.flight_number}:{baggage.passenger_name}"
        qr = qrcode.QRCode(version=1, box_size=10, border=5)
        qr.add_data(qr_data)
        qr.make(fit=True)
        
        # Convert to base64
        img = qr.make_image(fill_color="black", back_color="white")
        buffer = io.BytesIO()
        img.save(buffer, format='PNG')
        img_base64 = base64.b64encode(buffer.getvalue()).decode()
        
        baggage.qr_code = f"data:image/png;base64,{img_base64}"
        baggage.save()
        
        return baggage


class BaggageCheckInSerializer(serializers.Serializer):
    flight_id = serializers.IntegerField()
    passenger_name = serializers.CharField(max_length=100)
    
    def create(self, validated_data):
        try:
            flight = Flight.objects.get(id=validated_data['flight_id'])
            baggage = Baggage.objects.create(
                flight=flight,
                passenger_name=validated_data['passenger_name']
            )
            return baggage
        except Flight.DoesNotExist:
            raise serializers.ValidationError("Flight not found")


class BaggageStatusSerializer(serializers.ModelSerializer):
    class Meta:
        model = Baggage
        fields = ('status',)
