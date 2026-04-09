import React, { useState, useEffect, useCallback } from 'react';
import { formatDepartment } from '../../utils/formatters';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

const PublicDisplay = () => {
  const [displayDept, setDisplayDept] = useState('GEN');
  const [queueData, setQueueData] = useState({
    GEN: { currentToken: null, currentPatient: null, nextToken: null, waiting: 0, completed: 0, isPaused: false },
    CAR: { currentToken: null, currentPatient: null, nextToken: null, waiting: 0, completed: 0, isPaused: false },
    ORT: { currentToken: null, currentPatient: null, nextToken: null, waiting: 0, completed: 0, isPaused: false },
  });

  const fetchQueueData = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token) return; // Public display needs a logged-in user token
    for (const dept of ['GEN', 'CAR', 'ORT']) {
      try {
        const res = await fetch(`${API_BASE}/queue/${dept}/status`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setQueueData(prev => ({ ...prev, [dept]: data }));
        }
      } catch (e) { /* ignore */ }
    }
  }, []);

  useEffect(() => {
    fetchQueueData();
    // Refresh every 5 seconds for live display
    const dataInterval = setInterval(fetchQueueData, 5000);

    // Rotate departments every 30 seconds
    const rotateInterval = setInterval(() => {
      setDisplayDept(prev => {
        const depts = ['GEN', 'CAR', 'ORT'];
        const currentIndex = depts.indexOf(prev);
        return depts[(currentIndex + 1) % depts.length];
      });
    }, 30000);

    return () => {
      clearInterval(dataInterval);
      clearInterval(rotateInterval);
    };
  }, [fetchQueueData]);

  const queueStatus = queueData[displayDept];

  return (
    <div className="w-screen h-screen bg-gradient-to-b from-blue-900 to-blue-800 flex flex-col items-center justify-center text-white overflow-hidden">
      {/* Hospital Header */}
      <div className="text-center mb-12 space-y-4">
        <div className="text-8xl">⚕️</div>
        <h1 className="text-5xl font-bold">Government Hospital</h1>
        <p className="text-3xl text-blue-200">OPD Queue Management System</p>
      </div>

      {/* Department Indicator */}
      <div className="mb-8">
        <p className="text-2xl font-semibold text-blue-200">Department</p>
        <h2 className="text-6xl font-bold text-yellow-300">
          {formatDepartment(displayDept)}
        </h2>
      </div>

      {/* Now Serving */}
      <div className="mb-12 text-center space-y-4">
        <p className="text-3xl text-blue-200 font-semibold">Now Serving</p>
        <div className="bg-yellow-400 text-blue-900 rounded-2xl px-12 py-8">
          <p className="text-8xl font-bold tracking-widest">
            {queueStatus?.currentToken || 'WAIT'}
          </p>
        </div>
        <p className="text-2xl text-blue-100">
          {queueStatus?.currentPatient || 'No patient currently being served'}
        </p>
      </div>

      {/* Next Patients */}
      <div className="bg-blue-700 bg-opacity-50 rounded-xl p-8 mb-8 max-w-2xl w-full mx-4">
        <p className="text-2xl font-semibold text-blue-200 mb-4">Next Patient</p>
        <div className="space-y-3">
          <div className="bg-blue-600 rounded-lg p-4 flex justify-between items-center">
            <span className="text-xl font-semibold">Next:</span>
            <span className="text-4xl font-bold text-yellow-300">
              {queueStatus?.nextToken || 'N/A'}
            </span>
          </div>
        </div>
      </div>

      {/* Status Indicators */}
      <div className="flex space-x-12 text-center">
        <div>
          <p className="text-xl text-blue-200">Waiting</p>
          <p className="text-5xl font-bold text-yellow-300">{queueStatus?.waiting || 0}</p>
        </div>
        <div>
          <p className="text-xl text-blue-200">Completed Today</p>
          <p className="text-5xl font-bold text-green-400">{queueStatus?.completed || 0}</p>
        </div>
      </div>

      {/* Footer */}
      <div className="absolute bottom-4 right-4 text-blue-200 text-sm">
        <p>Last updated: {new Date().toLocaleTimeString('en-IN')}</p>
      </div>

      {/* Department Selector */}
      <div className="absolute top-4 left-4 flex space-x-2">
        {['GEN', 'CAR', 'ORT'].map(dept => (
          <button
            key={dept}
            onClick={() => setDisplayDept(dept)}
            className={`px-4 py-2 rounded-lg font-semibold transition ${
              displayDept === dept
                ? 'bg-yellow-400 text-blue-900'
                : 'bg-blue-600 text-white hover:bg-blue-500'
            }`}
          >
            {dept}
          </button>
        ))}
      </div>
    </div>
  );
};

export default PublicDisplay;
