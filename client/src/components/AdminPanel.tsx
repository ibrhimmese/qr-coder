import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { qrCodeAPI } from '../services/api';
import { QRCode } from '../types';
import QRCodeGenerator from './QRCodeGenerator';

const AdminPanel: React.FC = () => {
  const { user, logout } = useAuth();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [qrCodes, setQrCodes] = useState<QRCode[]>([]);
  const [loadingQRs, setLoadingQRs] = useState(false);

  const handleCreateQRCode = async () => {
    setLoading(true);
    setMessage('');
    setError('');

    try {
      const response = await qrCodeAPI.create();
      setMessage(`QR Code created successfully! ID: ${response.qrCode.id}`);
      // Reload QR codes list
      await loadQRCodes();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create QR code');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
  };

  const loadQRCodes = async () => {
    setLoadingQRs(true);
    try {
      const response = await qrCodeAPI.getAll();
      setQrCodes(response.qrCodes);
    } catch (err: any) {
      console.error('Failed to load QR codes:', err);
    } finally {
      setLoadingQRs(false);
    }
  };

  useEffect(() => {
    loadQRCodes();
  }, []);

  return (
    <div style={{ 
      minHeight: '100vh',
      backgroundColor: '#f5f5f5',
      padding: '2rem'
    }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto'
      }}>
        {/* Header */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '2rem',
          padding: '1rem',
          backgroundColor: 'white',
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
          <div>
            <h1 style={{ margin: 0, color: '#333' }}>Admin Panel</h1>
            <p style={{ margin: '0.5rem 0 0 0', color: '#666' }}>
              Welcome, {user?.name} {user?.surname} ({user?.email})
            </p>
          </div>
          <button
            onClick={handleLogout}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: '#dc3545',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Logout
          </button>
        </div>

        {/* Main Content */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '2rem'
        }}>
          {/* QR Code Creation */}
          <div style={{
            backgroundColor: 'white',
            padding: '2rem',
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
          }}>
            <h2 style={{ marginTop: 0, color: '#333' }}>Create QR Code</h2>
            <p style={{ color: '#666', marginBottom: '1.5rem' }}>
              Create a new QR code that can be associated with users.
            </p>

            {message && (
              <div style={{
                backgroundColor: '#d4edda',
                color: '#155724',
                padding: '0.75rem',
                borderRadius: '4px',
                marginBottom: '1rem'
              }}>
                {message}
              </div>
            )}

            {error && (
              <div style={{
                backgroundColor: '#f8d7da',
                color: '#721c24',
                padding: '0.75rem',
                borderRadius: '4px',
                marginBottom: '1rem'
              }}>
                {error}
              </div>
            )}

            <button
              onClick={handleCreateQRCode}
              disabled={loading}
              style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: '#28a745',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                fontSize: '1rem',
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.7 : 1
              }}
            >
              {loading ? 'Creating...' : 'Create QR Code'}
            </button>
          </div>

          {/* Admin Info */}
          <div style={{
            backgroundColor: 'white',
            padding: '2rem',
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
          }}>
            <h2 style={{ marginTop: 0, color: '#333' }}>Admin Information</h2>
            <div style={{ marginBottom: '1rem' }}>
              <strong>Name:</strong> {user?.name} {user?.surname}
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <strong>Email:</strong> {user?.email}
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <strong>Phone:</strong> {user?.phone || 'Not provided'}
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <strong>Role:</strong> {user?.role}
            </div>
          </div>

          {/* QR Codes List */}
          <div style={{
            backgroundColor: 'white',
            padding: '2rem',
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            gridColumn: '1 / -1'
          }}>
            <h2 style={{ marginTop: 0, color: '#333', marginBottom: '1.5rem' }}>
              Generated QR Codes ({qrCodes.length})
            </h2>
            
            {loadingQRs ? (
              <div style={{ textAlign: 'center', padding: '2rem' }}>
                Loading QR codes...
              </div>
            ) : qrCodes.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem', color: '#666' }}>
                No QR codes created yet. Create your first QR code above!
              </div>
            ) : (
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
                gap: '2rem'
              }}>
                {qrCodes.map((qrCode) => (
                  <div key={qrCode.id} style={{
                    border: '1px solid #ddd',
                    borderRadius: '8px',
                    padding: '1rem',
                    textAlign: 'center'
                  }}>
                    <QRCodeGenerator qrCodeId={qrCode.id} size={150} />
                    <div style={{ marginTop: '1rem', fontSize: '14px', color: '#666' }}>
                      <div>Created: {new Date(qrCode.createdAt).toLocaleDateString()}</div>
                      <div>Status: {qrCode.userId ? 'Assigned' : 'Available'}</div>
                      {qrCode.user && (
                        <div>Owner: {qrCode.user.name} {qrCode.user.surname}</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Instructions */}
          <div style={{
            backgroundColor: 'white',
            padding: '2rem',
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
          }}>
            <h2 style={{ marginTop: 0, color: '#333' }}>Instructions</h2>
            <ul style={{ color: '#666', lineHeight: '1.6' }}>
              <li>Click "Create QR Code" to generate a new QR code</li>
              <li>QR codes are initially unassigned to any user</li>
              <li>Users can scan QR codes to associate them with their accounts</li>
              <li>Once associated, QR codes will show user information when scanned</li>
              <li>Download QR codes and print them for physical use</li>
              <li>QR codes can be scanned with any mobile camera app</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
