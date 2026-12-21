// src/lib/cloudinary.js
// Uploads a photo from the admin panel to St. Lucia's folder in Cloudinary.
import { prepareImage } from './images';

export const CLOUD_NAME = 'm6q2zjil';
export const UPLOAD_PRESET = 'stlucia_site';

// Uploads one photo. `onProgress` receives a number from 0 to 100 while it uploads.
export async function uploadPhoto(file, onProgress) {
  const { blob, width, height } = await prepareImage(file);
  const form = new FormData();
  form.append('file', blob, 'photo.webp');
  form.append('upload_preset', UPLOAD_PRESET);

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`);
    xhr.upload.onprogress = (e) => { if (e.lengthComputable && onProgress) onProgress(Math.round((e.loaded / e.total) * 100)); };
    xhr.onerror = () => reject(new Error('The upload failed. Please check your internet connection and try again.'));
    xhr.onload = () => {
      let data = {};
      try { data = JSON.parse(xhr.responseText); } catch { /* not JSON */ }
      if (xhr.status >= 200 && xhr.status < 300 && data.secure_url) {
        resolve({ url: data.secure_url, publicId: data.public_id, width: data.width || width, height: data.height || height });
      } else {
        reject(new Error(data.error?.message || 'Cloudinary did not accept that photo. Please try another one.'));
      }
    };
    xhr.send(form);
  });
}

// Makes a Cloudinary photo load faster: smaller size, best format for each visitor's phone.
export function cdn(url, width) {
  if (!url || !url.includes('res.cloudinary.com') || !url.includes('/upload/')) return url;
  const t = ['f_auto', 'q_auto', width ? `w_${width}` : null].filter(Boolean).join(',');
  return url.replace('/upload/', `/upload/${t}/`);
}