'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { Baggage } from '@/types';
import { baggageAPI } from '@/lib/api';
import { connectToBaggage } from '@/lib/websocket';
import BaggageStatus from '@/components/BaggageStatus';

export default function BaggageTrackingPage() {
  const params = useParams();
  const tagId = params.tag_id as string;
  const [baggage, setBaggage] = useState<Baggage | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTagId, setSearchTagId] = useState('');

  useEffect(() => {
    if (tagId) {
      setSearchTagId(tagId);
      loadBaggage(tagId);
    }
    
    // Connect to WebSocket for real-time updates
    const ws = connectToBaggage((data) => {
      if (data.type === 'baggage_status_update' && 
          baggage && data.baggage.tag_id === baggage.tag_id) {
        setBaggage(data.baggage);
      }
    });

    return () => {
      ws?.close();
    };
  }, [tagId, baggage]);

  const loadBaggage = async (tag: string) => {
    if (!tag.trim()) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const response = await baggageAPI.getStatus(tag.trim());
      setBaggage(response.data);
    } catch (error) {
      console.error('Error loading baggage:', error);
      setError('Baggage not found. Please check your tag ID.');
      setBaggage(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTagId.trim()) {
      window.history.pushState({}, '', `/public/baggage/${searchTagId.trim()}`);
      loadBaggage(searchTagId.trim());
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-8 text-center">
        <h1 className="text-4xl font-bold text-primary mb-4">Baggage Tracking</h1>
        <p className="text-gray-600 mb-6">Track your baggage in real-time</p>
        
        {/* Search Form */}
        <form onSubmit={handleSearch} className="max-w-md mx-auto">
          <div className="flex gap-2">
            <input
              type="text"
              value={searchTagId}
              onChange={(e) => setSearchTagId(e.target.value)}
              placeholder="Enter baggage tag ID (e.g., BG12345678)"
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
            <button
              type="submit"
              disabled={loading}
              className="btn-primary disabled:opacity-50"
            >
              {loading ? 'Searching...' : 'Track'}
            </button>
          </div>
        </form>
      </div>

      {loading && (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Searching for your baggage...</p>
        </div>
      )}

      {error && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🧳</div>
          <h2 className="text-2xl font-bold text-gray-600 mb-2">Baggage Not Found</h2>
          <p className="text-gray-500 mb-6">{error}</p>
          <div className="bg-gray-50 rounded-lg p-4 max-w-md mx-auto">
            <h3 className="font-semibold mb-2">Having trouble?</h3>
            <ul className="text-left text-sm text-gray-600 space-y-1">
              <li>• Check that your tag ID is correct</li>
              <li>• Make sure you've checked in your baggage</li>
              <li>• Contact airline staff if issues persist</li>
            </ul>
          </div>
        </div>
      )}

      {baggage && !loading && (
        <div className="mb-8">
          <BaggageStatus baggage={baggage} showQR={true} />
        </div>
      )}

      {!baggage && !loading && !error && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🧳</div>
          <h2 className="text-2xl font-bold text-gray-600 mb-2">Track Your Baggage</h2>
          <p className="text-gray-500 mb-6">
            Enter your baggage tag ID above to track your luggage in real-time.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto">
            <div className="card">
              <div className="text-3xl mb-3">📱</div>
              <h3 className="font-bold mb-2">Scan QR Code</h3>
              <p className="text-sm text-gray-600">
                Use your phone to scan the QR code on your baggage tag for instant tracking.
              </p>
            </div>
            
            <div className="card">
              <div className="text-3xl mb-3">🔍</div>
              <h3 className="font-bold mb-2">Enter Tag ID</h3>
              <p className="text-sm text-gray-600">
                Manually enter your baggage tag ID (starts with BG followed by 8 digits).
              </p>
            </div>
            
            <div className="card">
              <div className="text-3xl mb-3">🔄</div>
              <h3 className="font-bold mb-2">Real-time Updates</h3>
              <p className="text-sm text-gray-600">
                Get live updates as your baggage moves through the airport system.
              </p>
            </div>
          </div>
        </div>
      )}

      {baggage && (
        <div className="mt-8 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-100 rounded-lg">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm text-green-700">Live tracking enabled</span>
          </div>
        </div>
      )}
    </div>
  );
}