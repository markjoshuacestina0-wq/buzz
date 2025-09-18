import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, Users, Search, Plus, Clock } from "lucide-react";
import Layout from "@/components/Layout";
import { Event } from "@/types";
import { storageService } from "@/services/storage";

const EventDashboard = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadEvents = () => {
      const allEvents = storageService.getEvents();
      setEvents(allEvents);
      setLoading(false);
    };

    loadEvents();
  }, []);

  const filteredEvents = events.filter(event =>
    event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    event.venue.toLowerCase().includes(searchTerm.toLowerCase()) ||
    event.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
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
          <div className="animate-pulse-glow text-primary">Loading events...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-8">
        {/* Hero Section */}
        <div className="gradient-hero rounded-2xl p-8 text-white text-center">
          <h1 className="text-4xl font-bold mb-4 animate-fade-in">
            Welcome to EventBuzz
          </h1>
          <p className="text-xl mb-6 opacity-90 animate-fade-in">
            Discover and attend amazing university events
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-bounce-in">
            <Link to="/create-event">
              <Button size="lg" variant="secondary" className="w-full sm:w-auto">
                <Plus className="w-5 h-5 mr-2" />
                Create Event
              </Button>
            </Link>
            <Link to="/my-tickets">
              <Button size="lg" variant="outline" className="w-full sm:w-auto bg-white/10 border-white/20 text-white hover:bg-white/20">
                View My Tickets
              </Button>
            </Link>
          </div>
        </div>

        {/* Search and Stats */}
        <div className="flex flex-col md:flex-row gap-6 items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search events..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <div className="flex gap-4">
            <Card className="p-4">
              <div className="text-2xl font-bold text-primary">{events.length}</div>
              <div className="text-sm text-muted-foreground">Total Events</div>
            </Card>
            <Card className="p-4">
              <div className="text-2xl font-bold text-success">
                {events.filter(e => isUpcoming(e.date, e.time)).length}
              </div>
              <div className="text-sm text-muted-foreground">Upcoming</div>
            </Card>
          </div>
        </div>

        {/* Events Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEvents.map((event) => (
            <Card key={event.id} className="event-card group">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg line-clamp-2 group-hover:text-primary transition-colors">
                      {event.title}
                    </CardTitle>
                    <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {formatDate(event.date)}
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {formatTime(event.time)}
                      </div>
                    </div>
                  </div>
                  {isUpcoming(event.date, event.time) ? (
                    <Badge variant="secondary" className="gradient-primary text-white">
                      Upcoming
                    </Badge>
                  ) : (
                    <Badge variant="outline">Past</Badge>
                  )}
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {event.description}
                </p>
                
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4 text-primary" />
                    <span className="font-medium">{event.venue}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Users className="w-4 h-4 text-primary" />
                    <span>{getAvailableSeats(event)} seats available</span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between pt-2">
                  <div className="text-lg font-bold text-primary">
                    ${event.price}
                    {event.vipPrice && (
                      <span className="text-sm text-muted-foreground ml-1">
                        / ${event.vipPrice} VIP
                      </span>
                    )}
                  </div>
                  
                  <Link to={`/event/${event.id}`}>
                    <Button size="sm" className="hover-lift">
                      View Details
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredEvents.length === 0 && (
          <div className="text-center py-12">
            <Calendar className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No events found</h3>
            <p className="text-muted-foreground mb-4">
              {searchTerm ? 'Try adjusting your search terms' : 'Be the first to create an event!'}
            </p>
            <Link to="/create-event">
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Create Event
              </Button>
            </Link>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default EventDashboard;