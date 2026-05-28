import { Request, Response, NextFunction } from 'express';
import multer from 'multer';
import { upload } from '../middleware/upload';

export async function uploadSingle(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const singleUpload = upload.single('image');

  singleUpload(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      res.status(400).json({ success: false, message: err.message });
      return;
    }
    if (err) {
      res.status(400).json({ success: false, message: err.message });
      return;
    }

    if (!req.file) {
      res.status(400).json({ success: false, message: 'No file uploaded' });
      return;
    }

    const filePath = req.file.path.replace(/\\/g, '/');
    res.json({
      success: true,
      data: { url: `/${filePath}`, filename: req.file.filename },
    });
  });
}

export async function uploadMultiple(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const multiUpload = upload.array('images', 10);

  multiUpload(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      res.status(400).json({ success: false, message: err.message });
      return;
    }
    if (err) {
      res.status(400).json({ success: false, message: err.message });
      return;
    }

    if (!req.files || (req.files as Express.Multer.File[]).length === 0) {
      res.status(400).json({ success: false, message: 'No files uploaded' });
      return;
    }

    const files = (req.files as Express.Multer.File[]).map((f) => ({
      url: `/${f.path.replace(/\\/g, '/')}`,
      filename: f.filename,
    }));

    res.json({ success: true, data: { files } });
  });
}