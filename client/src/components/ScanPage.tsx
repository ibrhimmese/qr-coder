import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { qrCodeAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import QRScanner from './QRScanner';

const ScanPage: React.FC = () => {
  const { qrCodeId } = useParams<{ qrCodeId: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [scanResult, setScanResult] = useState<any>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showScanner, setShowScanner] = useState(false);

  useEffect(() => {
    if (qrCodeId) {
      handleScanQR(parseInt(qrCodeId));
    }
  }, [qrCodeId]);

  const handleScanQR = async (id: number) => {
    setLoading(true);
    setError('');
    setScanResult(null);

    try {
      const response = await qrCodeAPI.scanOrAddQR({ qrCodeId: id });
      setScanResult(response);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to scan QR code');
    } finally {
      setLoading(false);
    }
  };

  const handleScannerResult = (result: any) => {
    setScanResult(result);
    setShowScanner(false);
  };

  const handleScannerError = (error: string) => {
    setError(error);
    setShowScanner(false);
  };

  const handleManualInput = () => {
    const input = prompt('Enter QR Code ID:');
    if (input && !isNaN(parseInt(input))) {
      handleScanQR(parseInt(input));
    }
  };

  const handleLoginRedirect = () => {
    navigate('/login');
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        backgroundColor: '#f5f5f5'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Processing QR Code...</div>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#f5f5f5',
      padding: '2rem'
    }}>
      <div style={{
        maxWidth: '800px',
        margin: '0 auto'
      }}>
        {/* Header */}
        <div style={{
          textAlign: 'center',
          marginBottom: '2rem'
        }}>
          <h1 style={{ color: '#333', marginBottom: '0.5rem' }}>QR Code Scanner</h1>
          <p style={{ color: '#666' }}>
            Scan QR codes to view user information or associate with your account
          </p>
        </div>

        {error && (
          <div style={{
            backgroundColor: '#f8d7da',
            color: '#721c24',
            padding: '1rem',
            borderRadius: '4px',
            marginBottom: '2rem'
          }}>
            {error}
          </div>
        )}

        {/* Scan Options */}
        {!scanResult && !qrCodeId && (
          <div style={{
            backgroundColor: 'white',
            padding: '2rem',
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            marginBottom: '2rem'
          }}>
            <h2 style={{ marginTop: 0, color: '#333', textAlign: 'center' }}>
              Choose Scanning Method
            </h2>
            
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '1rem',
              marginTop: '1.5rem'
            }}>
              <button
                onClick={() => setShowScanner(true)}
                style={{
                  padding: '1.5rem',
                  backgroundColor: '#28a745',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '1rem',
                  cursor: 'pointer'
                }}
              >
                📷 Camera Scanner
              </button>
              
              <button
                onClick={handleManualInput}
                style={{
                  padding: '1.5rem',
                  backgroundColor: '#007bff',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '1rem',
                  cursor: 'pointer'
                }}
              >
                ⌨️ Manual Input
              </button>
            </div>
          </div>
        )}

        {/* QR Scanner */}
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
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            marginBottom: '2rem'
          }}>
            <h2 style={{ marginTop: 0, color: '#333', textAlign: 'center' }}>
              Scan Result
            </h2>
            
            <div style={{
              backgroundColor: '#f8f9fa',
              padding: '1.5rem',
              borderRadius: '4px',
              marginBottom: '1.5rem'
            }}>
              <strong>Message:</strong> {scanResult.message}
            </div>

            {scanResult.user && (
              <div style={{ marginBottom: '1.5rem' }}>
                <h3 style={{ color: '#333', marginBottom: '1rem' }}>User Information</h3>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '1rem'
                }}>
                  <div>
                    <strong>Name:</strong> {scanResult.user.name} {scanResult.user.surname}
                  </div>
                  <div>
                    <strong>Email:</strong> {scanResult.user.email}
                  </div>
                  <div>
                    <strong>Phone:</strong> {scanResult.user.phone || 'Not provided'}
                  </div>
                </div>
              </div>
            )}

            {scanResult.qrCodeId && (
              <div style={{ marginBottom: '1.5rem' }}>
                <strong>QR Code ID:</strong> {scanResult.qrCodeId}
              </div>
            )}

            {scanResult.note && (
              <div style={{
                backgroundColor: '#fff3cd',
                color: '#856404',
                padding: '1rem',
                borderRadius: '4px',
                marginBottom: '1.5rem'
              }}>
                <strong>Note:</strong> {scanResult.note}
              </div>
            )}

            {/* Action Buttons */}
            <div style={{
              display: 'flex',
              gap: '1rem',
              justifyContent: 'center',
              flexWrap: 'wrap'
            }}>
              <button
                onClick={() => {
                  setScanResult(null);
                  setError('');
                  setShowScanner(false);
                }}
                style={{
                  padding: '0.75rem 1.5rem',
                  backgroundColor: '#6c757d',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                Scan Another QR Code
              </button>

              {!isAuthenticated && (
                <button
                  onClick={handleLoginRedirect}
                  style={{
                    padding: '0.75rem 1.5rem',
                    backgroundColor: '#007bff',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                >
                  Login to Associate QR Codes
                </button>
              )}
            </div>
          </div>
        )}

        {/* Instructions */}
        <div style={{
          backgroundColor: 'white',
          padding: '2rem',
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
          <h2 style={{ marginTop: 0, color: '#333' }}>How to Use</h2>
          <ul style={{ color: '#666', lineHeight: '1.6' }}>
            <li>Use your phone's camera to scan QR codes</li>
            <li>Or manually enter the QR code ID</li>
            <li>View user information without logging in</li>
            <li>Login to associate QR codes with your account</li>
            <li>QR codes can be scanned multiple times</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ScanPage;
