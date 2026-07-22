import cookieParser from 'cookie-parser';
import express from 'express';
import cors from 'cors';
import 'dotenv/config';

// Import các file cấu hình và routes với đường dẫn ../
import connectDB from '../configs/db.js';
import connectCloudinary from '../configs/cloudinary.js';

import userRouter from '../routes/userRoute.js';
import sellerRouter from '../routes/sellerRoute.js';
import productRouter from '../routes/productRoute.js';
import cartRouter from '../routes/cartRoute.js';
import addressRouter from '../routes/addressRoute.js';
import orderRouter from '../routes/orderRoute.js';

import { stripeWebhooks } from '../controllers/orderController.js';

const app = express();
const port = process.env.PORT || 4000;

// Middleware tự động kết nối DB & Cloudinary cho Serverless
app.use(async (req, res, next) => {
    await connectDB();
    await connectCloudinary();
    next();
});

// Cho phép Localhost và URL Frontend chính thức truy cập API
const allowedOrigins = ['http://localhost:5173', process.env.CLIENT_URL || ''];

app.post('/stripe', express.raw({ type: 'application/json' }), stripeWebhooks);

// Middlewares
app.use(express.json());
app.use(cookieParser());
app.use(cors({ origin: allowedOrigins, credentials: true }));

// Test Route & Business Routes
app.get('/', (req, res) => res.send("API is Working"));
app.use('/api/user', userRouter);
app.use('/api/seller', sellerRouter);
app.use('/api/product', productRouter);
app.use('/api/cart', cartRouter);
app.use('/api/address', addressRouter);
app.use('/api/order', orderRouter);

// Chạy dưới Local khi không phải môi trường Production
if (process.env.NODE_ENV !== 'production') {
    app.listen(port, () => {
        console.log(`Server is running on http://localhost:${port}`);
    });
}

// Export app cho Vercel Serverless Function
export default app;