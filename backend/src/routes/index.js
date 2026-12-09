import { Router } from 'express';
import { sendSuccess } from '../utils/apiResponse.js';
import healthRoutes from './healthRoutes.js';
import authRoutes from './authRoutes.js';
import userRoutes from './userRoutes.js';
import addressRoutes from './addressRoutes.js';
import categoryRoutes from './categoryRoutes.js';
import productRoutes from './productRoutes.js';
import cartRoutes from './cartRoutes.js';
import wishlistRoutes from './wishlistRoutes.js';
import couponRoutes from './couponRoutes.js';
import checkoutRoutes from './checkoutRoutes.js';
import orderRoutes from './orderRoutes.js';
import paymentRoutes from './paymentRoutes.js';
import inventoryRoutes from './inventoryRoutes.js';
import reviewRoutes from './reviewRoutes.js';
import notificationRoutes from './notificationRoutes.js';
import reportRoutes from './reportRoutes.js';

const router = Router();

router.get('/', (req, res) => {
  return sendSuccess(res, {
    message: 'ShopSphere API is running',
    data: {
      health: '/api/health',
      endpoints: [
        '/api/health',
        '/api/auth',
        '/api/users',
        '/api/addresses',
        '/api/categories',
        '/api/products',
        '/api/cart',
        '/api/wishlist',
        '/api/coupons',
        '/api/checkout',
        '/api/orders',
        '/api/payments',
        '/api/inventory',
        '/api/reviews',
        '/api/notifications',
        '/api/admin/reports',
      ],
    },
  });
});

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/addresses', addressRoutes);
router.use('/categories', categoryRoutes);
router.use('/products', productRoutes);
router.use('/cart', cartRoutes);
router.use('/wishlist', wishlistRoutes);
router.use('/coupons', couponRoutes);
router.use('/checkout', checkoutRoutes);
router.use('/orders', orderRoutes);
router.use('/payments', paymentRoutes);
router.use('/inventory', inventoryRoutes);
router.use('/reviews', reviewRoutes);
router.use('/notifications', notificationRoutes);
router.use('/admin/reports', reportRoutes);

export default router;
