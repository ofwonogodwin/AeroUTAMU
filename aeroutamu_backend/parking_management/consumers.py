import json
from channels.generic.websocket import AsyncWebsocketConsumer


class ParkingUpdateConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        await self.channel_layer.group_add(
            'parking_update',
            self.channel_name
        )
        await self.accept()

    async def disconnect(self, close_code):
        await self.channel_layer.group_discard(
            'parking_update',
            self.channel_name
        )

    async def parking_slot_update(self, event):
        """Send parking slot update to WebSocket"""
        await self.send(text_data=json.dumps({
            'type': 'parking_slot_update',
            'slot': event['slot']
        }))
