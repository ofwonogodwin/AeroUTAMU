'use client';

import { useState, useEffect } from 'react';
import { Flight } from '@/types';
import { flightAPI } from '@/lib/api';
import { connectToFlights } from '@/lib/websocket';
import FlightCard from '@/components/FlightCard';
import { useRouter } from 'next/navigation';

export default function FlightBoard() {
  const [flights, setFlights] = useState<Flight[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const router = useRouter();

  useEffect(() => {
    loadFlights();
    
    // Connect to WebSocket for real-time updates
    const ws = connectToFlights((data) => {
      if (data.type === 'flight_update') {
        setFlights(prev => prev.map(flight => 
          flight.id === data.flight.id ? data.flight : flight
        ));
      }
    });

    return () => {
      ws?.close();
    };
  }, []);

  const loadFlights = async () => {
    try {
      const response = await flightAPI.getAll();
      setFlights(response.data);
    } catch (error) {
      console.error('Error loading flights:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredFlights = flights.filter(flight => {
    if (filter === 'all') return true;
    return flight.status === filter;
  });

  const handleFlightClick = (flight: Flight) => {
    router.push(`/public/flight/${flight.id}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Loading flight information...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-primary mb-4">Flight Board</h1>
        <p className="text-gray-600 mb-6">Real-time flight departure information</p>
        
        <div className="flex flex-wrap gap-2 mb-6">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              filter === 'all' ? 'btn-primary' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            All Flights ({flights.length})
          </button>
          <button
            onClick={() => setFilter('on_time')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              filter === 'on_time' ? 'btn-success' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            On Time ({flights.filter(f => f.status === 'on_time').length})
          </button>
          <button
            onClick={() => setFilter('delayed')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              filter === 'delayed' ? 'btn-warning' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Delayed ({flights.filter(f => f.status === 'delayed').length})
          </button>
          <button
            onClick={() => setFilter('cancelled')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              filter === 'cancelled' ? 'btn-danger' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Cancelled ({flights.filter(f => f.status === 'cancelled').length})
          </button>
        </div>
      </div>

      {filteredFlights.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">✈️</div>
          <h2 className="text-2xl font-bold text-gray-600 mb-2">No flights found</h2>
          <p className="text-gray-500">
            {filter === 'all' 
              ? 'No flights are currently scheduled.'
              : `No flights with ${filter.replace('_', ' ')} status.`
            }
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredFlights.map((flight) => (
            <FlightCard
              key={flight.id}
              flight={flight}
              onClick={() => handleFlightClick(flight)}
            />
          ))}
        </div>
      )}

      <div className="mt-8 text-center text-sm text-gray-500">
        <p>Flight information updates automatically. Last updated: {new Date().toLocaleTimeString()}</p>
      </div>
    </div>
  );
}