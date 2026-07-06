import Booking from '../models/Booking.js';

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
};

// @desc    Get all deliveries
// @route   GET /api/deliveries
// @access  Public
export const getDeliveries = async (req, res) => {
  try {
    const bookings = await Booking.find({});
    const deliveries = [];

    bookings.forEach(booking => {
      if (booking.deliveryDockets && booking.deliveryDockets.length > 0) {
        booking.deliveryDockets.forEach(docket => {
          
          let step = 0;
          if (docket.signature && docket.signature.isSigned) step = 4;
          else if (docket.status === 'submitted') step = 3;
          else if (docket.status === 'delivered') step = 2;
          else if (docket.status === 'in_progress') step = 1;

          deliveries.push({
            id: docket.docketNumber,
            docket: docket.docketNumber,
            step: step,
            site: booking.shipToSite || booking.plantCode || 'Unknown Site',
            date: formatDate(booking.date),
            time: booking.startTime ? `ETA ${booking.startTime}` : '',
            vehicle: docket.vehicleId || '',
            operator: (docket.operatorIds && docket.operatorIds.length > 0) ? docket.operatorIds[0] : 'Unknown',
            shotfirer: (docket.shotfirerIds && docket.shotfirerIds.length > 0) ? docket.shotfirerIds[0] : 'Unknown',
            products: docket.products ? docket.products.map(p => ({
              name: p.name,
              cat: p.category,
              qty: p.actualQty || p.plannedQty || 0,
              unit: p.uom
            })) : [],
            services: docket.services ? docket.services.map(s => ({
              name: s.name,
              qty: s.qty || 0,
              unit: s.uom
            })) : [],
            signatureData: docket.signature
          });
        });
      }
    });

    res.json(deliveries);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Sign a delivery docket
// @route   PUT /api/deliveries/:id/sign
// @access  Public
export const signDelivery = async (req, res) => {
  try {
    const docketNumber = req.params.id;
    // Find booking that contains this docket
    const booking = await Booking.findOne({ 'deliveryDockets.docketNumber': docketNumber });
    
    if (!booking) {
      return res.status(404).json({ message: 'Delivery docket not found' });
    }

    const docketIndex = booking.deliveryDockets.findIndex(d => d.docketNumber === docketNumber);
    if (docketIndex === -1) {
      return res.status(404).json({ message: 'Delivery docket not found in booking' });
    }

    booking.deliveryDockets[docketIndex].signature = {
      isSigned: true,
      signedBy: req.body.signedBy || 'Rajesh Sharma',
      signatureData: 'Recorded via Portal',
      timestamp: new Date()
    };

    await booking.save();
    
    res.json({ message: 'Signed successfully', id: docketNumber });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};
