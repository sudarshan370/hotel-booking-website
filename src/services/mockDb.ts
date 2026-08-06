import { Room, Booking } from '../types';

const ROOMS_KEY = 'hotel_supabase_rooms_v1';
const BOOKINGS_KEY = 'hotel_supabase_bookings_v1';

export const INITIAL_SEED_ROOMS: Room[] = [
  {
    id: '11111111-1111-4111-a111-111111111111',
    room_number: '101',
    room_type: 'Single',
    price_per_night: 85,
    max_occupancy: 1,
    amenities: 'Free Wi-Fi, Air Conditioning, Smart TV, Coffee Maker, Work Desk',
    is_active: true,
    created_at: new Date(Date.now() - 30 * 86400000).toISOString(),
    image_url: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=800&q=80',
    description: 'Cozy and serene single room equipped with high-speed internet and premium bedding, perfect for solo business travelers.'
  },
  {
    id: '22222222-2222-4222-a222-222222222222',
    room_number: '102',
    room_type: 'Double',
    price_per_night: 140,
    max_occupancy: 2,
    amenities: 'Free Wi-Fi, Queen Bed, Mini Bar, City View, Balcony, Safe Box',
    is_active: true,
    created_at: new Date(Date.now() - 25 * 86400000).toISOString(),
    image_url: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80',
    description: 'Spacious double room with modern decor, plush queen bed, and private balcony offering picturesque city views.'
  },
  {
    id: '33333333-3333-4333-a333-333333333333',
    room_number: '201',
    room_type: 'Deluxe',
    price_per_night: 220,
    max_occupancy: 3,
    amenities: 'King Bed, Ocean View, Bathtub, Lounge Sofa, Room Service, High-Speed Wi-Fi',
    is_active: true,
    created_at: new Date(Date.now() - 20 * 86400000).toISOString(),
    image_url: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80',
    description: 'Luxury deluxe suite featuring panoramic ocean views, marble bathroom with deep soak tub, and dedicated lounge area.'
  },
  {
    id: '44444444-4444-4444-a444-444444444444',
    room_number: '301',
    room_type: 'Suite',
    price_per_night: 350,
    max_occupancy: 4,
    amenities: '2 Bedrooms, Private Terrace, Jacuzzi, Butler Service, Executive Lounge Access, Breakfast Included',
    is_active: true,
    created_at: new Date(Date.now() - 15 * 86400000).toISOString(),
    image_url: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=800&q=80',
    description: 'Our flagship Presidential Suite offering multi-room luxury, private rooftop terrace with jacuzzi, and 24/7 personal butler service.'
  },
  {
    id: '55555555-5555-4555-a555-555555555555',
    room_number: '202',
    room_type: 'Deluxe',
    price_per_night: 210,
    max_occupancy: 3,
    amenities: 'King Bed, Garden View, Rainforest Shower, Espresso Machine, Smart TV',
    is_active: true,
    created_at: new Date(Date.now() - 10 * 86400000).toISOString(),
    image_url: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=800&q=80',
    description: 'Peaceful garden facing room with eco-luxury finishes, rainfall shower head, and tranquil ambiance.'
  }
];

export const INITIAL_SEED_BOOKINGS: Booking[] = [
  {
    id: 'a1b2c3d4-e5f6-4789-8012-34567890abcd',
    guest_name: 'John Smith',
    guest_email: 'john.smith@example.com',
    guest_mobile: '+1 555-019-2834',
    room_id: '33333333-3333-4333-a333-333333333333',
    room_number: '201',
    room_type: 'Deluxe',
    check_in_date: getFormattedDate(0), // today
    check_out_date: getFormattedDate(3),
    number_of_guests: 2,
    total_amount: 660,
    special_requests: 'Late check-in required around 8 PM. High floor preferred.',
    booking_status: 'Checked-In',
    created_at: new Date(Date.now() - 5 * 86400000).toISOString(),
  },
  {
    id: 'b2c3d4e5-f6a7-4890-9123-45678901bcde',
    guest_name: 'Sarah Connor',
    guest_email: 'sarah.c@example.com',
    guest_mobile: '+1 555-014-9988',
    room_id: '22222222-2222-4222-a222-222222222222',
    room_number: '102',
    room_type: 'Double',
    check_in_date: getFormattedDate(1), // tomorrow
    check_out_date: getFormattedDate(4),
    number_of_guests: 2,
    total_amount: 420,
    special_requests: 'Extra towels and feather pillows please.',
    booking_status: 'Confirmed',
    created_at: new Date(Date.now() - 2 * 86400000).toISOString(),
  },
  {
    id: 'c3d4e5f6-a7b8-4901-a234-56789012cdef',
    guest_name: 'Michael Jordan',
    guest_email: 'mj23@example.com',
    guest_mobile: '+1 555-012-3344',
    room_id: '44444444-4444-4444-a444-444444444444',
    room_number: '301',
    room_type: 'Suite',
    check_in_date: getFormattedDate(-3),
    check_out_date: getFormattedDate(0), // checking out today
    number_of_guests: 3,
    total_amount: 1050,
    special_requests: 'Airport shuttle pickup arranged.',
    booking_status: 'Checked-Out',
    created_at: new Date(Date.now() - 8 * 86400000).toISOString(),
  }
];

function getFormattedDate(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
}

// LocalStorage helpers
export const mockDb = {
  getRooms(): Room[] {
    try {
      const data = localStorage.getItem(ROOMS_KEY);
      if (!data) {
        localStorage.setItem(ROOMS_KEY, JSON.stringify(INITIAL_SEED_ROOMS));
        return INITIAL_SEED_ROOMS;
      }
      return JSON.parse(data);
    } catch {
      return INITIAL_SEED_ROOMS;
    }
  },

  saveRooms(rooms: Room[]): void {
    localStorage.setItem(ROOMS_KEY, JSON.stringify(rooms));
  },

  getBookings(): Booking[] {
    try {
      const data = localStorage.getItem(BOOKINGS_KEY);
      if (!data) {
        localStorage.setItem(BOOKINGS_KEY, JSON.stringify(INITIAL_SEED_BOOKINGS));
        return INITIAL_SEED_BOOKINGS;
      }
      return JSON.parse(data);
    } catch {
      return INITIAL_SEED_BOOKINGS;
    }
  },

  saveBookings(bookings: Booking[]): void {
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
  }
};
