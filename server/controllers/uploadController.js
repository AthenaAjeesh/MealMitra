import cloudinary from '../config/cloudinary.js';
import fs from 'fs';

export const uploadImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please select an image.',
      });
    }

    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: 'mealmitra',
    });

    fs.unlinkSync(req.file.path);

    res.status(200).json({
      success: true,
      imageUrl: result.secure_url,
      message: 'Image uploaded successfully!',
    });
  } catch (error) {
    console.error('Cloudinary Upload Error:', error);

    if (req.file?.path && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
    }

    res.status(500).json({
        success: false,
        message: error.message || 'Image upload failed.',
    });
    }
};