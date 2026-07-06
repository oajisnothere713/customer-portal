import express from 'express';
const router = express.Router();
import { getDeliveries, signDelivery } from '../controllers/deliveryController.js';

router.route('/').get(getDeliveries);
router.route('/:id/sign').put(signDelivery);

export default router;
