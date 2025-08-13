import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { qrCodeAPI } from '../services/api';
import QRScanner from './QRScanner';

const UserPanel: React.FC = () => {
  const { user, logout } = useAuth();
  const [qrCodeId, setQrCodeId] = useState('');
  const [loading, setLoading] = useState(false);
  const [scanResult, setScanResult] = useState<any>(null);
  const [error, setError] = useState('');
  const [showScanner, setShowScanner] = useState(false);

  const handleScanQR = async () => {
    if (!qrCodeId.trim()) {
      setError('Please enter a QR Code ID');
      return;
    }

    setLoading(true);
    setError('');
    setScanResult(null);

    try {
      const response = await qrCodeAPI.scanOrAddQR({ qrCodeId: parseInt(qrCodeId) });
      setScanResult(response);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to scan QR code');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
  };

  const handleScannerResult = (result: any) => {
    setScanResult(result);
    setShowScanner(false);
  };

  const handleScannerError = (error: string) => {
    setError(error);
    setShowScanner(false);
  };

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
            <h1 style={{ margin: 0, color: '#333' }}>User Panel</h1>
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
          {/* QR Code Scanner */}
          <div style={{
            backgroundColor: 'white',
            padding: '2rem',
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
          }}>
            <h2 style={{ marginTop: 0, color: '#333' }}>Scan QR Code</h2>
            <p style={{ color: '#666', marginBottom: '1.5rem' }}>
              Scan QR codes with camera or enter ID manually to associate with your account.
            </p>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '1rem',
              marginBottom: '1.5rem'
            }}>
              <button
                onClick={() => setShowScanner(true)}
                style={{
                  padding: '1rem',
                  backgroundColor: '#28a745',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  fontSize: '1rem',
                  cursor: 'pointer'
                }}
              >
                📷 Camera Scanner
              </button>
              
              <button
                onClick={() => {
                  const input = prompt('Enter QR Code ID:');
                  if (input && !isNaN(parseInt(input))) {
                    setQrCodeId(input);
                    handleScanQR();
                  }
                }}
                style={{
                  padding: '1rem',
                  backgroundColor: '#007bff',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  fontSize: '1rem',
                  cursor: 'pointer'
                }}
              >
                ⌨️ Manual Input
              </button>
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: '#555' }}>
                Or enter QR Code ID:
              </label>
              <input
                type="number"
                value={qrCodeId}
                onChange={(e) => setQrCodeId(e.target.value)}
                placeholder="Enter QR Code ID"
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '1rem'
                }}
              />
            </div>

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
              onClick={handleScanQR}
              disabled={loading || !qrCodeId.trim()}
              style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: '#007bff',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                fontSize: '1rem',
                cursor: loading || !qrCodeId.trim() ? 'not-allowed' : 'pointer',
                opacity: loading || !qrCodeId.trim() ? 0.7 : 1
              }}
            >
              {loading ? 'Scanning...' : 'Scan QR Code'}
            </button>
          </div>

          {/* QR Scanner Modal */}
          {showScanner && (
            <div style={{
              backgroundColor: 'white',
              padding: '2rem',
              borderRadius: '8px',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
              marginBottom: '2rem'
            }}>
              <QRScanner onScanResult={handleScannerResult} onError={handleScannerError} />
            </div>
          )}

          {/* Scan Results */}
          {scanResult && (
            <div style={{
              backgroundColor: 'white',
              padding: '2rem',
              borderRadius: '8px',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
            }}>
              <h2 style={{ marginTop: 0, color: '#333' }}>Scan Result</h2>
              
              <div style={{
                backgroundColor: '#f8f9fa',
                padding: '1rem',
                borderRadius: '4px',
                marginBottom: '1rem'
              }}>
                <strong>Message:</strong> {scanResult.message}
              </div>

              {scanResult.user && (
                <div>
                  <h3 style={{ color: '#333', marginBottom: '1rem' }}>User Information</h3>
                  <div style={{ marginBottom: '0.5rem' }}>
                    <strong>Name:</strong> {scanResult.user.name} {scanResult.user.surname}
                  </div>
                  <div style={{ marginBottom: '0.5rem' }}>
                    <strong>Email:</strong> {scanResult.user.email}
                  </div>
                  <div style={{ marginBottom: '0.5rem' }}>
                    <strong>Phone:</strong> {scanResult.user.phone || 'Not provided'}
                  </div>
                </div>
              )}

              {scanResult.qrCodeId && (
                <div style={{ marginTop: '1rem' }}>
                  <strong>QR Code ID:</strong> {scanResult.qrCodeId}
                </div>
              )}

              {scanResult.note && (
                <div style={{
                  backgroundColor: '#fff3cd',
                  color: '#856404',
                  padding: '0.75rem',
                  borderRadius: '4px',
                  marginTop: '1rem'
                }}>
                  <strong>Note:</strong> {scanResult.note}
                </div>
              )}
            </div>
          )}

          {/* User Info */}
          <div style={{
            backgroundColor: 'white',
            padding: '2rem',
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
          }}>
            <h2 style={{ marginTop: 0, color: '#333' }}>Your Information</h2>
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

          {/* Instructions */}
          <div style={{
            backgroundColor: 'white',
            padding: '2rem',
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
          }}>
            <h2 style={{ marginTop: 0, color: '#333' }}>How to Use</h2>
            <ul style={{ color: '#666', lineHeight: '1.6' }}>
              <li>Enter a QR Code ID in the input field</li>
              <li>Click "Scan QR Code" to process it</li>
              <li>If the QR code is unassigned, it will be linked to your account</li>
              <li>If the QR code is already assigned, you'll see the user's information</li>
              <li>You can scan multiple QR codes</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserPanel;
