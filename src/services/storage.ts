import { Event, Ticket, User } from '@/types';

class StorageService {
  private static instance: StorageService;

  private constructor() {}

  static getInstance(): StorageService {
    if (!StorageService.instance) {
      StorageService.instance = new StorageService();
    }
    return StorageService.instance;
  }

  // Events
  getEvents(): Event[] {
    const events = localStorage.getItem('eventbuzz_events');
    return events ? JSON.parse(events) : [];
  }

  saveEvent(event: Event): void {
    const events = this.getEvents();
    const existingIndex = events.findIndex(e => e.id === event.id);
    
    if (existingIndex >= 0) {
      events[existingIndex] = event;
    } else {
      events.push(event);
    }
    
    localStorage.setItem('eventbuzz_events', JSON.stringify(events));
  }

  getEvent(id: string): Event | null {
    const events = this.getEvents();
    return events.find(e => e.id === id) || null;
  }

  deleteEvent(id: string): void {
    const events = this.getEvents().filter(e => e.id !== id);
    localStorage.setItem('eventbuzz_events', JSON.stringify(events));
  }

  // Tickets
  getTickets(): Ticket[] {
    const tickets = localStorage.getItem('eventbuzz_tickets');
    return tickets ? JSON.parse(tickets) : [];
  }

  saveTicket(ticket: Ticket): void {
    const tickets = this.getTickets();
    tickets.push(ticket);
    localStorage.setItem('eventbuzz_tickets', JSON.stringify(tickets));
  }

  getTicketsByEvent(eventId: string): Ticket[] {
    return this.getTickets().filter(t => t.eventId === eventId);
  }

  getTicket(id: string): Ticket | null {
    const tickets = this.getTickets();
    return tickets.find(t => t.id === id) || null;
  }

  updateTicket(ticket: Ticket): void {
    const tickets = this.getTickets();
    const index = tickets.findIndex(t => t.id === ticket.id);
    if (index >= 0) {
      tickets[index] = ticket;
      localStorage.setItem('eventbuzz_tickets', JSON.stringify(tickets));
    }
  }

  // Seat reservations (temporary holds during checkout)
  reserveSeats(eventId: string, seatIds: string[]): void {
    const event = this.getEvent(eventId);
    if (event && event.seatMap) {
      event.seatMap.reservedSeats = [...event.seatMap.reservedSeats, ...seatIds];
      this.saveEvent(event);
    }
  }

  releaseSeats(eventId: string, seatIds: string[]): void {
    const event = this.getEvent(eventId);
    if (event && event.seatMap) {
      event.seatMap.reservedSeats = event.seatMap.reservedSeats.filter(
        seat => !seatIds.includes(seat)
      );
      this.saveEvent(event);
    }
  }

  occupySeats(eventId: string, seatIds: string[]): void {
    const event = this.getEvent(eventId);
    if (event && event.seatMap) {
      event.seatMap.occupiedSeats = [...event.seatMap.occupiedSeats, ...seatIds];
      event.seatMap.reservedSeats = event.seatMap.reservedSeats.filter(
        seat => !seatIds.includes(seat)
      );
      this.saveEvent(event);
    }
  }

  // Users (simplified for demo)
  getCurrentUser(): User {
    const user = localStorage.getItem('eventbuzz_current_user');
    if (user) {
      return JSON.parse(user);
    }
    
    // Default organizer user
    const defaultUser: User = {
      id: 'org-1',
      name: 'Event Organizer',
      email: 'organizer@university.edu',
      role: 'organizer'
    };
    
    localStorage.setItem('eventbuzz_current_user', JSON.stringify(defaultUser));
    return defaultUser;
  }

  // Initialize with sample data
  initializeSampleData(): void {
    const events = this.getEvents();
    if (events.length === 0) {
      const sampleEvents: Event[] = [
        {
          id: 'event-1',
          title: 'Annual Tech Conference 2024',
          description: 'Join us for the biggest tech conference of the year featuring industry leaders and innovative workshops.',
          date: '2024-10-15',
          time: '09:00',
          venue: 'University Auditorium',
          price: 50,
          vipPrice: 100,
          hasSeatMap: true,
          seatMap: {
            rows: 10,
            seatsPerRow: 12,
            occupiedSeats: ['A1', 'A2', 'B5'],
            reservedSeats: []
          },
          organizerId: 'org-1',
          createdAt: new Date().toISOString()
        },
        {
          id: 'event-2',
          title: 'Spring Music Festival',
          description: 'An outdoor music festival featuring local bands and food trucks.',
          date: '2024-09-28',
          time: '18:00',
          venue: 'Campus Green',
          price: 25,
          hasSeatMap: false,
          totalSeats: 500,
          organizerId: 'org-1',
          createdAt: new Date().toISOString()
        }
      ];

      sampleEvents.forEach(event => this.saveEvent(event));
    }
  }

  // Clear all data (for testing)
  clearAllData(): void {
    localStorage.removeItem('eventbuzz_events');
    localStorage.removeItem('eventbuzz_tickets');
    localStorage.removeItem('eventbuzz_current_user');
  }
}

export const storageService = StorageService.getInstance();