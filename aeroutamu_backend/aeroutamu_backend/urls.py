"""
URL configuration for aeroutamu_backend project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/4.2/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path, include
from rest_framework.decorators import api_view
from rest_framework.response import Response

@api_view(['POST'])
def predict_delay(request):
    """Global predict delay endpoint"""
    from flight_management.serializers import PredictDelaySerializer
    from flight_management.models import Flight
    
    serializer = PredictDelaySerializer(data=request.data)
    if serializer.is_valid():
        try:
            flight = Flight.objects.get(id=serializer.validated_data['flight_id'])
            prediction = serializer.predict_delay()
            
            flight.preds_delay_minutes = prediction['predicted_delay_minutes']
            flight.preds_confidence = prediction['confidence']
            flight.save()
            
            return Response({
                'flight_id': flight.id,
                'flight_number': flight.flight_number,
                **prediction
            })
        except Flight.DoesNotExist:
            return Response({'error': 'Flight not found'}, status=404)
    return Response(serializer.errors, status=400)

urlpatterns = [
    path('admin/', admin.site.urls),
    path('', include('flight_management.urls')),
    path('', include('queue_management.urls')),
    path('', include('baggage_tracking.urls')),
    path('', include('incident_management.urls')),
    path('', include('parking_management.urls')),
    path('api/predict/', predict_delay, name='predict_delay'),
]
