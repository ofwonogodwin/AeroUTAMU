'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function BaggagePage() {
  const [tagId, setTagId] = useState('');
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (tagId.trim()) {
      router.push(`/public/baggage/${tagId.trim()}`);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-8 text-center">
        <h1 className="text-4xl font-bold text-primary mb-4">Baggage Tracking</h1>
        <p className="text-gray-600 mb-6">Track your baggage in real-time</p>
        
        {/* Search Form */}
        <form onSubmit={handleSearch} className="max-w-md mx-auto mb-8">
          <div className="flex gap-2">
            <input
              type="text"
              value={tagId}
              onChange={(e) => setTagId(e.target.value)}
              placeholder="Enter baggage tag ID (e.g., BG12345678)"
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
            <button
              type="submit"
              className="btn-primary"
            >
              Track
            </button>
          </div>
        </form>
      </div>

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
    </div>
  );
}