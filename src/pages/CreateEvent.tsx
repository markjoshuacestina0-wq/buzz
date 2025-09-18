import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Calendar, MapPin, DollarSign, Users, ArrowLeft } from "lucide-react";
import Layout from "@/components/Layout";
import { Event } from "@/types";
import { storageService } from "@/services/storage";

const CreateEvent = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    date: "",
    time: "",
    venue: "",
    price: "",
    vipPrice: "",
    hasSeatMap: false,
    rows: "10",
    seatsPerRow: "12",
    totalSeats: "100"
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Validation
      if (!formData.title || !formData.description || !formData.date || 
          !formData.time || !formData.venue || !formData.price) {
        toast({
          title: "Validation Error",
          description: "Please fill in all required fields",
          variant: "destructive"
        });
        return;
      }

      const eventDate = new Date(`${formData.date}T${formData.time}`);
      if (eventDate < new Date()) {
        toast({
          title: "Invalid Date",
          description: "Event date must be in the future",
          variant: "destructive"
        });
        return;
      }

      const currentUser = storageService.getCurrentUser();
      
      const newEvent: Event = {
        id: `event-${Date.now()}`,
        title: formData.title,
        description: formData.description,
        date: formData.date,
        time: formData.time,
        venue: formData.venue,
        price: parseFloat(formData.price),
        vipPrice: formData.vipPrice ? parseFloat(formData.vipPrice) : undefined,
        hasSeatMap: formData.hasSeatMap,
        seatMap: formData.hasSeatMap ? {
          rows: parseInt(formData.rows),
          seatsPerRow: parseInt(formData.seatsPerRow),
          occupiedSeats: [],
          reservedSeats: []
        } : undefined,
        totalSeats: !formData.hasSeatMap ? parseInt(formData.totalSeats) : undefined,
        organizerId: currentUser.id,
        createdAt: new Date().toISOString()
      };

      storageService.saveEvent(newEvent);

      toast({
        title: "Success!",
        description: "Event created successfully",
        variant: "default"
      });

      navigate(`/event/${newEvent.id}`);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create event. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            onClick={() => navigate(-1)}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
          <h1 className="text-3xl font-bold">Create New Event</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="title">Event Title *</Label>
                <Input
                  id="title"
                  placeholder="Enter event title"
                  value={formData.title}
                  onChange={(e) => handleInputChange("title", e.target.value)}
                  required
                />
              </div>

              <div>
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  placeholder="Describe your event"
                  value={formData.description}
                  onChange={(e) => handleInputChange("description", e.target.value)}
                  rows={4}
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="date">Date *</Label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="date"
                      type="date"
                      value={formData.date}
                      onChange={(e) => handleInputChange("date", e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="time">Time *</Label>
                  <Input
                    id="time"
                    type="time"
                    value={formData.time}
                    onChange={(e) => handleInputChange("time", e.target.value)}
                    required
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="venue">Venue *</Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="venue"
                    placeholder="Event location"
                    value={formData.venue}
                    onChange={(e) => handleInputChange("venue", e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Pricing */}
          <Card>
            <CardHeader>
              <CardTitle>Pricing</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="price">General Admission Price *</Label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="price"
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0.00"
                      value={formData.price}
                      onChange={(e) => handleInputChange("price", e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="vipPrice">VIP Price (Optional)</Label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="vipPrice"
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0.00"
                      value={formData.vipPrice}
                      onChange={(e) => handleInputChange("vipPrice", e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Seating Configuration */}
          <Card>
            <CardHeader>
              <CardTitle>Seating Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="hasSeatMap" className="text-base font-medium">
                    Enable Seat Map
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Allow attendees to select specific seats
                  </p>
                </div>
                <Switch
                  id="hasSeatMap"
                  checked={formData.hasSeatMap}
                  onCheckedChange={(checked) => handleInputChange("hasSeatMap", checked)}
                />
              </div>

              {formData.hasSeatMap ? (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="rows">Number of Rows</Label>
                    <Input
                      id="rows"
                      type="number"
                      min="1"
                      max="20"
                      value={formData.rows}
                      onChange={(e) => handleInputChange("rows", e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="seatsPerRow">Seats per Row</Label>
                    <Input
                      id="seatsPerRow"
                      type="number"
                      min="1"
                      max="30"
                      value={formData.seatsPerRow}
                      onChange={(e) => handleInputChange("seatsPerRow", e.target.value)}
                    />
                  </div>
                  <div className="col-span-2 text-sm text-muted-foreground">
                    Total capacity: {parseInt(formData.rows) * parseInt(formData.seatsPerRow)} seats
                  </div>
                </div>
              ) : (
                <div>
                  <Label htmlFor="totalSeats">Total Capacity</Label>
                  <div className="relative">
                    <Users className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="totalSeats"
                      type="number"
                      min="1"
                      placeholder="100"
                      value={formData.totalSeats}
                      onChange={(e) => handleInputChange("totalSeats", e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Submit Button */}
          <div className="flex gap-4">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => navigate(-1)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={loading}
              className="flex-1 hover-glow"
            >
              {loading ? "Creating..." : "Create Event"}
            </Button>
          </div>
        </form>
      </div>
    </Layout>
  );
};

export default CreateEvent;