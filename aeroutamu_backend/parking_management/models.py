from django.db import models
from django.utils import timezone


class ParkingSlot(models.Model):
    slot_code = models.CharField(max_length=10, unique=True)
    occupied = models.BooleanField(default=False)
    vehicle_plate = models.CharField(max_length=20, blank=True, null=True)
    occupied_since = models.DateTimeField(null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['slot_code']
    
    def __str__(self):
        status = "Occupied" if self.occupied else "Available"
        return f"{self.slot_code} - {status}"
