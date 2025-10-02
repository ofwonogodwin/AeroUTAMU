from django.db import models
from django.utils import timezone
from flight_management.models import Flight


class Baggage(models.Model):
    STATUS_CHOICES = [
        ('checked_in', 'Checked In'),
        ('loaded', 'Loaded'),
        ('in_transit', 'In Transit'),
        ('arrived', 'Arrived'),
        ('missing', 'Missing'),
    ]
    
    tag_id = models.CharField(max_length=20, unique=True)
    flight = models.ForeignKey(Flight, on_delete=models.CASCADE, related_name='baggage')
    passenger_name = models.CharField(max_length=100)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='checked_in')
    last_updated = models.DateTimeField(auto_now=True)
    created_at = models.DateTimeField(auto_now_add=True)
    qr_code = models.TextField(blank=True, null=True)  # Base64 encoded QR code
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.tag_id} - {self.passenger_name} ({self.flight.flight_number})"
