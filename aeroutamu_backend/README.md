# Aero UTAMU Backend

A modern Django-based backend for airport management system featuring real-time updates via WebSockets.

## Features

- **Flight Management**: Track flights, predict delays, update statuses
- **Queue Management**: Digital queue system for check-in, security, and immigration
- **Baggage Tracking**: Real-time baggage tracking with QR codes
- **Incident Management**: Report and track airport incidents
- **Parking Management**: Monitor parking slot availability
- **Real-time Updates**: WebSocket integration for live updates
- **REST API**: Comprehensive API endpoints for all operations

## Technology Stack

- **Framework**: Django 4.2.0
- **API**: Django REST Framework 3.14.0
- **WebSockets**: Django Channels 4.0.0
- **Database**: SQLite (default) / PostgreSQL (production)
- **Caching**: Redis (for Channels)
- **QR Codes**: qrcode library
- **CORS**: django-cors-headers

## Quick Start

### Prerequisites

- Python 3.12+
- Redis server (for WebSockets)

### Installation

1. **Clone and navigate to backend**:
   ```bash
   cd aeroutamu_backend
   ```

2. **Create and activate virtual environment**:
   ```bash
   python -m venv .venv
   source .venv/bin/activate  # On Windows: .venv\Scripts\activate
   ```

3. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Run migrations**:
   ```bash
   python manage.py migrate
   ```

5. **Load sample data**:
   ```bash
   python manage.py seed_data
   ```

6. **Start Redis server** (in separate terminal):
   ```bash
   redis-server
   ```

7. **Start Django development server**:
   ```bash
   python manage.py runserver
   ```

The backend API will be available at `http://localhost:8000/`

## API Endpoints

### Flights
- `GET /api/flights/` - List all flights
- `GET /api/flights/{id}/` - Get flight details
- `PATCH /api/flights/{id}/update_status/` - Update flight status
- `POST /api/predict/` - Predict flight delay

### Queue Management
- `GET /api/queue/tokens/` - List queue tokens
- `POST /api/queue/tokens/` - Create new queue token
- `GET /api/queue/tokens/status/` - Get queue status
- `PATCH /api/queue/tokens/{id}/serve/` - Mark token as served

### Baggage Tracking
- `POST /api/baggage/checkin/` - Check-in baggage
- `GET /api/baggage/{tag_id}/status/` - Get baggage status
- `PATCH /api/baggage/{tag_id}/update_status/` - Update baggage status

### Incidents
- `GET /api/incidents/` - List incidents
- `POST /api/incidents/` - Create new incident
- `PATCH /api/incidents/{id}/update_status/` - Update incident status

### Parking
- `GET /api/parking/slots/` - List parking slots
- `GET /api/parking/slots/available/` - Get available slots
- `PATCH /api/parking/slots/{id}/` - Update slot status

## WebSocket Endpoints

- `ws://localhost:8000/ws/flights/` - Flight updates
- `ws://localhost:8000/ws/queue/` - Queue updates
- `ws://localhost:8000/ws/baggage/` - Baggage updates
- `ws://localhost:8000/ws/incidents/` - Incident updates
- `ws://localhost:8000/ws/parking/` - Parking updates

## Models

### Flight
- `flight_number`: Unique flight identifier
- `airline`: Airline name
- `origin/destination`: Airport codes
- `scheduled_departure`: Original departure time
- `estimated_departure`: Updated departure time
- `actual_departure`: Actual departure time
- `status`: scheduled/on_time/delayed/cancelled
- `delay_reason`: Reason for delay
- `preds_delay_minutes`: Predicted delay
- `preds_confidence`: Prediction confidence

### QueueToken
- `service`: checkin/security/immigration
- `token_number`: Unique token (e.g., C001, S002)
- `passenger_name`: Passenger name
- `served`: Boolean status
- `counter_assigned`: Assigned counter
- `estimated_wait_minutes`: Estimated wait time

### Baggage
- `tag_id`: Unique baggage tag (e.g., BG12345678)
- `flight`: Foreign key to Flight
- `passenger_name`: Passenger name
- `status`: checked_in/loaded/in_transit/arrived/missing
- `qr_code`: Base64 encoded QR code

### Incident
- `incident_type`: medical/security/weather/technical
- `description`: Incident description
- `location`: Incident location
- `opened_by`: Staff member name
- `status`: open/in_progress/resolved

### ParkingSlot
- `slot_code`: Unique slot identifier
- `occupied`: Boolean status
- `vehicle_plate`: License plate
- `occupied_since`: Timestamp

## Configuration

### Environment Variables

Create a `.env` file:

```env
DEBUG=True
SECRET_KEY=your-secret-key-here
ALLOWED_HOSTS=localhost,127.0.0.1
CORS_ALLOWED_ORIGINS=http://localhost:3000

# Database (optional - uses SQLite by default)
DATABASE_URL=postgresql://user:password@localhost:5432/aeroutamu

# Redis (for Channels)
REDIS_URL=redis://localhost:6379/0
```

## Management Commands

### Seed Data
```bash
python manage.py seed_data
```
Creates sample data:
- 5 flights with different statuses
- 3 queue tokens across services
- 3 baggage items
- 2 parking slots

## Development

### Adding New Apps
```bash
python manage.py startapp new_app_name
```

### Database Migrations
```bash
python manage.py makemigrations
python manage.py migrate
```

### Admin Interface
Create superuser:
```bash
python manage.py createsuperuser
```
Access admin at: `http://localhost:8000/admin/`

## Testing WebSockets

Use a WebSocket client to test real-time updates:

```javascript
const ws = new WebSocket('ws://localhost:8000/ws/flights/');
ws.onmessage = function(event) {
    const data = JSON.parse(event.data);
    console.log('Flight update:', data);
};
```

## Production Deployment

1. **Set DEBUG=False** in settings
2. **Configure PostgreSQL** database
3. **Set up Redis** for production
4. **Configure CORS** for frontend domain
5. **Use Daphne** for ASGI deployment:
   ```bash
   daphne -b 0.0.0.0 -p 8000 aeroutamu_backend.asgi:application
   ```

## Troubleshooting

### Common Issues

1. **WebSocket connection failed**:
   - Ensure Redis is running
   - Check CORS settings

2. **QR code generation errors**:
   - Install Pillow: `pip install Pillow`

3. **Migration errors**:
   - Delete migrations and remake: `python manage.py makemigrations --empty appname`

### Logs

Check Django logs for debugging:
```bash
python manage.py runserver --verbosity=2
```

## Contributing

1. Follow Django best practices
2. Add tests for new features
3. Update API documentation
4. Test WebSocket functionality

## License

This project is licensed under the MIT License.