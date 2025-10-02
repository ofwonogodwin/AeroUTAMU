from rest_framework import serializers
from .models import Flight
import random


class FlightSerializer(serializers.ModelSerializer):
    class Meta:
        model = Flight
        fields = '__all__'
        read_only_fields = ('created_at', 'updated_at')


class FlightStatusUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Flight
        fields = ('status', 'delay_reason', 'estimated_departure', 'actual_departure')


class PredictDelaySerializer(serializers.Serializer):
    flight_id = serializers.IntegerField()
    weather_factor = serializers.FloatField(default=1.0)
    traffic_factor = serializers.FloatField(default=1.0)
    
    def predict_delay(self):
        # Simple heuristic-based prediction (replace with ML model later)
        base_delay = random.randint(0, 60)  # 0-60 minutes
        weather_impact = self.validated_data.get('weather_factor', 1.0) * 10
        traffic_impact = self.validated_data.get('traffic_factor', 1.0) * 15
        
        predicted_delay = int(base_delay + weather_impact + traffic_impact)
        confidence = round(random.uniform(0.65, 0.95), 2)
        
        return {
            'predicted_delay_minutes': predicted_delay,
            'confidence': confidence
        }
