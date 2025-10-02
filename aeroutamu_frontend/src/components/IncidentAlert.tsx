import { Incident } from '@/types';
import { format } from 'date-fns';

interface IncidentAlertProps {
  incident: Incident;
  onStatusUpdate?: (id: number, status: string) => void;
  isStaffView?: boolean;
}

export default function IncidentAlert({ incident, onStatusUpdate, isStaffView = false }: IncidentAlertProps) {
  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'medical':
        return '🏥';
      case 'security':
        return '🚨';
      case 'weather':
        return '🌤️';
      case 'technical':
        return '🔧';
      default:
        return '⚠️';
    }
  };

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'resolved':
        return 'status-on-time';
      case 'in_progress':
        return 'status-delayed';
      case 'open':
        return 'status-cancelled';
      default:
        return 'status-scheduled';
    }
  };

  const getUrgencyClass = (type: string, status: string) => {
    if (status === 'resolved') return 'border-success';
    
    switch (type) {
      case 'medical':
      case 'security':
        return 'border-danger';
      case 'weather':
        return 'border-warning';
      default:
        return 'border-secondary';
    }
  };

  const formatDateTime = (dateString: string) => {
    try {
      return format(new Date(dateString), 'MMM dd, HH:mm');
    } catch {
      return dateString;
    }
  };

  return (
    <div className={`card border-l-4 ${getUrgencyClass(incident.incident_type, incident.status)}`}>
      <div className="flex justify-between items-start mb-3">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{getTypeIcon(incident.incident_type)}</span>
          <div>
            <h3 className="font-bold text-primary capitalize">
              {incident.incident_type} Incident
            </h3>
            <p className="text-sm text-gray-500">
              {incident.location} • {formatDateTime(incident.created_at)}
            </p>
          </div>
        </div>
        <span className={getStatusClass(incident.status)}>
          {incident.status.replace('_', ' ').toUpperCase()}
        </span>
      </div>

      <p className="text-gray-700 mb-3">{incident.description}</p>

      <div className="flex justify-between items-center text-sm text-gray-500 mb-3">
        <span>Opened by: {incident.opened_by}</span>
        {incident.resolved_at && (
          <span>Resolved: {formatDateTime(incident.resolved_at)}</span>
        )}
      </div>

      {isStaffView && onStatusUpdate && incident.status !== 'resolved' && (
        <div className="flex gap-2">
          {incident.status === 'open' && (
            <button
              onClick={() => onStatusUpdate(incident.id, 'in_progress')}
              className="btn-warning text-sm px-3 py-1"
            >
              Start Working
            </button>
          )}
          {incident.status === 'in_progress' && (
            <button
              onClick={() => onStatusUpdate(incident.id, 'resolved')}
              className="btn-success text-sm px-3 py-1"
            >
              Mark Resolved
            </button>
          )}
        </div>
      )}

      {!isStaffView && incident.status === 'open' && (
        <div className="mt-3 p-3 bg-warning/10 border border-warning/20 rounded">
          <p className="text-sm text-warning-dark">
            <strong>Notice:</strong> This incident is being addressed by our staff. 
            Please follow any instructions from airport personnel.
          </p>
        </div>
      )}
    </div>
  );
}