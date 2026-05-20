const _bookings = [];

export const addBooking = (result) => {
  _bookings.unshift({
    id:             result.booking?.booking_id || 'N/A',
    service_type:   result.booking?.service_type || result.intent?.service_type || 'Service',
    provider_name:  result.booking?.provider?.name || '—',
    provider_rating:result.booking?.provider?.rating,
    area:           result.intent?.area || result.booking?.user_location || '—',
    status:         result.booking?.status || 'confirmed',
    price_min:      result.booking?.estimated_price_min,
    price_max:      result.booking?.estimated_price_max,
    scheduled_at:   result.booking?.scheduled_at,
    timestamp:      new Date().toISOString(),
    result,
  });
};

export const getBookings = () => [..._bookings];
