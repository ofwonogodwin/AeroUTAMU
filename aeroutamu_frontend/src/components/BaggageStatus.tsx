import { Baggage } from '@/types';
import { format } from 'date-fns';

interface BaggageStatusProps {
  baggage: Baggage;
  showQR?: boolean;
}

export default function BaggageStatus({ baggage, showQR = false }: BaggageStatusProps) {
  const getStatusClass = (status: string) => {
    switch (status) {
      case 'arrived':
        return 'status-on-time';
      case 'in_transit':
      case 'loaded':
        return 'status-delayed';
      case 'missing':
        return 'status-cancelled';
      default:
        return 'status-scheduled';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'checked_in':
        return '📋';
      case 'loaded':
        return '✈️';
      case 'in_transit':
        return '🚚';
      case 'arrived':
        return '✅';
      case 'missing':
        return '❌';
      default:
        return '📦';
    }
  };

  const formatDateTime = (dateString: string) => {
    try {
      return format(new Date(dateString), 'MMM dd, yyyy HH:mm');
    } catch {
      return dateString;
    }
  };

  return (
    <div className="card max-w-md mx-auto">
      <div className="text-center mb-6">
        <div className="text-4xl mb-2">{getStatusIcon(baggage.status)}</div>
        <h2 className="text-2xl font-bold text-primary mb-1">
          {baggage.tag_id}
        </h2>
        <p className="text-gray-600">{baggage.passenger_name}</p>
        {baggage.flight_number && (
          <p className="text-sm text-gray-500">Flight: {baggage.flight_number}</p>
        )}
      </div>

      <div className="flex justify-center mb-4">
        <span className={getStatusClass(baggage.status)}>
          {baggage.status.replace('_', ' ').toUpperCase()}
        </span>
      </div>

      <div className="space-y-3">
        <div className="flex justify-between">
          <span className="text-gray-500">Checked In:</span>
          <span className="font-medium">
            {formatDateTime(baggage.created_at)}
          </span>
        </div>
        
        <div className="flex justify-between">
          <span className="text-gray-500">Last Update:</span>
          <span className="font-medium">
            {formatDateTime(baggage.last_updated)}
          </span>
        </div>
      </div>

      {showQR && baggage.qr_code_image && (
        <div className="mt-6 text-center">
          <h3 className="text-lg font-semibold mb-3">QR Code</h3>
          <div className="inline-block p-4 bg-white border rounded-lg">
            <img 
              src={baggage.qr_code_image} 
              alt="Baggage QR Code"
              className="w-32 h-32"
            />
          </div>
          <p className="text-xs text-gray-500 mt-2">
            Scan to track your baggage
          </p>
        </div>
      )}

      <div className="mt-6 p-3 bg-gray-50 rounded-lg">
        <h4 className="font-semibold text-sm mb-2">Status Timeline</h4>
        <div className="space-y-1 text-xs text-gray-600">
          <p>✓ Checked In</p>
          {['loaded', 'in_transit', 'arrived'].includes(baggage.status) && (
            <p>✓ Loaded onto Aircraft</p>
          )}
          {['in_transit', 'arrived'].includes(baggage.status) && (
            <p>✓ In Transit</p>
          )}
          {baggage.status === 'arrived' && (
            <p>✓ Arrived at Destination</p>
          )}
          {baggage.status === 'missing' && (
            <p className="text-danger">⚠ Missing - Please contact staff</p>
          )}
        </div>
      </div>
    </div>
  );
}