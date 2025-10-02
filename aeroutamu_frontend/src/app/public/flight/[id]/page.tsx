'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Flight } from '@/types';
import { flightAPI } from '@/lib/api';
import { connectToFlights } from '@/lib/websocket';
import FlightCard from '@/components/FlightCard';

export default function FlightDetail() {
  const params = useParams();
  const router = useRouter();
  const flightId = params.id as string;
  const [flight, setFlight] = useState<Flight | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (flightId) {
      loadFlight(parseInt(flightId));
      
      // Connect to WebSocket for real-time updates
      const ws = connectToFlights((data) => {
        if (data.type === 'flight_update' && data.flight.id === parseInt(flightId)) {
          setFlight(data.flight);
        }
      });

      return () => {
        ws?.close();
      };
    }
  }, [flightId]);

  const loadFlight = async (id: number) => {
    try {
      const response = await flightAPI.getById(id);
      setFlight(response.data);
    } catch (error) {
      console.error('Error loading flight:', error);
      setError('Flight not found');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Loading flight details...</p>
        </div>
      </div>
    );
  }

  if (error || !flight) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">❌</div>
          <h2 className="text-2xl font-bold text-gray-600 mb-2">Flight Not Found</h2>
          <p className="text-gray-500 mb-6">The requested flight could not be found.</p>
          <button 
            onClick={() => router.push('/public/board')}
            className="btn-primary"
          >
            Back to Flight Board
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-6">
        <button 
          onClick={() => router.back()}
          className="text-primary hover:text-secondary transition-colors mb-4 flex items-center gap-2"
        >
          ← Back to Flight Board
        </button>
        <h1 className="text-4xl font-bold text-primary mb-2">Flight Details</h1>
        <p className="text-gray-600">Real-time flight information and updates</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <FlightCard flight={flight} showDetails={true} />
        </div>

        <div className="space-y-6">
          {/* Flight Status Timeline */}
          <div className="card">
            <h3 className="text-xl font-bold text-primary mb-4">Flight Status</h3>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className={`w-4 h-4 rounded-full ${
                  flight.status !== 'scheduled' ? 'bg-success' : 'bg-gray-300'
                }`}></div>
                <div>
                  <p className="font-medium">Scheduled</p>
                  <p className="text-sm text-gray-500">Flight scheduled for departure</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className={`w-4 h-4 rounded-full ${
                  flight.status === 'on_time' || flight.status === 'delayed' ? 'bg-success' : 'bg-gray-300'
                }`}></div>
                <div>
                  <p className="font-medium">Ready for Boarding</p>
                  <p className="text-sm text-gray-500">
                    {flight.status === 'on_time' ? 'On time' : 
                     flight.status === 'delayed' ? 'Delayed' : 'Pending'}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className={`w-4 h-4 rounded-full ${
                  flight.actual_departure ? 'bg-success' : 'bg-gray-300'
                }`}></div>
                <div>
                  <p className="font-medium">Departed</p>
                  <p className="text-sm text-gray-500">
                    {flight.actual_departure ? 'Departed successfully' : 'Not yet departed'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Notifications */}
          {flight.delay_reason && (
            <div className="card border-l-4 border-warning">
              <h3 className="text-lg font-bold text-warning mb-2">⚠️ Delay Notice</h3>
              <p className="text-gray-700">{flight.delay_reason}</p>
              {flight.preds_delay_minutes > 0 && (
                <p className="text-sm text-gray-500 mt-2">
                  Estimated additional delay: {flight.preds_delay_minutes} minutes
                </p>
              )}
            </div>
          )}

          {flight.status === 'cancelled' && (
            <div className="card border-l-4 border-danger">
              <h3 className="text-lg font-bold text-danger mb-2">❌ Flight Cancelled</h3>
              <p className="text-gray-700">
                This flight has been cancelled. Please contact your airline for rebooking options.
              </p>
            </div>
          )}

          {/* Passenger Information */}
          <div className="card">
            <h3 className="text-xl font-bold text-primary mb-4">Passenger Information</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Boarding Time:</span>
                <span className="font-medium">
                  {flight.estimated_departure ? 
                    new Date(new Date(flight.estimated_departure).getTime() - 30 * 60000).toLocaleTimeString() : 
                    new Date(new Date(flight.scheduled_departure).getTime() - 30 * 60000).toLocaleTimeString()
                  }
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Gate:</span>
                <span className="font-medium">A{Math.floor(Math.random() * 20) + 1}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Terminal:</span>
                <span className="font-medium">Terminal 1</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Aircraft:</span>
                <span className="font-medium">Boeing 737-800</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-100 rounded-lg">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-sm text-green-700">Live updates enabled</span>
        </div>
      </div>
    </div>
  );
}