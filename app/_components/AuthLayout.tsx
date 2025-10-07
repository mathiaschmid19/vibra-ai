import React from 'react';

interface AuthLayoutProps {
  children: React.ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 h-screen">
      {/* Left column for authentication form */}
      <div className="flex items-center justify-center p-6">
        {children}
      </div>
      
      {/* Right column for content */}
      <div className="hidden md:flex flex-col items-center justify-center bg-slate-100 p-6">
        <div className="max-w-md text-center">
          <h1 className="text-3xl font-bold mb-6">Welcome to Vibra</h1>
          <p className="text-lg mb-6">
            "The best way to predict the future is to create it."
          </p>
          <div className="flex items-center justify-center gap-1">
            <img 
              src="/favicon.svg" 
              alt="Vibra Logo" 
              width={34}
              height={34}
            />
            <h2 className='text-xl font-medium'>Vibra AI</h2>
          </div>
            <p className="text-sm text-slate-500 mt-5">
              © 2025 Vibra. All rights reserved.
            </p>
        </div>
      </div>
    </div>
  );
}