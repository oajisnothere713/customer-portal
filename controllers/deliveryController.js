import Booking from '../models/Booking.js';

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
};

const getEmpName = (id) => {
  if (!id) return 'Unknown';
  const names = {
    'EMP-2025-01': 'Ramesh Patil',
    'EMP-2025-02': 'Suresh Yadav',
    'EMP-2025-03': 'Blair Huntingdon',
    'EMP-2025-04': 'CREW B',
    'EMP-2025-05': 'Mike Sullivan',
    'EMP-2025-06': 'Dan Brooks'
  };
  return names[id] || id;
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
          if (docket.status === 'submitted') step = 4;
          else if (docket.status === 'signed') step = 3;
          else if (docket.status === 'delivered') step = 2;
          else if (docket.status === 'inprogress' || docket.status === 'in_progress') step = 1;
          else if (docket.status === 'planned') step = 0;
          else if (docket.signature && docket.signature.isSigned) step = 3;

          deliveries.push({
            id: docket.docketNumber,
            docket: docket.docketNumber,
            step: step,
            site: booking.shipToSite || booking.plantCode || 'Unknown Site',
            date: formatDate(booking.date),
            deliveredAt: formatDate(booking.date),
            time: booking.startTime ? `ETA ${booking.startTime}` : '',
            arrival: docket.arrival || '9:00 AM',
            vehicle: docket.vehicleId || '',
            operator: (docket.operatorIds && docket.operatorIds.length > 0) ? getEmpName(docket.operatorIds[0]) : 'Unknown',
            shotfirer: (docket.shotfirerIds && docket.shotfirerIds.length > 0) ? getEmpName(docket.shotfirerIds[0]) : 'Unknown',
            customerPO: booking.customerPO || '-',
            contractId: booking.contractId || '-',
            products: docket.products ? docket.products.map(p => ({
              name: p.name,
              cat: p.category,
              qty: p.plannedQty || 0,
              actualQty: p.actualQty,
              unit: p.uom
            })) : [],
            services: docket.services ? docket.services.map(s => ({
              name: s.name,
              qty: s.qty || 0,
              actualQty: s.actualQty,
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
    booking.deliveryDockets[docketIndex].status = 'signed';

    booking.markModified('deliveryDockets');
    await booking.save();
    
    res.json({ message: 'Signed successfully', id: docketNumber });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};
