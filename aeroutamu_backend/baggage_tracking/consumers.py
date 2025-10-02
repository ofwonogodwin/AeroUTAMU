import json
from channels.generic.websocket import AsyncWebsocketConsumer


class BaggageUpdateConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        await self.channel_layer.group_add(
            'baggage_update',
            self.channel_name
        )
        await self.accept()

    async def disconnect(self, close_code):
        await self.channel_layer.group_discard(
            'baggage_update',
            self.channel_name
        )

    async def baggage_checkin(self, event):
        """Send baggage check-in notification to WebSocket"""
        await self.send(text_data=json.dumps({
            'type': 'baggage_checkin',
            'baggage': event['baggage']
        }))
    
    async def baggage_status_update(self, event):
        """Send baggage status update to WebSocket"""
        await self.send(text_data=json.dumps({
            'type': 'baggage_status_update',
            'baggage': event['baggage']
        }))
