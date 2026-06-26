/**
 * Utility helper to compress Base64 image strings using HTML5 Canvas.
 * Downscales images to fit within maxWidth/maxHeight and compresses quality using JPEG format.
 * Returns a Promise that resolves to the compressed Base64 image string.
 */
export function compressImage(
  base64Str: string,
  maxWidth = 1000,
  maxHeight = 1000,
  quality = 0.65
): Promise<string> {
  return new Promise((resolve) => {
    // If it's empty or not a valid base64 data URL, return it immediately
    if (!base64Str || !base64Str.startsWith('data:image/')) {
      resolve(base64Str);
      return;
    }

    const img = new Image();
    img.crossOrigin = "anonymous";
    
    img.onload = () => {
      let width = img.width;
      let height = img.height;

      // Only resize if the image exceeds the limits
      if (width > maxWidth || height > maxHeight) {
        if (width > height) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        } else {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        // Fallback to original if 2D context fails
        resolve(base64Str);
        return;
      }

      // Draw the image onto the canvas
      ctx.drawImage(img, 0, 0, width, height);

      // Export as compressed JPEG format (which supports quality scale)
      try {
        const compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(compressedDataUrl);
      } catch (err) {
        console.error("Error during canvas toDataURL conversion:", err);
        resolve(base64Str);
      }
    };

    img.onerror = (err) => {
      console.error("Failed to load image for compression:", err);
      resolve(base64Str);
    };

    img.src = base64Str;
  });
}
