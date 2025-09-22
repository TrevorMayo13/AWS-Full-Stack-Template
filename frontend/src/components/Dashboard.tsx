import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { apiService } from '../services/api';

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [healthStatus, setHealthStatus] = useState<any>(null);
  const [isLoadingHealth, setIsLoadingHealth] = useState(true);

  useEffect(() => {
    checkHealth();
  }, []);

  const checkHealth = async () => {
    try {
      const health = await apiService.healthCheck();
      setHealthStatus(health);
    } catch (error) {
      console.error('Health check failed:', error);
      setHealthStatus({ status: 'error', error: 'Failed to connect to API' });
    } finally {
      setIsLoadingHealth(false);
    }
  };

  return (
    <div className="px-4 py-6 sm:px-0">
      <div className="border-4 border-dashed border-gray-200 rounded-lg p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">
          Welcome to your Dashboard
        </h1>

        {/* User Info */}
        <div className="card mb-6">
          <div className="px-6 py-4">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Your Profile</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="form-label">Name</label>
                <p className="text-gray-900">{user?.firstName} {user?.lastName}</p>
              </div>
              <div>
                <label className="form-label">Email</label>
                <p className="text-gray-900">{user?.email}</p>
              </div>
            </div>
          </div>
        </div>

        {/* API Health Status */}
        <div className="card mb-6">
          <div className="px-6 py-4">
            <h2 className="text-lg font-medium text-gray-900 mb-4">System Status</h2>
            {isLoadingHealth ? (
              <p className="text-gray-600">Checking system health...</p>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center">
                  <span className="text-sm font-medium text-gray-700 w-24">Status:</span>
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    healthStatus?.status === 'ok'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {healthStatus?.status === 'ok' ? 'Healthy' : 'Error'}
                  </span>
                </div>
                {healthStatus?.database && (
                  <div className="flex items-center">
                    <span className="text-sm font-medium text-gray-700 w-24">Database:</span>
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      healthStatus.database === 'connected'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {healthStatus.database}
                    </span>
                  </div>
                )}
                {healthStatus?.timestamp && (
                  <div className="flex items-center">
                    <span className="text-sm font-medium text-gray-700 w-24">Last Check:</span>
                    <span className="text-sm text-gray-600">
                      {new Date(healthStatus.timestamp).toLocaleString()}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="card">
          <div className="px-6 py-4">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button
                onClick={checkHealth}
                className="btn-secondary"
              >
                Refresh Health Status
              </button>
              <button className="btn-secondary">
                Update Profile
              </button>
              <button className="btn-secondary">
                View Files
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;