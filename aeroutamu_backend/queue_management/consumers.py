import json
from channels.generic.websocket import AsyncWebsocketConsumer


class QueueUpdateConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        await self.channel_layer.group_add(
            'queue_update',
            self.channel_name
        )
        await self.accept()

    async def disconnect(self, close_code):
        await self.channel_layer.group_discard(
            'queue_update',
            self.channel_name
        )

    async def queue_update(self, event):
        """Send queue update to WebSocket"""
        await self.send(text_data=json.dumps({
            'type': 'queue_update',
            'token': event['token']
        }))
    
    async def token_served(self, event):
        """Send token served notification to WebSocket"""
        await self.send(text_data=json.dumps({
            'type': 'token_served',
            'token': event['token']
        }))
