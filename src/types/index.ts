export type RoomType = 'Single' | 'Double' | 'Deluxe' | 'Suite';

export type BookingStatus = 'Confirmed' | 'Cancelled' | 'Checked-In' | 'Checked-Out';

export interface Room {
  id: string; // UUID
  room_number: string;
  room_type: RoomType | string;
  price_per_night: number;
  max_occupancy: number;
  amenities: string; // comma-separated or text
  is_active: boolean;
  created_at?: string;
  image_url?: string;
  description?: string;
}

export interface Booking {
  id: string; // UUID
  guest_name: string;
  guest_email: string;
  guest_mobile: string;
  room_id: string; // Foreign Key -> rooms.id
  room_number: string;
  room_type: string;
  check_in_date: string; // YYYY-MM-DD
  check_out_date: string; // YYYY-MM-DD
  number_of_guests: number;
  total_amount: number;
  special_requests?: string;
  booking_status: BookingStatus;
  created_at?: string;
}

export interface BookingFilterOptions {
  searchQuery?: string;
  roomType?: string;
  bookingStatus?: string;
  startDate?: string;
  endDate?: string;
  sortBy?: 'created_at' | 'check_in_date' | 'guest_name' | 'total_amount';
  sortOrder?: 'asc' | 'desc';
}

export interface DashboardStats {
  totalBookings: number;
  todaysCheckIns: number;
  todaysCheckOuts: number;
  occupancyRate: number; // percentage e.g. 75
  totalRevenue: number;
  activeRoomsCount: number;
  roomTypeCounts: Record<string, number>;
  revenueOverTime: { date: string; revenue: number }[];
  occupancyTrend: { date: string; occupancy: number }[];
  bookingsByRoomType: { name: string; count: number; value: number }[];
}
