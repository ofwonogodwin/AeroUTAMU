from django.db import models
from django.utils import timezone
from django.contrib.auth.models import User


class Incident(models.Model):
    TYPE_CHOICES = [
        ('medical', 'Medical'),
        ('security', 'Security'),
        ('weather', 'Weather'),
        ('technical', 'Technical'),
    ]
    
    STATUS_CHOICES = [
        ('open', 'Open'),
        ('in_progress', 'In Progress'),
        ('resolved', 'Resolved'),
    ]
    
    incident_type = models.CharField(max_length=20, choices=TYPE_CHOICES)
    description = models.TextField()
    location = models.CharField(max_length=100)
    opened_by = models.CharField(max_length=100)  # Staff member name
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='open')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    resolved_at = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.incident_type.title()} - {self.location} ({self.status})"
