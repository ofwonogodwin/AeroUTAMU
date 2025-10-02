'use client';

import { useState, useEffect } from 'react';
import { QueueStatus, QueueToken } from '@/types';
import { queueAPI } from '@/lib/api';
import { connectToQueue } from '@/lib/websocket';
import QueueBoard from '@/components/QueueBoard';

export default function QueuePage() {
  const [queueStatus, setQueueStatus] = useState<QueueStatus[]>([]);
  const [myTokens, setMyTokens] = useState<QueueToken[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadQueueStatus();
    loadMyTokens();
    
    // Connect to WebSocket for real-time updates
    const ws = connectToQueue((data) => {
      if (data.type === 'queue_update') {
        loadQueueStatus();
      } else if (data.type === 'token_served') {
        loadMyTokens();
        loadQueueStatus();
      }
    });

    return () => {
      ws?.close();
    };
  }, []);

  const loadQueueStatus = async () => {
    try {
      const response = await queueAPI.getStatus();
      setQueueStatus(response.data);
    } catch (error) {
      console.error('Error loading queue status:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadMyTokens = () => {
    // Load tokens from localStorage (in a real app, this would be user-based)
    const savedTokens = localStorage.getItem('myTokens');
    if (savedTokens) {
      setMyTokens(JSON.parse(savedTokens));
    }
  };

  const saveTokenToLocal = (token: QueueToken) => {
    const savedTokens = localStorage.getItem('myTokens');
    const tokens = savedTokens ? JSON.parse(savedTokens) : [];
    tokens.push(token);
    localStorage.setItem('myTokens', JSON.stringify(tokens));
    setMyTokens(tokens);
  };

  const handleRequestToken = async (service: string, passengerName: string) => {
    try {
      const response = await queueAPI.createToken({
        service,
        passenger_name: passengerName
      });
      
      saveTokenToLocal(response.data);
      
      alert(`Token ${response.data.token_number} created! Estimated wait time: ${response.data.estimated_wait_minutes} minutes.`);
    } catch (error) {
      console.error('Error creating token:', error);
      alert('Failed to create token. Please try again.');
    }
  };

  const getServiceDisplayName = (service: string) => {
    const names = {
      checkin: 'Check-in',
      security: 'Security',
      immigration: 'Immigration'
    };
    return names[service as keyof typeof names] || service;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Loading queue information...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-primary mb-4">Queue Management</h1>
        <p className="text-gray-600 mb-6">Get your queue token and track waiting times</p>
      </div>

      {/* My Tokens */}
      {myTokens.length > 0 && (
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-primary mb-4">My Tokens</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {myTokens.filter(token => !token.served).map((token) => (
              <div key={token.id} className="card border-l-4 border-secondary">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-bold text-lg">{token.token_number}</h3>
                    <p className="text-gray-600">{getServiceDisplayName(token.service)}</p>
                  </div>
                  <span className="bg-secondary text-white px-2 py-1 rounded text-sm">
                    Active
                  </span>
                </div>
                
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Passenger:</span>
                    <span className="font-medium">{token.passenger_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Estimated Wait:</span>
                    <span className="font-medium">{token.estimated_wait_minutes} min</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Created:</span>
                    <span className="font-medium">
                      {new Date(token.created_at).toLocaleTimeString()}
                    </span>
                  </div>
                  {token.counter_assigned && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">Counter:</span>
                      <span className="font-medium">{token.counter_assigned}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Queue Status Board */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-primary mb-4">Current Queue Status</h2>
        <QueueBoard 
          queueStatus={queueStatus} 
          onRequestToken={handleRequestToken}
        />
      </div>

      {/* Information */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <h3 className="text-lg font-bold text-primary mb-3">📋 Check-in</h3>
          <p className="text-sm text-gray-600 mb-4">
            Complete your flight check-in process and get your boarding pass.
          </p>
          <ul className="text-xs text-gray-500 space-y-1">
            <li>• Have your booking reference ready</li>
            <li>• Bring valid ID/passport</li>
            <li>• Arrive 2 hours before international flights</li>
          </ul>
        </div>

        <div className="card">
          <h3 className="text-lg font-bold text-primary mb-3">🔒 Security</h3>
          <p className="text-sm text-gray-600 mb-4">
            Security screening checkpoint for all passengers.
          </p>
          <ul className="text-xs text-gray-500 space-y-1">
            <li>• Remove laptops and liquids</li>
            <li>• Have boarding pass ready</li>
            <li>• Follow security officer instructions</li>
          </ul>
        </div>

        <div className="card">
          <h3 className="text-lg font-bold text-primary mb-3">🛂 Immigration</h3>
          <p className="text-sm text-gray-600 mb-4">
            Immigration control for international departures.
          </p>
          <ul className="text-xs text-gray-500 space-y-1">
            <li>• Valid passport required</li>
            <li>• Have boarding pass ready</li>
            <li>• International flights only</li>
          </ul>
        </div>
      </div>

      <div className="mt-8 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-100 rounded-lg">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-sm text-green-700">Queue times update automatically</span>
        </div>
      </div>
    </div>
  );
}