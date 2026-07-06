import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import connectDB from './config/db.js';
import deliveryRoutes from './routes/deliveryRoutes.js';

dotenv.config();

// Connect to Database
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/deliveries', deliveryRoutes);

// Serve static frontend files
const __dirname = path.resolve();
app.use(express.static(path.join(__dirname, 'client', 'dist')));

// Fallback to index.html for SPA routing (if needed)
app.use((req, res) => {
  res.sendFile(path.resolve(__dirname, 'client', 'dist', 'index.html'));
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});