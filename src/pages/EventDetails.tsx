import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, Users, Clock, ArrowLeft, Ticket } from "lucide-react";
import Layout from "@/components/Layout";
import { Event } from "@/types";
import { storageService } from "@/services/storage";

const EventDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      const eventData = storageService.getEvent(id);
      setEvent(eventData);
      setLoading(false);
    }
  }, [id]);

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

  const getAvailableSeats = (event: Event) => {
    if (!event.hasSeatMap || !event.seatMap) {
      return event.totalSeats || 0;
    }
    
    const totalSeats = event.seatMap.rows * event.seatMap.seatsPerRow;
    const occupiedCount = event.seatMap.occupiedSeats.length;
    return totalSeats - occupiedCount;
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-96">
          <div className="animate-pulse-glow text-primary">Loading event...</div>
        </div>
      </Layout>
    );
  }

  if (!event) {
    return (
      <Layout>
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold mb-4">Event not found</h2>
          <Link to="/">
            <Button>Back to Events</Button>
          </Link>
        </div>
      </Layout>
    );
  }

  const upcoming = isUpcoming(event.date, event.time);

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Back Button */}
        <Button 
          variant="ghost" 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </Button>

        {/* Event Header */}
        <Card className="gradient-hero text-white">
          <CardContent className="p-8">
            <div className="flex items-start justify-between mb-6">
              <div className="flex-1">
                <h1 className="text-3xl font-bold mb-4 animate-fade-in">
                  {event.title}
                </h1>
                <div className="flex flex-wrap gap-4 text-white/90">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-5 h-5" />
                    <span>{formatDate(event.date)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-5 h-5" />
                    <span>{formatTime(event.time)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-5 h-5" />
                    <span>{event.venue}</span>
                  </div>
                </div>
              </div>
              {upcoming ? (
                <Badge variant="secondary" className="bg-white/20 text-white">
                  Upcoming
                </Badge>
              ) : (
                <Badge variant="outline" className="border-white/40 text-white">
                  Past Event
                </Badge>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-4 items-start">
              <div className="flex-1">
                <p className="text-lg text-white/90 leading-relaxed">
                  {event.description}
                </p>
              </div>
              
              <div className="text-right">
                <div className="text-3xl font-bold mb-2">
                  ${event.price}
                </div>
                {event.vipPrice && (
                  <div className="text-xl text-white/80">
                    VIP: ${event.vipPrice}
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Event Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Availability */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-primary" />
                Availability
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span>Available Seats:</span>
                  <span className="font-semibold text-success">
                    {getAvailableSeats(event)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Seating Type:</span>
                  <span className="font-semibold">
                    {event.hasSeatMap ? 'Assigned Seating' : 'General Admission'}
                  </span>
                </div>
                {event.hasSeatMap && event.seatMap && (
                  <div className="flex justify-between">
                    <span>Total Capacity:</span>
                    <span className="font-semibold">
                      {event.seatMap.rows * event.seatMap.seatsPerRow}
                    </span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Ticket Types */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Ticket className="w-5 h-5 text-primary" />
                Ticket Types
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <div>
                    <div className="font-semibold">General Admission</div>
                    <div className="text-sm text-muted-foreground">Standard access</div>
                  </div>
                  <div className="text-lg font-bold text-primary">
                    ${event.price}
                  </div>
                </div>
                
                {event.vipPrice && (
                  <div className="flex justify-between items-center pt-3 border-t">
                    <div>
                      <div className="font-semibold">VIP Access</div>
                      <div className="text-sm text-muted-foreground">Premium experience</div>
                    </div>
                    <div className="text-lg font-bold text-primary">
                      ${event.vipPrice}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Purchase Button */}
        {upcoming && getAvailableSeats(event) > 0 && (
          <div className="text-center">
            <Link to={`/event/${event.id}/purchase`}>
              <Button size="lg" className="hover-glow animate-bounce-in">
                <Ticket className="w-5 h-5 mr-2" />
                Purchase Tickets
              </Button>
            </Link>
          </div>
        )}

        {!upcoming && (
          <div className="text-center py-8">
            <div className="text-muted-foreground mb-4">This event has already occurred</div>
            <Link to="/">
              <Button variant="outline">Browse Other Events</Button>
            </Link>
          </div>
        )}

        {upcoming && getAvailableSeats(event) === 0 && (
          <div className="text-center py-8">
            <div className="text-destructive font-semibold mb-4">Sold Out</div>
            <Link to="/">
              <Button variant="outline">Browse Other Events</Button>
            </Link>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default EventDetails;