import QRCode from 'qrcode';

export async function generateOfflineQrDataUrl(text: string): Promise<string> {
  return QRCode.toDataURL(text, {
    width: 240,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#1C2433',
      light: '#FFFFFF',
    },
  });
}

export async function generateOfflineQrSvg(text: string): Promise<string> {
  return QRCode.toString(text, {
    type: 'svg',
    width: 180,
    margin: 1,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#1C2433',
      light: '#FFFFFF',
    },
  });
}
