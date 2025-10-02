from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync
from .models import Incident
from .serializers import IncidentSerializer, IncidentCreateSerializer, IncidentStatusUpdateSerializer


class IncidentViewSet(viewsets.ModelViewSet):
    queryset = Incident.objects.all()
    serializer_class = IncidentSerializer
    
    def create(self, request, *args, **kwargs):
        """Create a new incident and broadcast to all staff"""
        serializer = IncidentCreateSerializer(data=request.data)
        if serializer.is_valid():
            incident = serializer.save()
            
            # Broadcast incident alert
            channel_layer = get_channel_layer()
            if channel_layer:
                async_to_sync(channel_layer.group_send)(
                    'incident_update',
                    {
                        'type': 'incident_created',
                        'incident': IncidentSerializer(incident).data
                    }
                )
            
            return Response(IncidentSerializer(incident).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=True, methods=['patch'])
    def update_status(self, request, pk=None):
        """Update incident status and broadcast"""
        incident = self.get_object()
        serializer = IncidentStatusUpdateSerializer(incident, data=request.data, partial=True)
        
        if serializer.is_valid():
            updated_incident = serializer.save()
            
            # Broadcast incident update
            channel_layer = get_channel_layer()
            if channel_layer:
                async_to_sync(channel_layer.group_send)(
                    'incident_update',
                    {
                        'type': 'incident_status_update',
                        'incident': IncidentSerializer(updated_incident).data
                    }
                )
            
            return Response(IncidentSerializer(updated_incident).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
