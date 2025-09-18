import { Button } from "@/components/ui/button";
import { SeatMap as SeatMapType } from "@/types";

interface SeatMapProps {
  seatMap: SeatMapType;
  selectedSeats: string[];
  onSeatSelect: (seats: string[]) => void;
  maxSelection?: number;
}

const SeatMap = ({ 
  seatMap, 
  selectedSeats, 
  onSeatSelect, 
  maxSelection = 10 
}: SeatMapProps) => {
  
  const generateSeatId = (row: number, seat: number): string => {
    const rowLetter = String.fromCharCode(65 + row); // A, B, C, etc.
    return `${rowLetter}${seat + 1}`;
  };

  const handleSeatClick = (seatId: string) => {
    const isOccupied = seatMap.occupiedSeats.includes(seatId);
    const isReserved = seatMap.reservedSeats.includes(seatId);
    
    if (isOccupied || isReserved) return;

    const isSelected = selectedSeats.includes(seatId);
    
    if (isSelected) {
      // Deselect seat
      onSeatSelect(selectedSeats.filter(id => id !== seatId));
    } else {
      // Select seat (if under limit)
      if (selectedSeats.length < maxSelection) {
        onSeatSelect([...selectedSeats, seatId]);
      }
    }
  };

  const getSeatStatus = (seatId: string) => {
    if (seatMap.occupiedSeats.includes(seatId)) return 'occupied';
    if (seatMap.reservedSeats.includes(seatId)) return 'reserved';
    if (selectedSeats.includes(seatId)) return 'selected';
    return 'available';
  };

  const getSeatClassName = (status: string) => {
    const baseClasses = 'seat';
    
    switch (status) {
      case 'occupied':
        return `${baseClasses} seat-occupied`;
      case 'reserved':
        return `${baseClasses} seat-occupied`;
      case 'selected':
        return `${baseClasses} seat-selected`;
      default:
        return `${baseClasses} seat-available`;
    }
  };

  return (
    <div className="space-y-6">
      {/* Stage/Screen */}
      <div className="text-center">
        <div className="inline-block bg-muted px-8 py-2 rounded-full text-sm font-medium">
          STAGE
        </div>
      </div>

      {/* Seat Grid */}
      <div className="flex flex-col items-center space-y-2">
        {Array.from({ length: seatMap.rows }, (_, rowIndex) => (
          <div key={rowIndex} className="flex items-center space-x-2">
            {/* Row Label */}
            <div className="w-6 text-center text-sm font-medium text-muted-foreground">
              {String.fromCharCode(65 + rowIndex)}
            </div>
            
            {/* Seats in Row */}
            <div className="flex space-x-1">
              {Array.from({ length: seatMap.seatsPerRow }, (_, seatIndex) => {
                const seatId = generateSeatId(rowIndex, seatIndex);
                const status = getSeatStatus(seatId);
                
                return (
                  <button
                    key={seatId}
                    onClick={() => handleSeatClick(seatId)}
                    disabled={status === 'occupied' || status === 'reserved'}
                    className={getSeatClassName(status)}
                    title={`Seat ${seatId} - ${status}`}
                  >
                    <span className="sr-only">Seat {seatId}</span>
                  </button>
                );
              })}
            </div>

            {/* Row Label (right side) */}
            <div className="w-6 text-center text-sm font-medium text-muted-foreground">
              {String.fromCharCode(65 + rowIndex)}
            </div>
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-center gap-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="seat seat-available" />
          <span>Available</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="seat seat-selected" />
          <span>Selected</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="seat seat-occupied" />
          <span>Occupied</span>
        </div>
      </div>

      {/* Selection Info */}
      <div className="text-center space-y-2">
        <div className="text-sm text-muted-foreground">
          {selectedSeats.length} of {maxSelection} seats selected
        </div>
        {selectedSeats.length > 0 && (
          <div className="flex flex-wrap gap-1 justify-center">
            {selectedSeats.map(seatId => (
              <Button
                key={seatId}
                size="sm"
                variant="outline"
                onClick={() => handleSeatClick(seatId)}
                className="h-6 px-2 text-xs"
              >
                {seatId} ×
              </Button>
            ))}
          </div>
        )}
        {selectedSeats.length > 0 && (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => onSeatSelect([])}
            className="text-xs"
          >
            Clear Selection
          </Button>
        )}
      </div>
    </div>
  );
};

export default SeatMap;