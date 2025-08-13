import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';

interface QRCodeGeneratorProps {
  qrCodeId: number;
  size?: number;
}

const QRCodeGenerator: React.FC<QRCodeGeneratorProps> = ({ qrCodeId, size = 200 }) => {
  const [qrCodeUrl, setQrCodeUrl] = useState<string>('');

  useEffect(() => {
    const generateQRCode = async () => {
      try {
        const url = `${window.location.origin}/scan/${qrCodeId}`;
        const qrCodeDataUrl = await QRCode.toDataURL(url, {
          width: size,
          margin: 2,
          color: {
            dark: '#000000',
            light: '#FFFFFF'
          }
        });
        setQrCodeUrl(qrCodeDataUrl);
      } catch (error) {
        console.error('QR Code generation failed:', error);
      }
    };

    generateQRCode();
  }, [qrCodeId, size]);

  const handleDownload = () => {
    if (qrCodeUrl) {
      const link = document.createElement('a');
      link.download = `qr-code-${qrCodeId}.png`;
      link.href = qrCodeUrl;
      link.click();
    }
  };

  if (!qrCodeUrl) {
    return <div>Generating QR Code...</div>;
  }

  return (
    <div style={{ textAlign: 'center' }}>
      <img 
        src={qrCodeUrl} 
        alt={`QR Code ${qrCodeId}`}
        style={{ 
          border: '1px solid #ddd',
          borderRadius: '8px',
          padding: '10px',
          backgroundColor: 'white'
        }}
      />
      <div style={{ marginTop: '10px' }}>
        <button
          onClick={handleDownload}
          style={{
            padding: '8px 16px',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '14px'
          }}
        >
          Download QR Code
        </button>
      </div>
      <div style={{ 
        marginTop: '8px', 
        fontSize: '12px', 
        color: '#666',
        fontFamily: 'monospace'
      }}>
        ID: {qrCodeId}
      </div>
    </div>
  );
};

export default QRCodeGenerator;
