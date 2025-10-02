'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Flight, QueueStatus, Incident, ParkingSlot } from '@/types';
import { flightAPI, queueAPI, incidentAPI, parkingAPI } from '@/lib/api';
import { connectToFlights, connectToQueue, connectToIncidents, connectToParking } from '@/lib/websocket';
import FlightCard from '@/components/FlightCard';
import IncidentAlert from '@/components/IncidentAlert';

export default function StaffDashboard() {
  const [flights, setFlights] = useState<Flight[]>([]);
  const [queueStatus, setQueueStatus] = useState<QueueStatus[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [parkingSlots, setParkingSlots] = useState<ParkingSlot[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
    setupWebSocketConnections();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [flightsRes, queueRes, incidentsRes, parkingRes] = await Promise.all([
        flightAPI.getAll(),
        queueAPI.getStatus(),
        incidentAPI.getAll(),
        parkingAPI.getSlots()
      ]);

      setFlights(flightsRes.data.slice(0, 6)); // Show latest 6 flights
      setQueueStatus(queueRes.data);
      setIncidents(incidentsRes.data.filter((i: Incident) => i.status !== 'resolved').slice(0, 5));
      setParkingSlots(parkingRes.data);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const setupWebSocketConnections = () => {
    // Flight updates
    connectToFlights((data) => {
      if (data.type === 'flight_update') {
        setFlights(prev => prev.map(flight => 
          flight.id === data.flight.id ? data.flight : flight
        ));
      }
    });

    // Queue updates
    connectToQueue((data) => {
      if (data.type === 'queue_update' || data.type === 'token_served') {
        loadQueueStatus();
      }
    });

    // Incident updates
    connectToIncidents((data) => {
      if (data.type === 'incident_created') {
        setIncidents(prev => [data.incident, ...prev].slice(0, 5));
      } else if (data.type === 'incident_status_update') {
        setIncidents(prev => prev.map(incident => 
          incident.id === data.incident.id ? data.incident : incident
        ).filter(i => i.status !== 'resolved'));
      }
    });

    // Parking updates
    connectToParking((data) => {
      if (data.type === 'parking_slot_update') {
        setParkingSlots(prev => prev.map(slot => 
          slot.id === data.slot.id ? data.slot : slot
        ));
      }
    });
  };

  const loadQueueStatus = async () => {
    try {
      const response = await queueAPI.getStatus();
      setQueueStatus(response.data);
    } catch (error) {
      console.error('Error loading queue status:', error);
    }
  };

  const handleIncidentStatusUpdate = async (id: number, status: string) => {
    try {
      await incidentAPI.updateStatus(id, { status });
      // The WebSocket will handle the update
    } catch (error) {
      console.error('Error updating incident:', error);
    }
  };

  const getTodayStats = () => {
    const totalFlights = flights.length;
    const delayedFlights = flights.filter(f => f.status === 'delayed').length;
    const totalWaiting = queueStatus.reduce((sum, q) => sum + q.total_waiting, 0);
    const activeIncidents = incidents.filter(i => i.status !== 'resolved').length;
    const occupiedParking = parkingSlots.filter(p => p.occupied).length;
    const totalParking = parkingSlots.length;

    return {
      totalFlights,
      delayedFlights,
      totalWaiting,
      activeIncidents,
      occupiedParking,
      totalParking
    };
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const stats = getTodayStats();

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-primary mb-4">Staff Dashboard</h1>
        <p className="text-gray-600">Real-time airport operations overview</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Flights</p>
              <p className="text-2xl font-bold text-primary">{stats.totalFlights}</p>
            </div>
            <div className="text-3xl">✈️</div>
          </div>
          {stats.delayedFlights > 0 && (
            <p className="text-sm text-warning mt-2">
              {stats.delayedFlights} delayed
            </p>
          )}
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Queue Wait</p>
              <p className="text-2xl font-bold text-secondary">{stats.totalWaiting}</p>
            </div>
            <div className="text-3xl">🎫</div>
          </div>
          <p className="text-sm text-gray-500 mt-2">passengers waiting</p>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Active Incidents</p>
              <p className="text-2xl font-bold text-danger">{stats.activeIncidents}</p>
            </div>
            <div className="text-3xl">🚨</div>
          </div>
          <p className="text-sm text-gray-500 mt-2">require attention</p>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Parking</p>
              <p className="text-2xl font-bold text-teal">
                {stats.occupiedParking}/{stats.totalParking}
              </p>
            </div>
            <div className="text-3xl">🚗</div>
          </div>
          <p className="text-sm text-gray-500 mt-2">slots occupied</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Flights */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-primary">Recent Flights</h2>
            <Link href="/staff/flights" className="text-secondary hover:underline">
              View All →
            </Link>
          </div>
          <div className="space-y-4">
            {flights.slice(0, 3).map((flight) => (
              <FlightCard
                key={flight.id}
                flight={flight}
                onClick={() => window.open(`/staff/flight/${flight.id}`, '_blank')}
              />
            ))}
          </div>
        </div>

        {/* Queue Status */}
        <div>
          <h2 className="text-2xl font-bold text-primary mb-4">Queue Status</h2>
          <div className="space-y-4">
            {queueStatus.map((status) => (
              <div key={status.service} className="card">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-bold capitalize">{status.service.replace('_', ' ')}</h3>
                    <p className="text-sm text-gray-500">
                      {status.total_waiting} waiting • {status.average_wait_time}min avg
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">Currently Serving</p>
                    <p className="font-bold text-secondary">
                      {status.currently_serving || 'None'}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Active Incidents */}
        <div className="lg:col-span-2">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-primary">Active Incidents</h2>
            <Link href="/staff/incidents" className="text-secondary hover:underline">
              View All →
            </Link>
          </div>
          {incidents.length === 0 ? (
            <div className="card text-center py-8">
              <div className="text-4xl mb-2">✅</div>
              <h3 className="text-lg font-bold text-gray-600 mb-2">No Active Incidents</h3>
              <p className="text-gray-500">All incidents have been resolved</p>
            </div>
          ) : (
            <div className="space-y-4">
              {incidents.map((incident) => (
                <IncidentAlert
                  key={incident.id}
                  incident={incident}
                  onStatusUpdate={handleIncidentStatusUpdate}
                  isStaffView={true}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-8">
        <h2 className="text-2xl font-bold text-primary mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Link href="/staff/flight/new" className="card hover:shadow-lg transition-shadow text-center">
            <div className="text-3xl mb-2">✈️</div>
            <p className="font-medium">Add Flight</p>
          </Link>
          
          <Link href="/staff/incidents/new" className="card hover:shadow-lg transition-shadow text-center">
            <div className="text-3xl mb-2">🚨</div>
            <p className="font-medium">Report Incident</p>
          </Link>
          
          <Link href="/staff/baggage" className="card hover:shadow-lg transition-shadow text-center">
            <div className="text-3xl mb-2">🧳</div>
            <p className="font-medium">Baggage Check-in</p>
          </Link>
          
          <Link href="/staff/parking" className="card hover:shadow-lg transition-shadow text-center">
            <div className="text-3xl mb-2">🚗</div>
            <p className="font-medium">Parking Management</p>
          </Link>
        </div>
      </div>

      <div className="mt-8 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-100 rounded-lg">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-sm text-green-700">Dashboard updates in real-time</span>
        </div>
      </div>
    </div>
  );
}