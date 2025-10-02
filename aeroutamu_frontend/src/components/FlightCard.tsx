import { Flight } from '@/types';
import { format } from 'date-fns';

interface FlightCardProps {
  flight: Flight;
  showDetails?: boolean;
  onClick?: () => void;
}

export default function FlightCard({ flight, showDetails = false, onClick }: FlightCardProps) {
  const getStatusClass = (status: string) => {
    switch (status) {
      case 'on_time':
        return 'status-on-time';
      case 'delayed':
        return 'status-delayed';
      case 'cancelled':
        return 'status-cancelled';
      default:
        return 'status-scheduled';
    }
  };

  const formatTime = (dateString: string) => {
    try {
      return format(new Date(dateString), 'HH:mm');
    } catch {
      return dateString;
    }
  };

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'MMM dd');
    } catch {
      return dateString;
    }
  };

  return (
    <div 
      className={`card cursor-pointer hover:shadow-lg transition-shadow ${onClick ? 'hover:bg-gray-50' : ''}`}
      onClick={onClick}
    >
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-xl font-bold text-primary">{flight.flight_number}</h3>
          <p className="text-gray-600">{flight.airline}</p>
        </div>
        <span className={getStatusClass(flight.status)}>
          {flight.status.replace('_', ' ').toUpperCase()}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <p className="text-sm text-gray-500">From</p>
          <p className="font-semibold">{flight.origin}</p>
        </div>
        <div>
          <p className="text-sm text-gray-500">To</p>
          <p className="font-semibold">{flight.destination}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="text-sm text-gray-500">Scheduled</p>
          <p className="font-semibold">
            {formatTime(flight.scheduled_departure)}
            <span className="text-sm text-gray-500 ml-1">
              {formatDate(flight.scheduled_departure)}
            </span>
          </p>
        </div>
        <div>
          <p className="text-sm text-gray-500">
            {flight.actual_departure ? 'Actual' : 'Estimated'}
          </p>
          <p className="font-semibold">
            {flight.actual_departure 
              ? formatTime(flight.actual_departure)
              : flight.estimated_departure 
                ? formatTime(flight.estimated_departure)
                : '---'
            }
          </p>
        </div>
      </div>

      {showDetails && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          {flight.delay_reason && (
            <div className="mb-2">
              <p className="text-sm text-gray-500">Delay Reason</p>
              <p className="text-sm">{flight.delay_reason}</p>
            </div>
          )}
          
          {flight.preds_delay_minutes > 0 && (
            <div className="flex justify-between text-sm">
              <span>Predicted Delay: {flight.preds_delay_minutes} min</span>
              <span>Confidence: {Math.round(flight.preds_confidence * 100)}%</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}