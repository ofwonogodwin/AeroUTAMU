'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Flight } from '@/types';
import { flightAPI } from '@/lib/api';
import { connectToFlights } from '@/lib/websocket';
import FlightCard from '@/components/FlightCard';

export default function StaffFlightDetail() {
  const params = useParams();
  const router = useRouter();
  const flightId = params.id as string;
  
  const [flight, setFlight] = useState<Flight | null>(null);
  const [loading, setLoading] = useState(true);
  const [predicting, setPredicting] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [statusUpdate, setStatusUpdate] = useState({
    status: '',
    delay_reason: '',
    estimated_departure: ''
  });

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

  useEffect(() => {
    if (flight) {
      setStatusUpdate({
        status: flight.status,
        delay_reason: flight.delay_reason || '',
        estimated_departure: flight.estimated_departure || ''
      });
    }
  }, [flight]);

  const loadFlight = async (id: number) => {
    try {
      const response = await flightAPI.getById(id);
      setFlight(response.data);
    } catch (error) {
      console.error('Error loading flight:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePredictDelay = async () => {
    if (!flight) return;
    
    setPredicting(true);
    try {
      const response = await flightAPI.predictDelay({
        flight_id: flight.id,
        weather_factor: Math.random() * 2, // Random factors for demo
        traffic_factor: Math.random() * 2
      });
      
      alert(`Delay Prediction: ${response.data.predicted_delay_minutes} minutes (${Math.round(response.data.confidence * 100)}% confidence)`);
      
      // Reload flight to get updated prediction
      await loadFlight(flight.id);
    } catch (error) {
      console.error('Error predicting delay:', error);
      alert('Failed to predict delay. Please try again.');
    } finally {
      setPredicting(false);
    }
  };

  const handleStatusUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!flight) return;
    
    setUpdating(true);
    try {
      const updateData: any = {
        status: statusUpdate.status,
      };
      
      if (statusUpdate.delay_reason) {
        updateData.delay_reason = statusUpdate.delay_reason;
      }
      
      if (statusUpdate.estimated_departure) {
        updateData.estimated_departure = statusUpdate.estimated_departure;
      }

      await flightAPI.updateStatus(flight.id, updateData);
      alert('Flight status updated successfully!');
    } catch (error) {
      console.error('Error updating flight status:', error);
      alert('Failed to update flight status. Please try again.');
    } finally {
      setUpdating(false);
    }
  };

  const formatDateTimeLocal = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toISOString().slice(0, 16);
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

  if (!flight) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">❌</div>
          <h2 className="text-2xl font-bold text-gray-600 mb-2">Flight Not Found</h2>
          <button 
            onClick={() => router.push('/staff/dashboard')}
            className="btn-primary"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="mb-6">
        <button 
          onClick={() => router.back()}
          className="text-primary hover:text-secondary transition-colors mb-4 flex items-center gap-2"
        >
          ← Back to Dashboard
        </button>
        <h1 className="text-4xl font-bold text-primary mb-2">Flight Management</h1>
        <p className="text-gray-600">Manage flight status, predict delays, and send alerts</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Flight Details */}
        <div>
          <h2 className="text-2xl font-bold text-primary mb-4">Flight Information</h2>
          <FlightCard flight={flight} showDetails={true} />
          
          {/* Delay Prediction */}
          <div className="card mt-6">
            <h3 className="text-xl font-bold text-primary mb-4">Delay Prediction</h3>
            {flight.preds_delay_minutes > 0 && (
              <div className="bg-warning/10 border border-warning/20 rounded-lg p-4 mb-4">
                <p className="font-semibold text-warning">Current Prediction</p>
                <p className="text-sm">
                  {flight.preds_delay_minutes} minutes delay 
                  (Confidence: {Math.round(flight.preds_confidence * 100)}%)
                </p>
              </div>
            )}
            <button
              onClick={handlePredictDelay}
              disabled={predicting}
              className="btn-secondary disabled:opacity-50"
            >
              {predicting ? 'Predicting...' : 'Run Delay Prediction'}
            </button>
          </div>
        </div>

        {/* Status Update Form */}
        <div>
          <h2 className="text-2xl font-bold text-primary mb-4">Update Flight Status</h2>
          
          <form onSubmit={handleStatusUpdate} className="card">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Flight Status
                </label>
                <select
                  value={statusUpdate.status}
                  onChange={(e) => setStatusUpdate(prev => ({ ...prev, status: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                >
                  <option value="scheduled">Scheduled</option>
                  <option value="on_time">On Time</option>
                  <option value="delayed">Delayed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              {statusUpdate.status === 'delayed' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Delay Reason
                    </label>
                    <textarea
                      value={statusUpdate.delay_reason}
                      onChange={(e) => setStatusUpdate(prev => ({ ...prev, delay_reason: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                      rows={3}
                      placeholder="Enter reason for delay..."
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Estimated Departure
                    </label>
                    <input
                      type="datetime-local"
                      value={formatDateTimeLocal(statusUpdate.estimated_departure)}
                      onChange={(e) => setStatusUpdate(prev => ({ 
                        ...prev, 
                        estimated_departure: e.target.value ? new Date(e.target.value).toISOString() : ''
                      }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    />
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={updating}
                className="w-full btn-primary disabled:opacity-50"
              >
                {updating ? 'Updating...' : 'Update Status & Send Alert'}
              </button>
            </div>
          </form>

          {/* Quick Actions */}
          <div className="card mt-6">
            <h3 className="text-xl font-bold text-primary mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <button
                onClick={() => {
                  const message = prompt('Enter announcement message:');
                  if (message) {
                    alert(`Announcement sent: "${message}"`);
                  }
                }}
                className="w-full btn-secondary text-left"
              >
                📢 Send Announcement
              </button>
              
              <button
                onClick={() => {
                  if (confirm('Mark this flight as boarding?')) {
                    setStatusUpdate(prev => ({ ...prev, status: 'on_time' }));
                  }
                }}
                className="w-full btn-success text-left"
              >
                🎫 Start Boarding
              </button>
              
              <button
                onClick={() => {
                  const gate = prompt('Enter gate number:');
                  if (gate) {
                    alert(`Gate ${gate} assigned to ${flight.flight_number}`);
                  }
                }}
                className="w-full bg-teal text-white px-4 py-2 rounded-lg hover:opacity-90 transition-opacity text-left"
              >
                🚪 Assign Gate
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-100 rounded-lg">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-sm text-green-700">Real-time updates enabled</span>
        </div>
      </div>
    </div>
  );
}