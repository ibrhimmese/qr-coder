declare module 'html5-qrcode' {
  export class Html5Qrcode {
    constructor(elementId: string);
    start(
      cameraId: string,
      config: {
        fps: number;
        qrbox: { width: number; height: number };
        aspectRatio: number;
      },
      onScanSuccess: (decodedText: string, decodedResult: any) => void,
      onScanFailure: (error: any) => void
    ): Promise<void>;
    stop(): Promise<void>;
    getCameras(): Promise<Array<{ id: string; label: string }>>;
  }
}
declare module 'qrcode' {
  interface QRCodeOptions {
    width?: number;
    margin?: number;
    color?: {
      dark?: string;
      light?: string;
    };
  }

  function toDataURL(text: string, options?: QRCodeOptions): Promise<string>;
  function toCanvas(canvas: HTMLCanvasElement, text: string, options?: QRCodeOptions): Promise<void>;
  function toString(text: string, options?: QRCodeOptions): Promise<string>;
}
