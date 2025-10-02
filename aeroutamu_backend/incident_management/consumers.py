import json
from channels.generic.websocket import AsyncWebsocketConsumer


class IncidentUpdateConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        await self.channel_layer.group_add(
            'incident_update',
            self.channel_name
        )
        await self.accept()

    async def disconnect(self, close_code):
        await self.channel_layer.group_discard(
            'incident_update',
            self.channel_name
        )

    async def incident_created(self, event):
        """Send incident created alert to WebSocket"""
        await self.send(text_data=json.dumps({
            'type': 'incident_created',
            'incident': event['incident']
        }))
    
    async def incident_status_update(self, event):
        """Send incident status update to WebSocket"""
        await self.send(text_data=json.dumps({
            'type': 'incident_status_update',
            'incident': event['incident']
        }))
