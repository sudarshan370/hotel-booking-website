import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { mockDb } from './mockDb';
import { roomService } from './roomService';
import { Booking, BookingFilterOptions, DashboardStats } from '../types';

export interface CreateBookingInput {
  guest_name: string;
  guest_email: string;
  guest_mobile: string;
  room_id: string;
  check_in_date: string;
  check_out_date: string;
  number_of_guests: number;
  special_requests?: string;
}

export const bookingService = {
  /**
   * Helper to validate email format
   */
  isValidEmail(email: string): boolean {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email.trim());
  },

  /**
   * Helper to validate mobile length
   */
  isValidMobile(mobile: string): boolean {
    const digits = mobile.replace(/\D/g, '');
    return digits.length >= 10;
  },

  /**
   * Check for overlapping non-cancelled bookings for a specific room
   * Returns true if there is an overlap, false otherwise.
   */
  async checkOverlap(
    roomId: string,
    checkInDate: string,
    checkOutDate: string,
    excludeBookingId?: string
  ): Promise<boolean> {
    if (isSupabaseConfigured && supabase) {
      try {
        let query = supabase
          .from('bookings')
          .select('id')
          .eq('room_id', roomId)
          .neq('booking_status', 'Cancelled')
          .lt('check_in_date', checkOutDate)
          .gt('check_out_date', checkInDate);

        if (excludeBookingId) {
          query = query.neq('id', excludeBookingId);
        }

        const { data, error } = await query;
        if (error) {
          console.warn('Notice: Supabase overlap check unavailable, using local check:', error.message);
          return this.checkOverlapFallback(roomId, checkInDate, checkOutDate, excludeBookingId);
        }

        return Boolean(data && data.length > 0);
      } catch (err) {
        console.warn('Notice: Exception during Supabase overlap check, using local check:', err);
        return this.checkOverlapFallback(roomId, checkInDate, checkOutDate, excludeBookingId);
      }
    }

    return this.checkOverlapFallback(roomId, checkInDate, checkOutDate, excludeBookingId);
  },

  checkOverlapFallback(
    roomId: string,
    checkInDate: string,
    checkOutDate: string,
    excludeBookingId?: string
  ): boolean {
    const bookings = mockDb.getBookings().filter(b => b.booking_status !== 'Cancelled');
    return bookings.some(b => {
      if (b.room_id !== roomId) return false;
      if (excludeBookingId && b.id === excludeBookingId) return false;
      return b.check_in_date < checkOutDate && b.check_out_date > checkInDate;
    });
  },

  /**
   * Create a new booking
   */
  async createBooking(input: CreateBookingInput): Promise<Booking> {
    // 1. Validations
    if (!input.guest_name || !input.guest_name.trim()) {
      throw new Error('Guest full name is required.');
    }
    if (!input.guest_email || !this.isValidEmail(input.guest_email)) {
      throw new Error('Please enter a valid email address.');
    }
    if (!input.guest_mobile || !this.isValidMobile(input.guest_mobile)) {
      throw new Error('Please enter a valid mobile number (at least 10 digits).');
    }
    if (!input.check_in_date || !input.check_out_date) {
      throw new Error('Please select check-in and check-out dates.');
    }

    const checkIn = new Date(input.check_in_date);
    const checkOut = new Date(input.check_out_date);

    if (isNaN(checkIn.getTime()) || isNaN(checkOut.getTime())) {
      throw new Error('Invalid dates selected.');
    }

    if (checkOut <= checkIn) {
      throw new Error('Check-out date must be strictly after the check-in date.');
    }

    // Calculate nights
    const diffTime = Math.abs(checkOut.getTime() - checkIn.getTime());
    const nights = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (nights <= 0) {
      throw new Error('Booking must be for at least 1 night.');
    }

    // 2. Fetch room details
    const room = await roomService.getRoomById(input.room_id);
    if (!room) {
      throw new Error('Selected room was not found or is no longer available.');
    }
    if (!room.is_active) {
      throw new Error('This room is currently inactive and cannot be booked.');
    }

    if (input.number_of_guests > room.max_occupancy) {
      throw new Error(
        `Number of guests (${input.number_of_guests}) exceeds max occupancy for room ${room.room_number} (${room.max_occupancy} guests).`
      );
    }

    // 3. Overlap check
    const hasOverlap = await this.checkOverlap(input.room_id, input.check_in_date, input.check_out_date);
    if (hasOverlap) {
      throw new Error('This room is already booked for the selected dates. Please choose different dates or another room.');
    }

    // 4. Calculate total amount
    const totalAmount = nights * room.price_per_night;

    const newBookingPayload = {
      guest_name: input.guest_name.trim(),
      guest_email: input.guest_email.trim().toLowerCase(),
      guest_mobile: input.guest_mobile.trim(),
      room_id: room.id,
      room_number: room.room_number,
      room_type: room.room_type,
      check_in_date: input.check_in_date,
      check_out_date: input.check_out_date,
      number_of_guests: Number(input.number_of_guests),
      total_amount: Number(totalAmount),
      special_requests: input.special_requests?.trim() || '',
      booking_status: 'Confirmed' as const,
    };

    // 5. Insert into Supabase with fallback
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('bookings')
          .insert([newBookingPayload])
          .select()
          .single();

        if (error || !data) {
          console.warn('Notice: Supabase insert booking unavailable, saving locally:', error?.message);
          return this.createBookingLocal(newBookingPayload);
        }
        return data as Booking;
      } catch (err) {
        console.warn('Notice: Exception during Supabase insert booking, saving locally:', err);
        return this.createBookingLocal(newBookingPayload);
      }
    }

    return this.createBookingLocal(newBookingPayload);
  },

  createBookingLocal(payload: any): Booking {
    const newBooking: Booking = {
      ...payload,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
    };
    const bookings = mockDb.getBookings();
    bookings.push(newBooking);
    mockDb.saveBookings(bookings);
    return newBooking;
  },

  /**
   * Fetch all bookings with optional filtering and sorting
   */
  async getBookings(options?: BookingFilterOptions): Promise<Booking[]> {
    let allBookings: Booking[] = [];

    if (isSupabaseConfigured && supabase) {
      try {
        let query = supabase.from('bookings').select('*');

        if (options?.sortBy) {
          query = query.order(options.sortBy, { ascending: options.sortOrder === 'asc' });
        } else {
          query = query.order('created_at', { ascending: false });
        }

        const { data, error } = await query;
        if (error || !data) {
          console.warn('Notice: Supabase fetch bookings query unavailable, using local database:', error?.message);
          allBookings = mockDb.getBookings();
        } else {
          allBookings = data as Booking[];
        }
      } catch (err) {
        console.warn('Notice: Exception during Supabase fetch bookings, using local database:', err);
        allBookings = mockDb.getBookings();
      }
    } else {
      allBookings = mockDb.getBookings();
    }

    // Apply Client-Side Filters & Search
    let result = [...allBookings];

    if (options?.searchQuery) {
      const q = options.searchQuery.toLowerCase().trim();
      result = result.filter(
        b =>
          b.guest_name.toLowerCase().includes(q) ||
          b.guest_email.toLowerCase().includes(q) ||
          b.guest_mobile.toLowerCase().includes(q) ||
          b.room_number.toLowerCase().includes(q) ||
          b.id.toLowerCase().includes(q)
      );
    }

    if (options?.roomType && options.roomType !== 'All') {
      result = result.filter(b => b.room_type === options.roomType);
    }

    if (options?.bookingStatus && options.bookingStatus !== 'All') {
      result = result.filter(b => b.booking_status === options.bookingStatus);
    }

    if (options?.startDate) {
      result = result.filter(b => b.check_in_date >= options.startDate!);
    }

    if (options?.endDate) {
      result = result.filter(b => b.check_out_date <= options.endDate!);
    }

    if (!isSupabaseConfigured && options?.sortBy) {
      const key = options.sortBy;
      const asc = options.sortOrder === 'asc';
      result.sort((a, b) => {
        const valA = a[key] || '';
        const valB = b[key] || '';
        if (valA < valB) return asc ? -1 : 1;
        if (valA > valB) return asc ? 1 : -1;
        return 0;
      });
    }

    return result;
  },

  /**
   * Update an existing booking
   */
  async updateBooking(id: string, updateData: Partial<Booking>): Promise<Booking> {
    const existing = (await this.getBookings()).find(b => b.id === id);
    if (!existing) {
      throw new Error('Booking not found.');
    }

    const roomId = updateData.room_id || existing.room_id;
    const checkIn = updateData.check_in_date || existing.check_in_date;
    const checkOut = updateData.check_out_date || existing.check_out_date;

    // Validate email if updated
    if (updateData.guest_email && !this.isValidEmail(updateData.guest_email)) {
      throw new Error('Please enter a valid email address.');
    }
    if (updateData.guest_mobile && !this.isValidMobile(updateData.guest_mobile)) {
      throw new Error('Please enter a valid mobile number (at least 10 digits).');
    }

    // Validate dates order
    if (new Date(checkOut) <= new Date(checkIn)) {
      throw new Error('Check-out date must be strictly after the check-in date.');
    }

    // Re-check overlap if dates or room changed, or if status is not Cancelled
    const newStatus = updateData.booking_status || existing.booking_status;
    if (newStatus !== 'Cancelled') {
      const datesOrRoomChanged =
        roomId !== existing.room_id ||
        checkIn !== existing.check_in_date ||
        checkOut !== existing.check_out_date;

      if (datesOrRoomChanged) {
        const hasOverlap = await this.checkOverlap(roomId, checkIn, checkOut, id);
        if (hasOverlap) {
          throw new Error('This room is already booked for the selected updated dates.');
        }
      }
    }

    // Recalculate total amount if room or dates changed
    let totalAmount = updateData.total_amount;
    if (totalAmount === undefined && (roomId !== existing.room_id || checkIn !== existing.check_in_date || checkOut !== existing.check_out_date)) {
      const room = await roomService.getRoomById(roomId);
      if (room) {
        const diffTime = Math.abs(new Date(checkOut).getTime() - new Date(checkIn).getTime());
        const nights = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        totalAmount = nights * room.price_per_night;
      }
    }

    const payload = {
      ...updateData,
      total_amount: totalAmount !== undefined ? Number(totalAmount) : existing.total_amount,
    };

    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('bookings')
          .update(payload)
          .eq('id', id)
          .select()
          .single();

        if (error || !data) {
          console.warn('Notice: Supabase update booking unavailable, updating locally:', error?.message);
          return this.updateBookingLocal(id, payload);
        }
        return data as Booking;
      } catch (err) {
        console.warn('Notice: Exception during Supabase update booking, updating locally:', err);
        return this.updateBookingLocal(id, payload);
      }
    }

    return this.updateBookingLocal(id, payload);
  },

  updateBookingLocal(id: string, payload: any): Booking {
    const bookings = mockDb.getBookings();
    const idx = bookings.findIndex(b => b.id === id);
    if (idx === -1) throw new Error('Booking not found');
    const updated = { ...bookings[idx], ...payload };
    bookings[idx] = updated;
    mockDb.saveBookings(bookings);
    return updated;
  },

  /**
   * Cancel booking
   */
  async cancelBooking(id: string): Promise<Booking> {
    return this.updateBooking(id, { booking_status: 'Cancelled' });
  },

  /**
   * Delete booking permanently
   */
  async deleteBooking(id: string): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase
          .from('bookings')
          .delete()
          .eq('id', id);

        if (error) {
          console.warn('Notice: Supabase delete booking unavailable, deleting locally:', error.message);
          const bookings = mockDb.getBookings().filter(b => b.id !== id);
          mockDb.saveBookings(bookings);
        }
        return;
      } catch (err) {
        console.warn('Notice: Exception during Supabase delete booking, deleting locally:', err);
        const bookings = mockDb.getBookings().filter(b => b.id !== id);
        mockDb.saveBookings(bookings);
        return;
      }
    }

    const bookings = mockDb.getBookings().filter(b => b.id !== id);
    mockDb.saveBookings(bookings);
  },

  /**
   * Compute Admin Dashboard Statistics
   */
  async getDashboardStats(): Promise<DashboardStats> {
    const bookings = await this.getBookings();
    const rooms = await roomService.getRooms();

    const todayStr = new Date().toISOString().split('T')[0];

    const totalBookings = bookings.length;
    const todaysCheckIns = bookings.filter(
      b => b.check_in_date === todayStr && b.booking_status !== 'Cancelled'
    ).length;

    const todaysCheckOuts = bookings.filter(
      b => b.check_out_date === todayStr && b.booking_status !== 'Cancelled'
    ).length;

    const totalRevenue = bookings
      .filter(b => b.booking_status !== 'Cancelled')
      .reduce((sum, b) => sum + Number(b.total_amount || 0), 0);

    const activeRooms = rooms.filter(r => r.is_active);
    const activeRoomsCount = activeRooms.length;

    // Currently occupied rooms today
    const currentlyOccupiedRoomIds = new Set(
      bookings
        .filter(
          b =>
            b.booking_status !== 'Cancelled' &&
            b.check_in_date <= todayStr &&
            b.check_out_date >= todayStr
        )
        .map(b => b.room_id)
    );

    const occupancyRate = activeRoomsCount > 0
      ? Math.round((currentlyOccupiedRoomIds.size / activeRoomsCount) * 100)
      : 0;

    // Room Type breakdown
    const roomTypeCounts: Record<string, number> = {};
    bookings.forEach(b => {
      if (b.booking_status !== 'Cancelled') {
        roomTypeCounts[b.room_type] = (roomTypeCounts[b.room_type] || 0) + 1;
      }
    });

    const bookingsByRoomType = Object.entries(roomTypeCounts).map(([name, count]) => ({
      name,
      count,
      value: count,
    }));

    // Revenue Over Time (Grouped by created_at date or check_in date)
    const revenueMap: Record<string, number> = {};
    bookings
      .filter(b => b.booking_status !== 'Cancelled')
      .forEach(b => {
        const dateKey = b.check_in_date || (b.created_at ? b.created_at.split('T')[0] : todayStr);
        revenueMap[dateKey] = (revenueMap[dateKey] || 0) + Number(b.total_amount || 0);
      });

    const revenueOverTime = Object.entries(revenueMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-10)
      .map(([date, revenue]) => ({ date, revenue }));

    // Occupancy Trend (last 7 days)
    const occupancyTrend: { date: string; occupancy: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];

      const occupiedOnDate = new Set(
        bookings
          .filter(
            b =>
              b.booking_status !== 'Cancelled' &&
              b.check_in_date <= dateStr &&
              b.check_out_date >= dateStr
          )
          .map(b => b.room_id)
      ).size;

      const rate = activeRoomsCount > 0 ? Math.round((occupiedOnDate / activeRoomsCount) * 100) : 0;
      occupancyTrend.push({ date: dateStr, occupancy: rate });
    }

    return {
      totalBookings,
      todaysCheckIns,
      todaysCheckOuts,
      occupancyRate,
      totalRevenue,
      activeRoomsCount,
      roomTypeCounts,
      revenueOverTime,
      occupancyTrend,
      bookingsByRoomType,
    };
  }
};
