import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import Layout from "@/components/Layout";
import SeatMap from "@/components/SeatMap";
import { Event, PurchaseRequest, Ticket } from "@/types";
import { storageService } from "@/services/storage";
import { QRService } from "@/services/qrService";
import { ArrowLeft, CreditCard, User, Mail, Ticket as TicketIcon } from "lucide-react";

const PurchaseTickets = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [event, setEvent] = useState<Event | null>(null);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [ticketType, setTicketType] = useState<'general' | 'vip'>('general');
  const [buyerInfo, setBuyerInfo] = useState({
    name: "",
    email: ""
  });
  const [step, setStep] = useState<'selection' | 'checkout' | 'payment' | 'success'>('selection');
  const [loading, setLoading] = useState(false);
  const [purchasedTickets, setPurchasedTickets] = useState<Ticket[]>([]);

  useEffect(() => {
    if (id) {
      const eventData = storageService.getEvent(id);
      setEvent(eventData);
    }
  }, [id]);

  const getTotalPrice = () => {
    if (!event) return 0;
    const basePrice = ticketType === 'vip' ? (event.vipPrice || event.price) : event.price;
    const ticketCount = event.hasSeatMap ? selectedSeats.length : quantity;
    return basePrice * ticketCount;
  };

  const getTicketCount = () => {
    return event?.hasSeatMap ? selectedSeats.length : quantity;
  };

  const canProceedToCheckout = () => {
    if (!event) return false;
    
    if (event.hasSeatMap) {
      return selectedSeats.length > 0;
    } else {
      return quantity > 0;
    }
  };

  const handleCheckout = () => {
    if (!canProceedToCheckout()) {
      toast({
        title: "Selection Required",
        description: event?.hasSeatMap ? "Please select at least one seat" : "Please select quantity",
        variant: "destructive"
      });
      return;
    }

    // Reserve seats temporarily
    if (event?.hasSeatMap && selectedSeats.length > 0) {
      storageService.reserveSeats(event.id, selectedSeats);
    }

    setStep('checkout');
  };

  const handlePayment = async () => {
    if (!buyerInfo.name || !buyerInfo.email) {
      toast({
        title: "Information Required",
        description: "Please fill in your name and email",
        variant: "destructive"
      });
      return;
    }

    if (!event) return;

    setLoading(true);
    setStep('payment');

    // Simulate payment processing
    await new Promise(resolve => setTimeout(resolve, 2000));

    try {
      const tickets: Ticket[] = [];
      const ticketCount = getTicketCount();
      
      // Create tickets
      for (let i = 0; i < ticketCount; i++) {
        const ticketId = `ticket-${Date.now()}-${i}`;
        const seatId = event.hasSeatMap ? selectedSeats[i] : undefined;
        
        const ticket: Ticket = {
          id: ticketId,
          eventId: event.id,
          buyerName: buyerInfo.name,
          buyerEmail: buyerInfo.email,
          seatId,
          ticketType,
          price: ticketType === 'vip' ? (event.vipPrice || event.price) : event.price,
          purchaseDate: new Date().toISOString(),
          qrCode: '', // Will be generated
          isCheckedIn: false,
          paymentStatus: 'completed'
        };

        // Generate QR code
        ticket.qrCode = await QRService.generateQRCode(ticket);
        
        tickets.push(ticket);
        storageService.saveTicket(ticket);
      }

      // Mark seats as occupied
      if (event.hasSeatMap && selectedSeats.length > 0) {
        storageService.occupySeats(event.id, selectedSeats);
      }

      setPurchasedTickets(tickets);
      setStep('success');

      toast({
        title: "Purchase Successful!",
        description: `${tickets.length} ticket(s) purchased successfully`,
        variant: "default"
      });

    } catch (error) {
      toast({
        title: "Payment Failed",
        description: "There was an error processing your payment",
        variant: "destructive"
      });
      setStep('checkout');
      
      // Release reserved seats on failure
      if (event.hasSeatMap && selectedSeats.length > 0) {
        storageService.releaseSeats(event.id, selectedSeats);
      }
    } finally {
      setLoading(false);
    }
  };

  if (!event) {
    return (
      <Layout>
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold mb-4">Event not found</h2>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            onClick={() => navigate(`/event/${event.id}`)}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Event
          </Button>
          <div>
            <h1 className="text-2xl font-bold">{event.title}</h1>
            <p className="text-muted-foreground">Purchase Tickets</p>
          </div>
        </div>

        {/* Steps Progress */}
        <div className="flex items-center justify-center space-x-4 py-4">
          {['Selection', 'Checkout', 'Payment', 'Success'].map((stepName, index) => {
            const stepNumber = index + 1;
            const currentStepNumber = step === 'selection' ? 1 : step === 'checkout' ? 2 : step === 'payment' ? 3 : 4;
            const isActive = stepNumber === currentStepNumber;
            const isCompleted = stepNumber < currentStepNumber;
            
            return (
              <div key={stepName} className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                  isCompleted ? 'bg-success text-success-foreground' :
                  isActive ? 'bg-primary text-primary-foreground' :
                  'bg-muted text-muted-foreground'
                }`}>
                  {stepNumber}
                </div>
                <span className={`ml-2 text-sm ${isActive ? 'font-semibold' : ''}`}>
                  {stepName}
                </span>
                {index < 3 && <div className="w-8 h-px bg-border mx-4" />}
              </div>
            );
          })}
        </div>

        {step === 'selection' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Seat Selection */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Select {event.hasSeatMap ? 'Seats' : 'Quantity'}</CardTitle>
                </CardHeader>
                <CardContent>
                  {event.hasSeatMap && event.seatMap ? (
                    <SeatMap
                      seatMap={event.seatMap}
                      selectedSeats={selectedSeats}
                      onSeatSelect={setSelectedSeats}
                    />
                  ) : (
                    <div className="space-y-4">
                      <Label>Number of tickets</Label>
                      <div className="flex items-center space-x-4">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setQuantity(Math.max(1, quantity - 1))}
                          disabled={quantity <= 1}
                        >
                          -
                        </Button>
                        <span className="text-xl font-semibold w-12 text-center">{quantity}</span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setQuantity(quantity + 1)}
                        >
                          +
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Ticket Type Selection */}
              <Card>
                <CardHeader>
                  <CardTitle>Ticket Type</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div 
                    className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                      ticketType === 'general' 
                        ? 'border-primary bg-primary/5' 
                        : 'border-border hover:border-primary/50'
                    }`}
                    onClick={() => setTicketType('general')}
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="font-semibold">General Admission</div>
                        <div className="text-sm text-muted-foreground">Standard access</div>
                      </div>
                      <div className="text-lg font-bold">${event.price}</div>
                    </div>
                  </div>
                  
                  {event.vipPrice && (
                    <div 
                      className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                        ticketType === 'vip' 
                          ? 'border-primary bg-primary/5' 
                          : 'border-border hover:border-primary/50'
                      }`}
                      onClick={() => setTicketType('vip')}
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <div className="font-semibold">VIP Access</div>
                          <div className="text-sm text-muted-foreground">Premium experience</div>
                        </div>
                        <div className="text-lg font-bold">${event.vipPrice}</div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Order Summary */}
            <div>
              <Card className="sticky top-4">
                <CardHeader>
                  <CardTitle>Order Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Tickets ({getTicketCount()}x)</span>
                      <span>${getTotalPrice()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Type</span>
                      <Badge variant="secondary">
                        {ticketType.toUpperCase()}
                      </Badge>
                    </div>
                    {event.hasSeatMap && selectedSeats.length > 0 && (
                      <div className="flex justify-between">
                        <span>Seats</span>
                        <span>{selectedSeats.join(', ')}</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="border-t pt-4">
                    <div className="flex justify-between text-lg font-bold">
                      <span>Total</span>
                      <span>${getTotalPrice()}</span>
                    </div>
                  </div>

                  <Button 
                    className="w-full hover-glow" 
                    disabled={!canProceedToCheckout()}
                    onClick={handleCheckout}
                  >
                    Proceed to Checkout
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {step === 'checkout' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Buyer Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5" />
                  Your Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="name">Full Name *</Label>
                  <Input
                    id="name"
                    placeholder="Enter your name"
                    value={buyerInfo.name}
                    onChange={(e) => setBuyerInfo(prev => ({ ...prev, name: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="email">Email Address *</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="Enter your email"
                      value={buyerInfo.email}
                      onChange={(e) => setBuyerInfo(prev => ({ ...prev, email: e.target.value }))}
                      className="pl-10"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Order Summary */}
            <Card>
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Event</span>
                    <span className="font-semibold">{event.title}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Tickets ({getTicketCount()}x)</span>
                    <span>${getTotalPrice()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Type</span>
                    <Badge variant="secondary">
                      {ticketType.toUpperCase()}
                    </Badge>
                  </div>
                  {event.hasSeatMap && selectedSeats.length > 0 && (
                    <div className="flex justify-between">
                      <span>Seats</span>
                      <span>{selectedSeats.join(', ')}</span>
                    </div>
                  )}
                </div>
                
                <div className="border-t pt-4">
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total</span>
                    <span>${getTotalPrice()}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Button 
                    className="w-full hover-glow" 
                    onClick={handlePayment}
                    disabled={!buyerInfo.name || !buyerInfo.email}
                  >
                    <CreditCard className="w-4 h-4 mr-2" />
                    Pay Now
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => setStep('selection')}
                  >
                    Back to Selection
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {step === 'payment' && (
          <Card className="max-w-md mx-auto">
            <CardContent className="text-center py-12">
              <div className="animate-pulse-glow mb-6">
                <CreditCard className="w-16 h-16 text-primary mx-auto" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Processing Payment</h3>
              <p className="text-muted-foreground">Please wait while we process your payment...</p>
            </CardContent>
          </Card>
        )}

        {step === 'success' && (
          <div className="text-center space-y-8">
            <Card className="max-w-2xl mx-auto">
              <CardContent className="pt-8 pb-12">
                <div className="animate-bounce-in mb-6">
                  <TicketIcon className="w-16 h-16 text-success mx-auto" />
                </div>
                <h2 className="text-2xl font-bold text-success mb-4">
                  Purchase Successful!
                </h2>
                <p className="text-muted-foreground mb-6">
                  Your tickets have been purchased and are ready to use.
                </p>
                
                <div className="space-y-4">
                  <Button 
                    onClick={() => navigate('/my-tickets')}
                    className="w-full sm:w-auto"
                  >
                    View My Tickets
                  </Button>
                  <Button 
                    variant="outline"
                    onClick={() => navigate('/')}
                    className="w-full sm:w-auto ml-0 sm:ml-2"
                  >
                    Browse More Events
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default PurchaseTickets;