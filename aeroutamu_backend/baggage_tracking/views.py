from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync
from .models import Baggage
from .serializers import BaggageSerializer, BaggageCheckInSerializer, BaggageStatusSerializer


class BaggageViewSet(viewsets.ModelViewSet):
    queryset = Baggage.objects.all()
    serializer_class = BaggageSerializer
    lookup_field = 'tag_id'
    
    @action(detail=False, methods=['post'])
    def checkin(self, request):
        """Check in baggage and generate QR code"""
        serializer = BaggageCheckInSerializer(data=request.data)
        if serializer.is_valid():
            baggage = serializer.save()
            
            # Broadcast baggage update
            channel_layer = get_channel_layer()
            if channel_layer:
                async_to_sync(channel_layer.group_send)(
                    'baggage_update',
                    {
                        'type': 'baggage_checkin',
                        'baggage': BaggageSerializer(baggage).data
                    }
                )
            
            return Response(BaggageSerializer(baggage).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=True, methods=['get'])
    def status(self, request, tag_id=None):
        """Get baggage status by tag ID"""
        baggage = get_object_or_404(Baggage, tag_id=tag_id)
        return Response(BaggageSerializer(baggage).data)
    
    @action(detail=True, methods=['patch'])
    def update_status(self, request, tag_id=None):
        """Update baggage status"""
        baggage = get_object_or_404(Baggage, tag_id=tag_id)
        serializer = BaggageStatusSerializer(baggage, data=request.data, partial=True)
        
        if serializer.is_valid():
            updated_baggage = serializer.save()
            
            # Broadcast baggage update
            channel_layer = get_channel_layer()
            if channel_layer:
                async_to_sync(channel_layer.group_send)(
                    'baggage_update',
                    {
                        'type': 'baggage_status_update',
                        'baggage': BaggageSerializer(updated_baggage).data
                    }
                )
            
            return Response(BaggageSerializer(updated_baggage).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
