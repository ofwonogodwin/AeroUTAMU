from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync
from django.db.models import Count, Avg
from .models import QueueToken
from .serializers import QueueTokenSerializer, QueueStatusSerializer


class QueueTokenViewSet(viewsets.ModelViewSet):
    queryset = QueueToken.objects.all()
    serializer_class = QueueTokenSerializer
    
    def create(self, request, *args, **kwargs):
        """Create a new queue token and broadcast update"""
        response = super().create(request, *args, **kwargs)
        
        if response.status_code == status.HTTP_201_CREATED:
            # Broadcast queue update
            channel_layer = get_channel_layer()
            if channel_layer:
                async_to_sync(channel_layer.group_send)(
                    'queue_update',
                    {
                        'type': 'queue_update',
                        'token': response.data
                    }
                )
        
        return response
    
    @action(detail=False, methods=['get'])
    def status(self, request):
        """Get current queue status for all services"""
        services = ['checkin', 'security', 'immigration']
        status_data = []
        
        for service in services:
            waiting_tokens = QueueToken.objects.filter(service=service, served=False)
            total_waiting = waiting_tokens.count()
            
            # Get currently serving token (if any)
            serving_token = QueueToken.objects.filter(
                service=service, 
                served=False
            ).order_by('created_at').first()
            
            currently_serving = serving_token.token_number if serving_token else ""
            
            # Calculate average wait time
            avg_wait = waiting_tokens.aggregate(
                avg_wait=Avg('estimated_wait_minutes')
            )['avg_wait'] or 0
            
            status_data.append({
                'service': service,
                'total_waiting': total_waiting,
                'currently_serving': currently_serving,
                'average_wait_time': int(avg_wait)
            })
        
        return Response(status_data)
    
    @action(detail=True, methods=['patch'])
    def serve(self, request, pk=None):
        """Mark a token as served"""
        token = self.get_object()
        token.served = True
        token.counter_assigned = request.data.get('counter_assigned', '')
        token.save()
        
        # Broadcast queue update
        channel_layer = get_channel_layer()
        if channel_layer:
            async_to_sync(channel_layer.group_send)(
                'queue_update',
                {
                    'type': 'token_served',
                    'token': QueueTokenSerializer(token).data
                }
            )
        
        return Response(QueueTokenSerializer(token).data)
