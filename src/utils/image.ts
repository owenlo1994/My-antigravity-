/**
 * Compress and resize mobile camera/gallery photos client-side before sending to /api/vision/recognize
 * so uploads stay fast over mobile networks while keeping ingredient details sharp.
 */
export async function readAndCompressImage(
  file: File,
  maxDimension = 1280
): Promise<{ dataUrl: string; base64: string; mimeType: string }> {
  const originalDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('無法讀取相片檔案'));
    reader.readAsDataURL(file);
  });

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('image_decode_failed'));
      image.src = originalDataUrl;
    });

    const { width, height } = img;
    if (!width || !height) {
      const base64 = originalDataUrl.split(',')[1] || '';
      return { dataUrl: originalDataUrl, base64, mimeType: file.type || 'image/jpeg' };
    }

    const scale = Math.min(1, maxDimension / Math.max(width, height));
    const targetW = Math.max(1, Math.round(width * scale));
    const targetH = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      const base64 = originalDataUrl.split(',')[1] || '';
      return { dataUrl: originalDataUrl, base64, mimeType: file.type || 'image/jpeg' };
    }

    ctx.drawImage(img, 0, 0, targetW, targetH);
    const compressedUrl = canvas.toDataURL('image/jpeg', 0.82);
    const base64 = compressedUrl.split(',')[1] || '';
    return { dataUrl: compressedUrl, base64, mimeType: 'image/jpeg' };
  } catch {
    const base64 = originalDataUrl.split(',')[1] || '';
    return { dataUrl: originalDataUrl, base64, mimeType: file.type || 'image/jpeg' };
  }
}

/**
 * Generates an in-memory illustrated HK kitchen counter photo so users testing in
 * cloud environments can exercise the full Vision recognition -> candidate review flow
 * without downloading or uploading any local image file.
 */
export function generateBuiltInSamplePhoto(): {
  dataUrl: string;
  base64: string;
  mimeType: string;
  fileName: string;
} {
  const canvas = document.createElement('canvas');
  canvas.width = 480;
  canvas.height = 360;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Warm wooden kitchen counter background
    ctx.fillStyle = '#efe9de';
    ctx.fillRect(0, 0, 480, 360);
    ctx.fillStyle = '#e4d8c5';
    ctx.fillRect(0, 250, 480, 110);

    // Cutting board
    ctx.fillStyle = '#d9bfa0';
    ctx.fillRect(30, 50, 420, 230);
    ctx.strokeStyle = '#b99b76';
    ctx.lineWidth = 3;
    ctx.strokeRect(30, 50, 420, 230);

    // Chicken thigh tray (warm peach)
    ctx.fillStyle = '#f6efe6';
    ctx.fillRect(50, 75, 130, 88);
    ctx.fillStyle = '#e09b7d';
    ctx.beginPath();
    ctx.ellipse(115, 119, 44, 24, -0.15, 0, Math.PI * 2);
    ctx.fill();

    // Fish fillet plate (white/ivory)
    ctx.fillStyle = '#faf9f5';
    ctx.beginPath();
    ctx.ellipse(275, 118, 66, 36, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f1decb';
    ctx.beginPath();
    ctx.ellipse(275, 118, 48, 16, 0.1, 0, Math.PI * 2);
    ctx.fill();

    // Choy sum bundle (green)
    ctx.fillStyle = '#5db872';
    ctx.fillRect(62, 195, 130, 26);
    ctx.fillStyle = '#3f8f54';
    ctx.beginPath();
    ctx.ellipse(185, 208, 30, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tomatoes (coral-red)
    ctx.fillStyle = '#d65545';
    ctx.beginPath();
    ctx.arc(270, 212, 24, 0, Math.PI * 2);
    ctx.arc(312, 220, 21, 0, Math.PI * 2);
    ctx.fill();

    // Frosted plastic bag with ambiguous vegetable in corner
    ctx.fillStyle = 'rgba(255,255,255,0.68)';
    ctx.strokeStyle = '#d4a017';
    ctx.setLineDash([5, 4]);
    ctx.lineWidth = 2;
    ctx.fillRect(356, 155, 82, 95);
    ctx.strokeRect(356, 155, 82, 95);
    ctx.setLineDash([]);

    // Labels
    ctx.fillStyle = '#3d3d3a';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('雞髀肉', 92, 154);
    ctx.fillText('魚柳', 260, 148);
    ctx.fillText('菜心', 110, 242);
    ctx.fillText('番茄', 274, 256);
    ctx.fillStyle = '#8c5716';
    ctx.fillText('? 未確定', 367, 208);
  }

  const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
  const base64 = dataUrl.split(',')[1] || '';
  return {
    dataUrl,
    base64,
    mimeType: 'image/jpeg',
    fileName: 'sample_hk_kitchen_ingredients.jpg',
  };
}
