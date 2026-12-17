import { v2 as cloudinary } from 'cloudinary';
import env from './env.js';

const { cloudName, apiKey, apiSecret } = env.cloudinary;
const configured = Boolean(cloudName && apiKey && apiSecret);

if (configured) {
  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });
}

export const isCloudinaryConfigured = () => configured;

export const uploadImageBuffer = (buffer, folder = 'dineza/menu') =>
  new Promise((resolve, reject) => {
    if (!configured) {
      return reject(new Error('Cloudinary is not configured in server/.env.'));
    }

    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [{ width: 1200, crop: 'limit', quality: 'auto', fetch_format: 'auto' }],
      },
      (error, result) => {
        if (error) return reject(error);
        return resolve(result);
      }
    );

    stream.end(buffer);
  });

export const deleteImage = async (publicId) => {
  if (!publicId || !configured) return null;
  try {
    return await cloudinary.uploader.destroy(publicId);
  } catch {
    return null;
  }
};

export { cloudinary };
export default cloudinary;
