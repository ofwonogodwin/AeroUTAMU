export interface Flight {
  id: number;
  flight_number: string;
  airline: string;
  origin: string;
  destination: string;
  scheduled_departure: string;
  estimated_departure?: string;
  actual_departure?: string;
  status: 'scheduled' | 'on_time' | 'delayed' | 'cancelled';
  delay_reason?: string;
  preds_delay_minutes: number;
  preds_confidence: number;
  created_at: string;
  updated_at: string;
}

export interface QueueToken {
  id: number;
  service: 'checkin' | 'security' | 'immigration';
  token_number: string;
  passenger_name: string;
  created_at: string;
  served: boolean;
  counter_assigned?: string;
  estimated_wait_minutes: number;
}

export interface QueueStatus {
  service: string;
  total_waiting: number;
  currently_serving: string;
  average_wait_time: number;
}

export interface Baggage {
  id: number;
  tag_id: string;
  flight: number;
  flight_number?: string;
  passenger_name: string;
  status: 'checked_in' | 'loaded' | 'in_transit' | 'arrived' | 'missing';
  last_updated: string;
  created_at: string;
  qr_code?: string;
  qr_code_image?: string;
}

export interface Incident {
  id: number;
  incident_type: 'medical' | 'security' | 'weather' | 'technical';
  description: string;
  location: string;
  opened_by: string;
  status: 'open' | 'in_progress' | 'resolved';
  created_at: string;
  updated_at: string;
  resolved_at?: string;
}

export interface ParkingSlot {
  id: number;
  slot_code: string;
  occupied: boolean;
  vehicle_plate?: string;
  occupied_since?: string;
  updated_at: string;
}

export interface WebSocketMessage {
  type: string;
  [key: string]: any;
}