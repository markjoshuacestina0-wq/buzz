import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { QrCode, CheckCircle, XCircle, Calendar, User, MapPin } from "lucide-react";
import Layout from "@/components/Layout";
import { QRService } from "@/services/qrService";
import { CheckInResult } from "@/types";

const CheckIn = () => {
  const { toast } = useToast();
  const [qrInput, setQrInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [lastResult, setLastResult] = useState<CheckInResult | null>(null);

  const handleCheckIn = async () => {
    if (!qrInput.trim()) {
      toast({
        title: "Error",
        description: "Please enter QR code data",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    
    try {
      // First validate the QR code
      const validationResult = QRService.validateQRCode(qrInput.trim());
      
      if (!validationResult.success) {
        setLastResult(validationResult);
        toast({
          title: "Check-in Failed",
          description: validationResult.message,
          variant: "destructive"
        });
        return;
      }

      // If valid, proceed with check-in
      const checkInResult = QRService.checkInTicket(validationResult.ticket!.id);
      setLastResult(checkInResult);

      if (checkInResult.success) {
        toast({
          title: "Check-in Successful!",
          description: `Welcome ${checkInResult.ticket?.buyerName}`,
          variant: "default"
        });
        setQrInput(""); // Clear input on success
      } else {
        toast({
          title: "Check-in Failed",
          description: checkInResult.message,
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !loading) {
      handleCheckIn();
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatTime = (timeString: string) => {
    return new Date(`2000-01-01T${timeString}`).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-2">Event Check-In</h1>
          <p className="text-muted-foreground">
            Scan or paste QR code data to check in attendees
          </p>
        </div>

        {/* Check-in Interface */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <QrCode className="w-5 h-5 text-primary" />
              QR Code Check-In
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label htmlFor="qr-input" className="block text-sm font-medium mb-2">
                QR Code Data or Ticket ID
              </label>
              <Textarea
                id="qr-input"
                placeholder="Paste QR code data here or enter ticket ID..."
                value={qrInput}
                onChange={(e) => setQrInput(e.target.value)}
                onKeyPress={handleKeyPress}
                rows={4}
                className="font-mono text-sm"
              />
            </div>

            <div className="flex gap-2">
              <Button 
                onClick={handleCheckIn} 
                disabled={loading || !qrInput.trim()}
                className="flex-1 hover-glow"
              >
                {loading ? "Checking..." : "Check In"}
              </Button>
              
              <Button 
                variant="outline"
                onClick={() => {
                  setQrInput("");
                  setLastResult(null);
                }}
                disabled={loading}
              >
                Clear
              </Button>
            </div>

            <div className="text-xs text-muted-foreground">
              Tip: You can paste QR code JSON data or just enter a ticket ID directly
            </div>
          </CardContent>
        </Card>

        {/* Result Display */}
        {lastResult && (
          <Card className={`border-2 animate-bounce-in ${
            lastResult.success 
              ? 'border-success bg-success/5' 
              : 'border-destructive bg-destructive/5'
          }`}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {lastResult.success ? (
                  <CheckCircle className="w-5 h-5 text-success" />
                ) : (
                  <XCircle className="w-5 h-5 text-destructive" />
                )}
                Check-in {lastResult.success ? 'Successful' : 'Failed'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className={`text-lg font-semibold ${
                  lastResult.success ? 'text-success' : 'text-destructive'
                }`}>
                  {lastResult.message}
                </div>

                {lastResult.success && lastResult.ticket && lastResult.event && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
                    {/* Attendee Info */}
                    <div className="space-y-2">
                      <h4 className="font-semibold flex items-center gap-2">
                        <User className="w-4 h-4" />
                        Attendee Information
                      </h4>
                      <div className="text-sm space-y-1">
                        <div><strong>Name:</strong> {lastResult.ticket.buyerName}</div>
                        <div><strong>Email:</strong> {lastResult.ticket.buyerEmail}</div>
                        <div><strong>Ticket Type:</strong> 
                          <Badge variant="secondary" className="ml-2">
                            {lastResult.ticket.ticketType.toUpperCase()}
                          </Badge>
                        </div>
                        {lastResult.ticket.seatId && (
                          <div><strong>Seat:</strong> {lastResult.ticket.seatId}</div>
                        )}
                      </div>
                    </div>

                    {/* Event Info */}
                    <div className="space-y-2">
                      <h4 className="font-semibold flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        Event Information
                      </h4>
                      <div className="text-sm space-y-1">
                        <div><strong>Event:</strong> {lastResult.event.title}</div>
                        <div><strong>Date:</strong> {formatDate(lastResult.event.date)}</div>
                        <div><strong>Time:</strong> {formatTime(lastResult.event.time)}</div>
                        <div className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          <span>{lastResult.event.venue}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Instructions */}
        <Card>
          <CardHeader>
            <CardTitle>How to Use</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground space-y-2">
            <div>• Ask attendees to show their digital ticket with QR code</div>
            <div>• Copy and paste the QR code data into the text area above</div>
            <div>• Click "Check In" to validate and check in the attendee</div>
            <div>• Each ticket can only be used once for check-in</div>
            <div>• For testing, you can also enter a ticket ID directly (e.g., "ticket-123")</div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default CheckIn;