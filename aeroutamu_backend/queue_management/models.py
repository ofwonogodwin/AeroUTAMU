from django.db import models
from django.utils import timezone


class QueueToken(models.Model):
    SERVICE_CHOICES = [
        ('checkin', 'Check-in'),
        ('security', 'Security'),
        ('immigration', 'Immigration'),
    ]
    
    service = models.CharField(max_length=20, choices=SERVICE_CHOICES)
    token_number = models.CharField(max_length=10)
    passenger_name = models.CharField(max_length=100)
    created_at = models.DateTimeField(auto_now_add=True)
    served = models.BooleanField(default=False)
    counter_assigned = models.CharField(max_length=10, blank=True, null=True)
    estimated_wait_minutes = models.IntegerField(default=0)
    
    class Meta:
        ordering = ['created_at']
        unique_together = ['service', 'token_number']
    
    def __str__(self):
        return f"{self.service.title()} - {self.token_number} ({self.passenger_name})"
