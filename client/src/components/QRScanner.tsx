import React, { useState, useEffect, useRef } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { qrCodeAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

interface QRScannerProps {
  onScanResult: (result: any) => void;
  onError: (error: string) => void;
}

const QRScanner: React.FC<QRScannerProps> = ({ onScanResult, onError }) => {
  const [scanning, setScanning] = useState(false);
  const [cameras, setCameras] = useState<Array<{ id: string; label: string }>>([]);
  const [selectedCamera, setSelectedCamera] = useState<string>('');
  const [isScannerRunning, setIsScannerRunning] = useState(false);
  const { isAuthenticated } = useAuth();
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scanning && containerRef.current) {
      const startScanner = async () => {
        try {
          // Create scanner instance
          const elementId = 'qr-reader';
          scannerRef.current = new Html5Qrcode(elementId);
          
          // Get available cameras
          const availableCameras = await scannerRef.current.getCameras();
          console.log('Available cameras:', availableCameras);
          setCameras(availableCameras);
          
          if (availableCameras.length === 0) {
            throw new Error('No cameras found');
          }
          
          // Select camera
          const cameraId = selectedCamera || availableCameras[0].id;
          setSelectedCamera(cameraId);
          
          // Start scanning with more basic configuration
          await scannerRef.current.start(
            cameraId,
            {
              fps: 5,
              qrbox: { width: 200, height: 200 },
              aspectRatio: 1.0
            },
            (decodedText) => {
              console.log('QR Code detected:', decodedText);
              handleScan(decodedText);
            },
            (error) => {
              // Ignore scan failures - they're normal during scanning
              console.log('Scan error (ignored):', error);
            }
          );
          
          setIsScannerRunning(true);
          console.log('Scanner started successfully');
          
        } catch (error) {
          console.error('Scanner initialization error:', error);
          
          let errorMessage = 'Camera access error';
          
          if (error instanceof Error) {
            const errorMsg = error.message.toLowerCase();
            
            if (errorMsg.includes('permission') || errorMsg.includes('notallowed')) {
              errorMessage = 'Camera permission denied. Please allow camera access in your browser settings and try again.';
            } else if (errorMsg.includes('notfound') || errorMsg.includes('no cameras')) {
              errorMessage = 'No cameras found. Please check if your camera is connected and not being used by another application.';
            } else if (errorMsg.includes('notsupported')) {
              errorMessage = 'Camera access not supported in this browser. Please use Chrome, Firefox, or Safari.';
            } else if (errorMsg.includes('notreadable')) {
              errorMessage = 'Camera is already in use by another application. Please close other camera apps (Zoom, Teams, etc.) and try again.';
            } else if (errorMsg.includes('overconstrained')) {
              errorMessage = 'Camera does not meet the required specifications. Please try a different camera.';
            } else if (errorMsg.includes('notsecure')) {
              errorMessage = 'Camera access requires HTTPS. Please use a secure connection.';
            } else {
              errorMessage = `Camera error: ${error.message}`;
            }
          }
          
          onError(errorMessage);
          setScanning(false);
          setIsScannerRunning(false);
        }
      };
      
      // Add a small delay to ensure DOM is ready
      setTimeout(() => {
        startScanner();
      }, 100);
    }

    return () => {
      if (scannerRef.current && isScannerRunning) {
        scannerRef.current.stop().catch((error) => {
          // Ignore "scanner is not running" errors
          if (!error.message.includes('not running')) {
            console.error('Scanner stop error:', error);
          }
        });
        setIsScannerRunning(false);
      }
    };
  }, [scanning, selectedCamera, onError, isScannerRunning]);

  const handleScan = async (decodedText: string) => {
    // Stop scanner first
    if (scannerRef.current && isScannerRunning) {
      try {
        await scannerRef.current.stop();
        setIsScannerRunning(false);
      } catch (error) {
        // Ignore stop errors
        console.log('Scanner stop error (ignored):', error);
      }
    }
    
    setScanning(false);
    
    // Extract QR code ID from URL
    const qrCodeIdMatch = decodedText.match(/\/scan\/(\d+)/);
    
    if (qrCodeIdMatch) {
      const qrCodeId = parseInt(qrCodeIdMatch[1]);
      
      try {
        const response = await qrCodeAPI.scanOrAddQR({ qrCodeId });
        onScanResult(response);
      } catch (err: any) {
        onError(err.response?.data?.error || 'Failed to process QR code');
      }
    } else {
      onError('Invalid QR code format');
    }
  };

  return (
    <div style={{ textAlign: 'center' }}>
      <h3 style={{ marginBottom: '1rem', color: '#333' }}>
        Scan QR Code with Camera
      </h3>
      
      {!isAuthenticated && (
        <div style={{
          backgroundColor: '#fff3cd',
          color: '#856404',
          padding: '1rem',
          borderRadius: '4px',
          marginBottom: '1rem'
        }}>
          <strong>Note:</strong> You can scan QR codes without logging in to view user information. 
          Login to associate QR codes with your account.
        </div>
      )}

      <div style={{
        backgroundColor: '#e3f2fd',
        color: '#1565c0',
        padding: '1rem',
        borderRadius: '4px',
        marginBottom: '1rem'
      }}>
        <strong>Camera Access:</strong> When you click "Start Camera Scanner", your browser will ask for camera permission. 
        Please click "Allow" to enable QR code scanning.
        <br />
        <small style={{ fontSize: '0.9rem', opacity: 0.8 }}>
          <strong>Troubleshooting:</strong> If camera access fails:
          <br />• Refresh the page and try again
          <br />• Check if other apps are using your camera
          <br />• Make sure you're using Chrome, Firefox, or Safari
          <br />• Try allowing camera access in browser settings
        </small>
      </div>

      {scanning ? (
        <div style={{ position: 'relative' }}>
          <div 
            ref={containerRef}
            id="qr-reader"
            style={{ width: '100%', maxWidth: '400px' }}
          />
          
          {cameras.length > 1 && (
            <div style={{ marginTop: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem' }}>
                Select Camera:
              </label>
              <select
                value={selectedCamera}
                onChange={(e) => setSelectedCamera(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.5rem',
                  border: '1px solid #ddd',
                  borderRadius: '4px'
                }}
              >
                {cameras.map((camera) => (
                  <option key={camera.id} value={camera.id}>
                    {camera.label}
                  </option>
                ))}
              </select>
            </div>
          )}
          
          <button
            onClick={async () => {
              if (scannerRef.current && isScannerRunning) {
                try {
                  await scannerRef.current.stop();
                  setIsScannerRunning(false);
                } catch (error) {
                  // Ignore stop errors
                  console.log('Scanner stop error (ignored):', error);
                }
              }
              setScanning(false);
            }}
            style={{
              position: 'absolute',
              top: '10px',
              right: '10px',
              padding: '8px 16px',
              backgroundColor: '#dc3545',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Cancel
          </button>
        </div>
      ) : (
        <button
          onClick={() => setScanning(true)}
          style={{
            padding: '1rem 2rem',
            backgroundColor: '#28a745',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            fontSize: '1rem',
            cursor: 'pointer'
          }}
        >
          Start Camera Scanner
        </button>
      )}
    </div>
  );
};

export default QRScanner;
