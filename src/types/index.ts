export interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  venue: string;
  price: number;
  vipPrice?: number;
  hasSeatMap: boolean;
  totalSeats?: number;
  seatMap?: SeatMap;
  imageUrl?: string;
  organizerId: string;
  createdAt: string;
}

export interface SeatMap {
  rows: number;
  seatsPerRow: number;
  occupiedSeats: string[]; // seat IDs like "A1", "B5"
  reservedSeats: string[]; // temporarily reserved during checkout
}

export interface Ticket {
  id: string;
  eventId: string;
  buyerName: string;
  buyerEmail: string;
  seatId?: string; // for seat-mapped events
  ticketType: 'general' | 'vip';
  price: number;
  purchaseDate: string;
  qrCode: string;
  isCheckedIn: boolean;
  checkedInAt?: string;
  paymentStatus: 'pending' | 'completed' | 'failed';
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'organizer' | 'attendee';
}

export interface PurchaseRequest {
  eventId: string;
  buyerName: string;
  buyerEmail: string;
  selectedSeats?: string[];
  quantity?: number;
  ticketType: 'general' | 'vip';
}

export type CheckInResult = {
  success: boolean;
  message: string;
  ticket?: Ticket;
  event?: Event;
};