import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { mockDb } from './mockDb';
import { Room } from '../types';

export const roomService = {
  /**
   * Fetch all rooms
   */
  async getRooms(): Promise<Room[]> {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('rooms')
          .select('*')
          .order('room_number', { ascending: true });

        if (error || !data || data.length === 0) {
          if (error) {
            console.warn('Notice: Supabase rooms query unavailable or table missing, using local database:', error.message);
          }
          return mockDb.getRooms();
        }
        return data as Room[];
      } catch (err) {
        console.warn('Notice: Exception during Supabase rooms fetch, using local database:', err);
        return mockDb.getRooms();
      }
    }
    return mockDb.getRooms();
  },

  /**
   * Fetch only active rooms
   */
  async getActiveRooms(): Promise<Room[]> {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('rooms')
          .select('*')
          .eq('is_active', true)
          .order('room_number', { ascending: true });

        if (error || !data || data.length === 0) {
          if (error) {
            console.warn('Notice: Supabase active rooms query unavailable or table missing, using local database:', error.message);
          }
          return mockDb.getRooms().filter(r => r.is_active);
        }
        return data as Room[];
      } catch (err) {
        console.warn('Notice: Exception during Supabase active rooms fetch, using local database:', err);
        return mockDb.getRooms().filter(r => r.is_active);
      }
    }
    return mockDb.getRooms().filter(r => r.is_active);
  },

  /**
   * Fetch a room by ID
   */
  async getRoomById(id: string): Promise<Room | null> {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('rooms')
          .select('*')
          .eq('id', id)
          .maybeSingle();

        if (error || !data) {
          const local = mockDb.getRooms().find(r => r.id === id);
          return local || null;
        }
        return data as Room;
      } catch {
        const local = mockDb.getRooms().find(r => r.id === id);
        return local || null;
      }
    }
    const local = mockDb.getRooms().find(r => r.id === id);
    return local || null;
  },

  /**
   * Fetch available rooms for a given date range and optional filters
   */
  async getAvailableRooms(
    checkInDate: string,
    checkOutDate: string,
    roomType?: string,
    numberOfGuests?: number
  ): Promise<Room[]> {
    if (!checkInDate || !checkOutDate) {
      const allActive = await this.getActiveRooms();
      return allActive.filter(r => {
        if (roomType && roomType !== 'All' && r.room_type !== roomType) return false;
        if (numberOfGuests && r.max_occupancy < numberOfGuests) return false;
        return true;
      });
    }

    if (isSupabaseConfigured && supabase) {
      try {
        let roomsQuery = supabase
          .from('rooms')
          .select('*')
          .eq('is_active', true);

        if (roomType && roomType !== 'All') {
          roomsQuery = roomsQuery.eq('room_type', roomType);
        }
        if (numberOfGuests && numberOfGuests > 0) {
          roomsQuery = roomsQuery.gte('max_occupancy', numberOfGuests);
        }

        const { data: rooms, error: roomsError } = await roomsQuery;
        if (roomsError || !rooms || rooms.length === 0) {
          return this.getAvailableRoomsFallback(checkInDate, checkOutDate, roomType, numberOfGuests);
        }

        const { data: overlappingBookings, error: bookingsError } = await supabase
          .from('bookings')
          .select('room_id')
          .neq('booking_status', 'Cancelled')
          .lt('check_in_date', checkOutDate)
          .gt('check_out_date', checkInDate);

        if (bookingsError) {
          return this.getAvailableRoomsFallback(checkInDate, checkOutDate, roomType, numberOfGuests);
        }

        const bookedRoomIds = new Set((overlappingBookings || []).map(b => b.room_id));
        return (rooms as Room[]).filter(room => !bookedRoomIds.has(room.id));
      } catch (err) {
        return this.getAvailableRoomsFallback(checkInDate, checkOutDate, roomType, numberOfGuests);
      }
    }

    return this.getAvailableRoomsFallback(checkInDate, checkOutDate, roomType, numberOfGuests);
  },

  getAvailableRoomsFallback(
    checkInDate: string,
    checkOutDate: string,
    roomType?: string,
    numberOfGuests?: number
  ): Room[] {
    const rooms = mockDb.getRooms().filter(r => r.is_active);
    const bookings = mockDb.getBookings().filter(b => b.booking_status !== 'Cancelled');

    const bookedRoomIds = new Set(
      bookings
        .filter(b => b.check_in_date < checkOutDate && b.check_out_date > checkInDate)
        .map(b => b.room_id)
    );

    return rooms.filter(room => {
      if (bookedRoomIds.has(room.id)) return false;
      if (roomType && roomType !== 'All' && room.room_type !== roomType) return false;
      if (numberOfGuests && room.max_occupancy < numberOfGuests) return false;
      return true;
    });
  },

  /**
   * Helper for adding room locally
   */
  addRoomLocal(roomData: Omit<Room, 'id' | 'created_at'>): Room {
    const newRoom: Room = {
      ...roomData,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
    };
    const rooms = mockDb.getRooms();
    if (rooms.some(r => r.room_number.toLowerCase() === roomData.room_number.toLowerCase())) {
      throw new Error(`Room number ${roomData.room_number} already exists.`);
    }
    rooms.push(newRoom);
    mockDb.saveRooms(rooms);
    return newRoom;
  },

  /**
   * Add a new room
   */
  async addRoom(roomData: Omit<Room, 'id' | 'created_at'>): Promise<Room> {
    if (isSupabaseConfigured && supabase) {
      try {
        const payload = {
          room_number: roomData.room_number,
          room_type: roomData.room_type,
          price_per_night: Number(roomData.price_per_night),
          max_occupancy: Number(roomData.max_occupancy),
          amenities: roomData.amenities,
          is_active: roomData.is_active ?? true,
        };

        const { data, error } = await supabase
          .from('rooms')
          .insert([payload])
          .select()
          .single();

        if (error || !data) {
          console.warn('Supabase add room error, saving locally:', error?.message);
          return this.addRoomLocal(roomData);
        }
        return data as Room;
      } catch (err) {
        console.warn('Supabase add room exception, saving locally:', err);
        return this.addRoomLocal(roomData);
      }
    }

    return this.addRoomLocal(roomData);
  },

  /**
   * Helper for updating room locally
   */
  updateRoomLocal(id: string, roomData: Partial<Room>): Room {
    const rooms = mockDb.getRooms();
    const index = rooms.findIndex(r => r.id === id);
    if (index === -1) throw new Error('Room not found');

    const updated = { ...rooms[index], ...roomData };
    rooms[index] = updated;
    mockDb.saveRooms(rooms);
    return updated;
  },

  /**
   * Update an existing room
   */
  async updateRoom(id: string, roomData: Partial<Room>): Promise<Room> {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('rooms')
          .update({
            room_number: roomData.room_number,
            room_type: roomData.room_type,
            price_per_night: roomData.price_per_night !== undefined ? Number(roomData.price_per_night) : undefined,
            max_occupancy: roomData.max_occupancy !== undefined ? Number(roomData.max_occupancy) : undefined,
            amenities: roomData.amenities,
            is_active: roomData.is_active,
          })
          .eq('id', id)
          .select()
          .single();

        if (error || !data) {
          console.warn('Supabase update room error, updating locally:', error?.message);
          return this.updateRoomLocal(id, roomData);
        }
        return data as Room;
      } catch (err) {
        console.warn('Supabase update room exception, updating locally:', err);
        return this.updateRoomLocal(id, roomData);
      }
    }

    return this.updateRoomLocal(id, roomData);
  },

  /**
   * Delete or deactivate room
   */
  async deleteRoom(id: string): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase
          .from('rooms')
          .delete()
          .eq('id', id);

        if (error) {
          console.warn('Supabase delete room error, deleting locally:', error.message);
          const rooms = mockDb.getRooms().filter(r => r.id !== id);
          mockDb.saveRooms(rooms);
        }
        return;
      } catch (err) {
        console.warn('Supabase delete room exception, deleting locally:', err);
        const rooms = mockDb.getRooms().filter(r => r.id !== id);
        mockDb.saveRooms(rooms);
        return;
      }
    }

    const rooms = mockDb.getRooms().filter(r => r.id !== id);
    mockDb.saveRooms(rooms);
  }
};

