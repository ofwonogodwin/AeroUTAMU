from django.core.management.base import BaseCommand
from django.utils import timezone
from datetime import timedelta
from flight_management.models import Flight
from queue_management.models import QueueToken
from baggage_tracking.models import Baggage
from parking_management.models import ParkingSlot
from incident_management.models import Incident


class Command(BaseCommand):
    help = 'Seed the database with sample data for Aero UTAMU'

    def handle(self, *args, **options):
        self.stdout.write(self.style.SUCCESS('Starting to seed database...'))
        
        # Create sample flights
        self.create_sample_flights()
        
        # Create sample queue tokens
        self.create_sample_queue_tokens()
        
        # Create sample baggage
        self.create_sample_baggage()
        
        # Create sample parking slots
        self.create_sample_parking_slots()
        
        # Create sample incidents
        self.create_sample_incidents()
        
        self.stdout.write(self.style.SUCCESS('Database seeded successfully!'))

    def create_sample_flights(self):
        """Create 5 sample flights"""
        now = timezone.now()
        
        flights_data = [
            {
                'flight_number': 'AA101',
                'airline': 'American Airlines',
                'origin': 'New York (JFK)',
                'destination': 'Los Angeles (LAX)',
                'scheduled_departure': now + timedelta(hours=2),
                'status': 'on_time'
            },
            {
                'flight_number': 'DL205',
                'airline': 'Delta Airlines',
                'origin': 'Atlanta (ATL)',
                'destination': 'Miami (MIA)',
                'scheduled_departure': now + timedelta(hours=1, minutes=30),
                'status': 'delayed',
                'delay_reason': 'Weather conditions',
                'estimated_departure': now + timedelta(hours=2, minutes=15),
                'preds_delay_minutes': 45,
                'preds_confidence': 0.85
            },
            {
                'flight_number': 'UA309',
                'airline': 'United Airlines',
                'origin': 'Chicago (ORD)',
                'destination': 'San Francisco (SFO)',
                'scheduled_departure': now + timedelta(hours=3),
                'status': 'on_time'
            },
            {
                'flight_number': 'SW456',
                'airline': 'Southwest Airlines',
                'origin': 'Dallas (DFW)',
                'destination': 'Phoenix (PHX)',
                'scheduled_departure': now + timedelta(hours=4),
                'status': 'scheduled'
            },
            {
                'flight_number': 'JB789',
                'airline': 'JetBlue Airways',
                'origin': 'Boston (BOS)',
                'destination': 'Seattle (SEA)',
                'scheduled_departure': now + timedelta(hours=5),
                'status': 'cancelled',
                'delay_reason': 'Aircraft maintenance'
            }
        ]
        
        for flight_data in flights_data:
            flight, created = Flight.objects.get_or_create(
                flight_number=flight_data['flight_number'],
                defaults=flight_data
            )
            if created:
                self.stdout.write(f'Created flight: {flight.flight_number}')

    def create_sample_queue_tokens(self):
        """Create 3 sample queue tokens"""
        tokens_data = [
            {
                'service': 'checkin',
                'passenger_name': 'John Smith',
                'token_number': 'C001',
                'estimated_wait_minutes': 15
            },
            {
                'service': 'security',
                'passenger_name': 'Jane Doe',
                'token_number': 'S001',
                'estimated_wait_minutes': 8
            },
            {
                'service': 'immigration',
                'passenger_name': 'Mike Johnson',
                'token_number': 'I001',
                'estimated_wait_minutes': 12
            }
        ]
        
        for token_data in tokens_data:
            token, created = QueueToken.objects.get_or_create(
                service=token_data['service'],
                token_number=token_data['token_number'],
                defaults=token_data
            )
            if created:
                self.stdout.write(f'Created queue token: {token.token_number}')

    def create_sample_baggage(self):
        """Create 3 sample baggage tags"""
        flights = Flight.objects.all()[:3]  # Use first 3 flights
        
        baggage_data = [
            {
                'tag_id': 'BG12345678',
                'passenger_name': 'Alice Brown',
                'status': 'checked_in'
            },
            {
                'tag_id': 'BG87654321',
                'passenger_name': 'Bob Wilson',
                'status': 'loaded'
            },
            {
                'tag_id': 'BG11223344',
                'passenger_name': 'Carol Davis',
                'status': 'in_transit'
            }
        ]
        
        for i, baggage_info in enumerate(baggage_data):
            if i < len(flights):
                baggage, created = Baggage.objects.get_or_create(
                    tag_id=baggage_info['tag_id'],
                    defaults={
                        'flight': flights[i],
                        'passenger_name': baggage_info['passenger_name'],
                        'status': baggage_info['status']
                    }
                )
                if created:
                    self.stdout.write(f'Created baggage: {baggage.tag_id}')

    def create_sample_parking_slots(self):
        """Create 10 sample parking slots"""
        slots_data = [
            {'slot_code': 'A001', 'occupied': True, 'vehicle_plate': 'ABC123'},
            {'slot_code': 'A002', 'occupied': False},
            {'slot_code': 'A003', 'occupied': True, 'vehicle_plate': 'DEF456'},
            {'slot_code': 'A004', 'occupied': False},
            {'slot_code': 'A005', 'occupied': False},
            {'slot_code': 'B001', 'occupied': True, 'vehicle_plate': 'GHI789'},
            {'slot_code': 'B002', 'occupied': False},
            {'slot_code': 'B003', 'occupied': False},
            {'slot_code': 'C001', 'occupied': True, 'vehicle_plate': 'JKL012'},
            {'slot_code': 'C002', 'occupied': False},
        ]
        
        for slot_data in slots_data:
            slot, created = ParkingSlot.objects.get_or_create(
                slot_code=slot_data['slot_code'],
                defaults=slot_data
            )
            if created:
                self.stdout.write(f'Created parking slot: {slot.slot_code}')

    def create_sample_incidents(self):
        """Create 2 sample incidents"""
        incidents_data = [
            {
                'incident_type': 'medical',
                'description': 'Passenger experienced chest pain in Terminal A',
                'location': 'Terminal A - Gate 15',
                'opened_by': 'Security Officer Smith',
                'status': 'in_progress'
            },
            {
                'incident_type': 'technical',
                'description': 'Baggage carousel malfunction in Terminal B',
                'location': 'Terminal B - Baggage Claim 3',
                'opened_by': 'Maintenance Staff Johnson',
                'status': 'open'
            }
        ]
        
        for incident_data in incidents_data:
            incident = Incident.objects.create(**incident_data)
            self.stdout.write(f'Created incident: {incident.incident_type} at {incident.location}')
