from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync
from .models import ParkingSlot
from .serializers import ParkingSlotSerializer, ParkingSlotUpdateSerializer


class ParkingSlotViewSet(viewsets.ModelViewSet):
    queryset = ParkingSlot.objects.all()
    serializer_class = ParkingSlotSerializer
    
    def update(self, request, *args, **kwargs):
        """Update parking slot and broadcast changes"""
        response = super().update(request, *args, **kwargs)
        
        if response.status_code == status.HTTP_200_OK:
            # Broadcast parking update
            channel_layer = get_channel_layer()
            if channel_layer:
                async_to_sync(channel_layer.group_send)(
                    'parking_update',
                    {
                        'type': 'parking_slot_update',
                        'slot': response.data
                    }
                )
        
        return response
    
    @action(detail=False, methods=['get'])
    def available(self, request):
        """Get all available parking slots"""
        available_slots = ParkingSlot.objects.filter(occupied=False)
        serializer = self.get_serializer(available_slots, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def occupied(self, request):
        """Get all occupied parking slots"""
        occupied_slots = ParkingSlot.objects.filter(occupied=True)
        serializer = self.get_serializer(occupied_slots, many=True)
        return Response(serializer.data)
