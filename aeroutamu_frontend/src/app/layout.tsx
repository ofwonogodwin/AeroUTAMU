import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Link from "next/link";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Aero UTAMU - Airport Management System",
  description: "Modern airport management system for flight delays, passenger communication, queues, baggage tracking, parking, and incident coordination.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} antialiased`}>
        <nav className="bg-primary text-white shadow-lg">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16">
              <div className="flex items-center">
                <Link href="/" className="text-xl font-bold">
                  Aero UTAMU
                </Link>
              </div>
              
              <div className="flex items-center space-x-6">
                <div className="flex items-center space-x-4">
                  <span className="text-sm text-gray-300">Public</span>
                  <Link href="/public/board" className="hover:text-secondary transition-colors">
                    Flight Board
                  </Link>
                  <Link href="/public/queue" className="hover:text-secondary transition-colors">
                    Queue
                  </Link>
                </div>
                
                <div className="h-6 w-px bg-gray-400"></div>
                
                <div className="flex items-center space-x-4">
                  <span className="text-sm text-gray-300">Staff</span>
                  <Link href="/staff/dashboard" className="hover:text-secondary transition-colors">
                    Dashboard
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </nav>
        
        <main className="min-h-screen">
          {children}
        </main>
        
        <footer className="bg-gray-800 text-white py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <p>&copy; 2025 Aero UTAMU. Modern Airport Management System.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
