import { bookingHttpClient } from "./httpClient";

export interface SpaceDto {
  id: string;
  name: string;
  type: string;
  capacity: number;
  floor: string;
  description: string;
  amenities: string;
}

export interface Booking {
  bookingId: string;
  spaceId: string;
  spaceName?: string;
  ownerReference: string;
  startTime: string;
  endTime: string;
  purpose?: string;
  attendeeCount?: number;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBookingRequest {
  spaceId: string;
  startTime: string;
  endTime: string;
  purpose?: string;
  attendeeCount?: number;
}

export interface AvailabilityResponse {
  spaceId: string;
  available: boolean;
  conflictCount: number;
}

export const bookingApi = {
  async getSpaces(): Promise<SpaceDto[]> {
    const response = await bookingHttpClient.get<SpaceDto[]>("/api/v1/spaces");
    return response.data;
  },

  async createBooking(req: CreateBookingRequest): Promise<Booking> {
    const response = await bookingHttpClient.post<Booking>("/api/v1/bookings", req);
    return response.data;
  },

  async getMyBookings(): Promise<Booking[]> {
    const response = await bookingHttpClient.get<Booking[]>("/api/v1/bookings/my");
    return response.data;
  },

  async cancelBooking(bookingId: string): Promise<void> {
    await bookingHttpClient.delete(`/api/v1/bookings/${bookingId}`);
  },

  async checkAvailability(
    spaceId: string,
    startTime: string,
    endTime: string
  ): Promise<AvailabilityResponse> {
    const response = await bookingHttpClient.get<AvailabilityResponse>(
      `/api/v1/spaces/${spaceId}/availability`,
      { params: { startTime, endTime } }
    );
    return response.data;
  },
};
