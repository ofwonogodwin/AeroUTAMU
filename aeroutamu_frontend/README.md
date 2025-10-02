# Aero UTAMU Frontend

A modern Next.js-based frontend for airport management system with real-time updates and responsive design.

## Features

### Public Interface
- **Flight Board**: Real-time flight departure information
- **Flight Details**: Individual flight tracking with live updates
- **Queue System**: Digital queue token requests and status
- **Baggage Tracking**: Track luggage with QR codes or tag IDs

### Staff Interface
- **Dashboard**: Overview of airport operations
- **Flight Management**: Update flight status, predict delays
- **Incident Management**: Report and track incidents
- **Queue Monitoring**: Monitor and manage queues
- **Baggage Check-in**: Process baggage and generate QR codes

### Technical Features
- **Real-time Updates**: WebSocket integration
- **Responsive Design**: Mobile-first approach
- **QR Code Support**: Baggage tracking via QR codes
- **Progressive Enhancement**: Works without JavaScript

## Technology Stack

- **Framework**: Next.js 15.5.4 with App Router
- **Styling**: Tailwind CSS 4.0
- **Language**: TypeScript
- **HTTP Client**: Axios
- **WebSockets**: Native WebSocket API
- **Date Handling**: date-fns
- **Build Tool**: Turbopack

## Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- Backend API running on `http://localhost:8000`

### Installation

1. **Navigate to frontend directory**:
   ```bash
   cd aeroutamu_frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start development server**:
   ```bash
   npm run dev
   ```

4. **Open browser**:
   Navigate to `http://localhost:3000`

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── public/            # Public-facing pages
│   │   ├── board/         # Flight board
│   │   ├── flight/[id]/   # Flight details
│   │   ├── queue/         # Queue management
│   │   └── baggage/       # Baggage tracking
│   └── staff/             # Staff interface
│       ├── dashboard/     # Staff dashboard
│       └── flight/[id]/   # Flight management
├── components/            # Reusable components
│   ├── FlightCard.tsx     # Flight display component
│   ├── QueueBoard.tsx     # Queue status board
│   ├── BaggageStatus.tsx  # Baggage tracking display
│   └── IncidentAlert.tsx  # Incident notification
├── lib/                   # Utilities and services
│   ├── api.ts            # API client configuration
│   └── websocket.ts      # WebSocket service
└── types/                # TypeScript type definitions
    └── index.ts          # Shared interfaces
```

## Environment Variables

Create `.env.local`:

```bash
# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:8000/api
NEXT_PUBLIC_WS_URL=ws://localhost:8000
```

## Scripts

```bash
npm run dev        # Start development server
npm run build      # Build for production
npm run start      # Start production server
npm run lint       # Run ESLint
```

## API Integration

The app connects to the Django backend API at `http://localhost:8000/api` and uses WebSockets for real-time updates.

### Key Features:
- Real-time flight status updates
- Queue token management
- Baggage tracking with QR codes
- Incident reporting and management
- Staff dashboard with operational overview

## Deployment

For production deployment, build the application and deploy to your preferred platform:

```bash
npm run build
npm start
```

## License

This project is licensed under the MIT License.
