from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from django.utils import timezone
from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync
from .models import Flight
from .serializers import FlightSerializer, FlightStatusUpdateSerializer, PredictDelaySerializer


class FlightViewSet(viewsets.ModelViewSet):
    queryset = Flight.objects.all()
    serializer_class = FlightSerializer
    filter_backends = (DjangoFilterBackend,)
    filterset_fields = ('status', 'airline', 'origin', 'destination')
    
    @action(detail=True, methods=['patch'])
    def update_status(self, request, pk=None):
        """Update flight status and broadcast to WebSocket"""
        flight = self.get_object()
        serializer = FlightStatusUpdateSerializer(flight, data=request.data, partial=True)
        
        if serializer.is_valid():
            updated_flight = serializer.save()
            
            # Broadcast to WebSocket
            channel_layer = get_channel_layer()
            if channel_layer:
                async_to_sync(channel_layer.group_send)(
                    'flights_update',
                    {
                        'type': 'flight_update',
                        'flight': FlightSerializer(updated_flight).data
                    }
                )
            
            return Response(FlightSerializer(updated_flight).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=False, methods=['post'])
    def predict_delay(self, request):
        """Predict flight delay using heuristic model"""
        serializer = PredictDelaySerializer(data=request.data)
        if serializer.is_valid():
            try:
                flight = Flight.objects.get(id=serializer.validated_data['flight_id'])
                
                # Get prediction
                prediction = serializer.predict_delay()
                
                # Update flight with prediction
                flight.preds_delay_minutes = prediction['predicted_delay_minutes']
                flight.preds_confidence = prediction['confidence']
                flight.save()
                
                return Response({
                    'flight_id': flight.id,
                    'flight_number': flight.flight_number,
                    **prediction
                })
                
            except Flight.DoesNotExist:
                return Response({'error': 'Flight not found'}, status=status.HTTP_404_NOT_FOUND)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
