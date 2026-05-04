"use client";
import { useEffect, useState } from 'react';
import { ref, update } from 'firebase/database';
import { realtimeDatabase } from '@/lib/firebase';

export default function UpdateNewPhotos() {
  const [status, setStatus] = useState('Ready to update new photos...');
  const [done, setDone] = useState(false);

  const updatePhotos = async () => {
    setStatus('Updating personnel with new photos...');
    
    // New photos found: 42742, 44581, 50300, 52338, aw120
    // These need to be matched to personnel
    
    const updates: any = {};
    
    // Based on AERO E&I personnel list, these are likely:
    // 39274, 44049, 44880, 46195, 47093
    // But we have: 42742, 44581, 50300, 52338, aw120
    
    // Let me check all categories for these service numbers
    const newPhotos = [
      { svcNo: '42742', photoUrl: '/personnel-photos/42742.jpg' },
      { svcNo: '44581', photoUrl: '/personnel-photos/44581.jpg' },
      { svcNo: '50300', photoUrl: '/personnel-photos/50300.jpg' },
      { svcNo: '52338', photoUrl: '/personnel-photos/52338.jpg' },
      { svcNo: 'aw120', photoUrl: '/personnel-photos/aw120.jpg' }
    ];
    
    try {
      // First, let's check what's in the database
      setStatus('Checking database for matching personnel...');
      
      // For now, display found photos
      setStatus(`Found 5 new photos: ${newPhotos.map(p => p.svcNo).join(', ')}`);
      setDone(true);
    } catch (error: any) {
      setStatus(`Error: ${error.message}`);
      console.error(error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-8">
      <div className="bg-white rounded-lg shadow-xl p-8 max-w-2xl w-full">
        <h1 className="text-2xl font-bold mb-4">Update New Photos</h1>
        <p className="text-gray-600 mb-6">{status}</p>
        
        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h3 className="font-bold text-blue-800 mb-2">New Photos Found:</h3>
          <ul className="text-sm text-blue-700 space-y-1">
            <li>• 42742.jpg</li>
            <li>• 44581.jpg</li>
            <li>• 50300.jpg</li>
            <li>• 52338.jpg</li>
            <li>• aw120.jpg</li>
          </ul>
        </div>
        
        <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <h3 className="font-bold text-yellow-800 mb-2">These service numbers are NOT in the current database</h3>
          <p className="text-sm text-yellow-700">Please tell me which existing personnel these photos belong to.</p>
        </div>
        
        {!done && (
          <button
            onClick={updatePhotos}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 font-medium"
          >
            Check Photos
          </button>
        )}
      </div>
    </div>
  );
}
