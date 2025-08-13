import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { authenticate, authorize, JwtPayload } from '../middleware/auth';

const router = Router();

const scanQRSchema = z.object({
  qrCodeId: z.number().int().positive(),
});

// QR kod oluşturma - sadece admin
router.post('/create', authenticate, authorize(['admin']), async (req: Request, res: Response) => {
  try {
    const qrCode = await prisma.qRCode.create({
      data: {
        // userId ve updatedAt null kalacak
      },
    });
    res.status(201).json({
      message: 'QR code created successfully',
      qrCode: {
        id: qrCode.id,
        createdAt: qrCode.createdAt,
      },
    });
  } catch (error) {
    console.error('Create QR code error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// QR kod tarama - herkes erişebilir
router.post('/scanOrAddQR', async (req: Request, res: Response) => {
  try {
    const { qrCodeId } = scanQRSchema.parse(req.body);
    
    const qrCode = await prisma.qRCode.findUnique({
      where: { id: qrCodeId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            surname: true,
            email: true,
            phone: true,
          },
        },
      },
    });

    if (!qrCode) {
      return res.status(404).json({ error: 'QR code not found' });
    }

    // Eğer QR kod zaten bir kullanıcıya aitse, kullanıcı bilgilerini döndür
    if (qrCode.userId && qrCode.user) {
      return res.json({
        message: 'QR code is already associated with a user',
        user: {
          name: qrCode.user.name,
          surname: qrCode.user.surname,
          email: qrCode.user.email,
          phone: qrCode.user.phone,
        },
      });
    }

    // Eğer QR kod boşsa ve giriş yapılmışsa, giriş yapan kullanıcıyla ilişkilendir
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      try {
        const jwt = require('jsonwebtoken');
        const { env } = require('../env');
        const token = authHeader.substring('Bearer '.length);
        const payload = jwt.verify(token, env.jwtSecret) as JwtPayload;
        
        const updatedQRCode = await prisma.qRCode.update({
          where: { id: qrCodeId },
          data: {
            userId: payload.userId,
            updatedAt: new Date(),
          },
          include: {
            user: {
              select: {
                id: true,
                name: true,
                surname: true,
                email: true,
                phone: true,
              },
            },
          },
        });

        return res.json({
          message: 'QR code successfully associated with your account',
          user: {
            name: updatedQRCode.user!.name,
            surname: updatedQRCode.user!.surname,
            email: updatedQRCode.user!.email,
            phone: updatedQRCode.user!.phone,
          },
        });
      } catch (jwtError) {
        // JWT geçersizse, QR kodun boş olduğunu belirt
        return res.json({
          message: 'QR code is available for association',
          qrCodeId: qrCode.id,
          note: 'Login to associate this QR code with your account',
        });
      }
    }

    // Giriş yapılmamışsa, QR kodun boş olduğunu belirt
    res.json({
      message: 'QR code is available for association',
      qrCodeId: qrCode.id,
      note: 'Login to associate this QR code with your account',
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid input', details: error.errors });
    }
    console.error('Scan QR code error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all QR codes - admin only
router.get('/all', authenticate, authorize(['admin']), async (req: Request, res: Response) => {
  try {
    const qrCodes = await prisma.qRCode.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            surname: true,
            email: true,
            phone: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
    
    res.json({
      qrCodes,
    });
  } catch (error) {
    console.error('Get QR codes error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
