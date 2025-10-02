import Link from "next/link";

export default function Home() {
  return (
    <div className="bg-gradient-to-br from-primary to-secondary min-h-screen flex items-center justify-center">
      <div className="max-w-4xl mx-auto px-4 text-center text-white">
        <div className="mb-8">
          <h1 className="text-6xl font-bold mb-4">Aero UTAMU</h1>
          <p className="text-xl opacity-90 mb-8">
            Modern Airport Management System
          </p>
          <p className="text-lg opacity-80 max-w-2xl mx-auto">
            Streamline flight operations, passenger communication, queue management, 
            baggage tracking, parking coordination, and incident response.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 border border-white/20">
            <h2 className="text-2xl font-bold mb-4">For Passengers</h2>
            <ul className="text-left space-y-2 mb-6">
              <li>• Real-time flight information</li>
              <li>• Queue management system</li>
              <li>• Baggage tracking</li>
              <li>• Incident notifications</li>
            </ul>
            <Link href="/public/board" className="btn-secondary inline-block">
              View Flight Board
            </Link>
          </div>

          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 border border-white/20">
            <h2 className="text-2xl font-bold mb-4">For Staff</h2>
            <ul className="text-left space-y-2 mb-6">
              <li>• Flight delay prediction</li>
              <li>• Queue monitoring</li>
              <li>• Incident management</li>
              <li>• Parking coordination</li>
            </ul>
            <Link href="/staff/dashboard" className="btn-warning inline-block">
              Staff Dashboard
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div>
            <div className="text-3xl font-bold">✈️</div>
            <p className="text-sm opacity-80">Flight Management</p>
          </div>
          <div>
            <div className="text-3xl font-bold">🎫</div>
            <p className="text-sm opacity-80">Queue System</p>
          </div>
          <div>
            <div className="text-3xl font-bold">🧳</div>
            <p className="text-sm opacity-80">Baggage Tracking</p>
          </div>
          <div>
            <div className="text-3xl font-bold">🚨</div>
            <p className="text-sm opacity-80">Incident Response</p>
          </div>
        </div>
      </div>
    </div>
  );
}
