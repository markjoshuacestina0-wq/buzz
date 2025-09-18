import QRCode from 'qrcode';
import { Ticket, Event, CheckInResult } from '@/types';
import { storageService } from './storage';

export class QRService {
  static async generateQRCode(ticket: Ticket): Promise<string> {
    const qrData = {
      ticketId: ticket.id,
      eventId: ticket.eventId,
      buyerName: ticket.buyerName,
      seatId: ticket.seatId,
      ticketType: ticket.ticketType,
      timestamp: new Date().getTime()
    };

    try {
      const qrString = JSON.stringify(qrData);
      const qrCodeDataURL = await QRCode.toDataURL(qrString, {
        width: 256,
        margin: 2,
        color: {
          dark: '#1e40af', // Primary blue
          light: '#ffffff'
        }
      });
      
      return qrCodeDataURL;
    } catch (error) {
      console.error('Error generating QR code:', error);
      return '';
    }
  }

  static validateQRCode(qrString: string): CheckInResult {
    try {
      const qrData = JSON.parse(qrString);
      
      if (!qrData.ticketId || !qrData.eventId) {
        return {
          success: false,
          message: 'Invalid QR code format'
        };
      }

      const ticket = storageService.getTicket(qrData.ticketId);
      if (!ticket) {
        return {
          success: false,
          message: 'Ticket not found'
        };
      }

      if (ticket.paymentStatus !== 'completed') {
        return {
          success: false,
          message: 'Ticket payment not completed'
        };
      }

      if (ticket.isCheckedIn) {
        return {
          success: false,
          message: `Ticket already used on ${new Date(ticket.checkedInAt!).toLocaleString()}`
        };
      }

      const event = storageService.getEvent(ticket.eventId);
      if (!event) {
        return {
          success: false,
          message: 'Event not found'
        };
      }

      // Check if event date has passed (optional validation)
      const eventDateTime = new Date(`${event.date}T${event.time}`);
      const now = new Date();
      if (eventDateTime > now) {
        // Event hasn't started yet - could be early check-in
        // You might want to allow or disallow this based on business rules
      }

      return {
        success: true,
        message: 'Valid ticket',
        ticket,
        event
      };

    } catch (error) {
      return {
        success: false,
        message: 'Invalid QR code data'
      };
    }
  }

  static checkInTicket(ticketId: string): CheckInResult {
    const ticket = storageService.getTicket(ticketId);
    if (!ticket) {
      return {
        success: false,
        message: 'Ticket not found'
      };
    }

    if (ticket.isCheckedIn) {
      return {
        success: false,
        message: 'Ticket already checked in'
      };
    }

    // Update ticket status
    ticket.isCheckedIn = true;
    ticket.checkedInAt = new Date().toISOString();
    storageService.updateTicket(ticket);

    const event = storageService.getEvent(ticket.eventId);

    return {
      success: true,
      message: 'Check-in successful',
      ticket,
      event
    };
  }
}