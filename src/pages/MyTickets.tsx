import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Calendar, MapPin, Clock, Download, Eye, TicketIcon } from "lucide-react";
import Layout from "@/components/Layout";
import { Ticket, Event } from "@/types";
import { storageService } from "@/services/storage";

const MyTickets = () => {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [showQR, setShowQR] = useState(false);

  useEffect(() => {
    const allTickets = storageService.getTickets();
    const allEvents = storageService.getEvents();
    
    // Filter tickets for current user (in a real app, you'd use actual user ID)
    setTickets(allTickets);
    setEvents(allEvents);
  }, []);

  const getEventForTicket = (eventId: string) => {
    return events.find(e => e.id === eventId);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatTime = (time: string) => {
    return new Date(`2000-01-01T${time}`).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const isUpcoming = (date: string, time: string) => {
    const eventDateTime = new Date(`${date}T${time}`);
    return eventDateTime > new Date();
  };

  const handleViewTicket = (ticket: Ticket) => {
    const event = getEventForTicket(ticket.eventId);
    setSelectedTicket(ticket);
    setSelectedEvent(event || null);
    setShowQR(true);
  };

  const downloadTicket = (ticket: Ticket) => {
    const event = getEventForTicket(ticket.eventId);
    if (!event) return;

    // Create a simple text representation of the ticket
    const ticketText = `
EventBuzz Digital Ticket
========================

Event: ${event.title}
Date: ${formatDate(event.date)}
Time: ${formatTime(event.time)}
Venue: ${event.venue}

Attendee: ${ticket.buyerName}
Email: ${ticket.buyerEmail}
Ticket Type: ${ticket.ticketType.toUpperCase()}
${ticket.seatId ? `Seat: ${ticket.seatId}` : 'General Admission'}
Price: $${ticket.price}

Ticket ID: ${ticket.id}
Purchase Date: ${new Date(ticket.purchaseDate).toLocaleString()}

Status: ${ticket.isCheckedIn ? 'Used' : 'Valid'}
${ticket.isCheckedIn ? `Used on: ${new Date(ticket.checkedInAt!).toLocaleString()}` : ''}
    `.trim();

    const blob = new Blob([ticketText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ticket-${ticket.id}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const upcomingTickets = tickets.filter(ticket => {
    const event = getEventForTicket(ticket.eventId);
    return event && isUpcoming(event.date, event.time) && !ticket.isCheckedIn;
  });

  const pastTickets = tickets.filter(ticket => {
    const event = getEventForTicket(ticket.eventId);
    return event && (!isUpcoming(event.date, event.time) || ticket.isCheckedIn);
  });

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-2">My Tickets</h1>
          <p className="text-muted-foreground">
            View and manage your event tickets
          </p>
        </div>

        {tickets.length === 0 ? (
          <div className="text-center py-12">
            <TicketIcon className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No tickets yet</h3>
            <p className="text-muted-foreground mb-4">
              Purchase tickets to see them here
            </p>
            <Link to="/">
              <Button>Browse Events</Button>
            </Link>
          </div>
        ) : (
          <>
            {/* Upcoming Tickets */}
            {upcomingTickets.length > 0 && (
              <div>
                <h2 className="text-2xl font-semibold mb-6">Upcoming Events</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {upcomingTickets.map((ticket) => {
                    const event = getEventForTicket(ticket.eventId);
                    if (!event) return null;

                    return (
                      <Card key={ticket.id} className="hover-lift">
                        <CardHeader className="pb-3">
                          <div className="flex items-start justify-between">
                            <CardTitle className="text-lg line-clamp-2">
                              {event.title}
                            </CardTitle>
                            <Badge variant="secondary" className="gradient-primary text-white">
                              {ticket.ticketType.toUpperCase()}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Calendar className="w-4 h-4" />
                              {formatDate(event.date)}
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              {formatTime(event.time)}
                            </div>
                          </div>
                        </CardHeader>
                        
                        <CardContent className="space-y-4">
                          <div className="flex items-center gap-2 text-sm">
                            <MapPin className="w-4 h-4 text-primary" />
                            <span className="font-medium">{event.venue}</span>
                          </div>
                          
                          {ticket.seatId && (
                            <div className="text-sm">
                              <span className="font-medium">Seat: </span>
                              <Badge variant="outline">{ticket.seatId}</Badge>
                            </div>
                          )}
                          
                          <div className="flex items-center justify-between pt-2">
                            <div className="text-lg font-bold text-primary">
                              ${ticket.price}
                            </div>
                            
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleViewTicket(ticket)}
                              >
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => downloadTicket(ticket)}
                              >
                                <Download className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Past Tickets */}
            {pastTickets.length > 0 && (
              <div>
                <h2 className="text-2xl font-semibold mb-6">Past Events</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {pastTickets.map((ticket) => {
                    const event = getEventForTicket(ticket.eventId);
                    if (!event) return null;

                    return (
                      <Card key={ticket.id} className="opacity-75">
                        <CardHeader className="pb-3">
                          <div className="flex items-start justify-between">
                            <CardTitle className="text-lg line-clamp-2">
                              {event.title}
                            </CardTitle>
                            <div className="flex flex-col gap-1">
                              <Badge variant="outline">
                                {ticket.ticketType.toUpperCase()}
                              </Badge>
                              <Badge variant={ticket.isCheckedIn ? "default" : "secondary"}>
                                {ticket.isCheckedIn ? "Used" : "Unused"}
                              </Badge>
                            </div>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Calendar className="w-4 h-4" />
                              {formatDate(event.date)}
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              {formatTime(event.time)}
                            </div>
                          </div>
                        </CardHeader>
                        
                        <CardContent className="space-y-4">
                          <div className="flex items-center gap-2 text-sm">
                            <MapPin className="w-4 h-4 text-primary" />
                            <span className="font-medium">{event.venue}</span>
                          </div>
                          
                          {ticket.seatId && (
                            <div className="text-sm">
                              <span className="font-medium">Seat: </span>
                              <Badge variant="outline">{ticket.seatId}</Badge>
                            </div>
                          )}
                          
                          <div className="flex items-center justify-between pt-2">
                            <div className="text-lg font-bold text-primary">
                              ${ticket.price}
                            </div>
                            
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleViewTicket(ticket)}
                              >
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => downloadTicket(ticket)}
                              >
                                <Download className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}

        {/* QR Code Modal */}
        <Dialog open={showQR} onOpenChange={setShowQR}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Digital Ticket</DialogTitle>
            </DialogHeader>
            
            {selectedTicket && selectedEvent && (
              <div className="space-y-4">
                {/* Event Info */}
                <div className="text-center">
                  <h3 className="font-semibold text-lg">{selectedEvent.title}</h3>
                  <p className="text-sm text-muted-foreground">
                    {formatDate(selectedEvent.date)} at {formatTime(selectedEvent.time)}
                  </p>
                  <p className="text-sm text-muted-foreground">{selectedEvent.venue}</p>
                </div>

                {/* QR Code */}
                {selectedTicket.qrCode && (
                  <div className="qr-container">
                    <img 
                      src={selectedTicket.qrCode} 
                      alt="Ticket QR Code"
                      className="w-48 h-48"
                    />
                  </div>
                )}

                {/* Ticket Details */}
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Attendee:</span>
                    <span className="font-medium">{selectedTicket.buyerName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Type:</span>
                    <Badge variant="secondary">
                      {selectedTicket.ticketType.toUpperCase()}
                    </Badge>
                  </div>
                  {selectedTicket.seatId && (
                    <div className="flex justify-between">
                      <span>Seat:</span>
                      <span className="font-medium">{selectedTicket.seatId}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Status:</span>
                    <Badge variant={selectedTicket.isCheckedIn ? "default" : "secondary"}>
                      {selectedTicket.isCheckedIn ? "Used" : "Valid"}
                    </Badge>
                  </div>
                </div>

                <div className="text-xs text-center text-muted-foreground">
                  Show this QR code at the event entrance
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
};

export default MyTickets;