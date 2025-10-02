import { QueueStatus, QueueToken } from '@/types';

interface QueueBoardProps {
  queueStatus: QueueStatus[];
  onRequestToken?: (service: string, passengerName: string) => void;
}

export default function QueueBoard({ queueStatus, onRequestToken }: QueueBoardProps) {
  const getServiceDisplayName = (service: string) => {
    const names = {
      checkin: 'Check-in',
      security: 'Security',
      immigration: 'Immigration'
    };
    return names[service as keyof typeof names] || service;
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {queueStatus.map((status) => (
        <div key={status.service} className="card">
          <div className="text-center mb-4">
            <h3 className="text-xl font-bold text-primary mb-2">
              {getServiceDisplayName(status.service)}
            </h3>
            
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-500">Waiting</p>
                <p className="text-2xl font-bold text-secondary">
                  {status.total_waiting}
                </p>
              </div>
              <div>
                <p className="text-gray-500">Avg Wait</p>
                <p className="text-2xl font-bold text-teal">
                  {status.average_wait_time}m
                </p>
              </div>
            </div>
          </div>

          {status.currently_serving && (
            <div className="bg-success/10 border border-success/20 rounded-lg p-3 mb-4">
              <p className="text-sm text-gray-600">Now Serving</p>
              <p className="font-bold text-success">{status.currently_serving}</p>
            </div>
          )}

          {onRequestToken && (
            <button
              onClick={() => {
                const name = prompt('Enter your name:');
                if (name) {
                  onRequestToken(status.service, name);
                }
              }}
              className="btn-primary w-full"
            >
              Get Token
            </button>
          )}
        </div>
      ))}
    </div>
  );
}