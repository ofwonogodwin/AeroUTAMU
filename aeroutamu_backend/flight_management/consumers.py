import json
from channels.generic.websocket import AsyncWebsocketConsumer


class FlightUpdateConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        await self.channel_layer.group_add(
            'flights_update',
            self.channel_name
        )
        await self.accept()

    async def disconnect(self, close_code):
        await self.channel_layer.group_discard(
            'flights_update',
            self.channel_name
        )

    async def flight_update(self, event):
        """Send flight update to WebSocket"""
        await self.send(text_data=json.dumps({
            'type': 'flight_update',
            'flight': event['flight']
        }))
