import { useState } from 'react';
import { Calendar as CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { DateRange } from 'react-day-picker';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export type DateFilterOption = 'today' | '7days' | 'custom';

interface DateFilterProps {
  value: DateFilterOption;
  dateRange?: DateRange;
  onChange: (option: DateFilterOption, dateRange?: DateRange) => void;
}

export function DateFilter({ value, dateRange, onChange }: DateFilterProps) {
  const [tempDateRange, setTempDateRange] = useState<DateRange | undefined>(dateRange);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  const handleSelectChange = (newValue: DateFilterOption) => {
    if (newValue !== 'custom') {
      onChange(newValue, undefined);
    } else {
      setIsCalendarOpen(true);
    }
  };

  const handleDateRangeApply = () => {
    if (tempDateRange?.from && tempDateRange?.to) {
      onChange('custom', tempDateRange);
      setIsCalendarOpen(false);
    }
  };

  return (
    <div className="flex gap-2 items-center">
      <Select value={value} onValueChange={handleSelectChange}>
        <SelectTrigger className="h-9 text-xs w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="today">Hari Ini</SelectItem>
          <SelectItem value="7days">7 Hari Terakhir</SelectItem>
          <SelectItem value="custom">Pilih Tanggal...</SelectItem>
        </SelectContent>
      </Select>

      {value === 'custom' && (
        <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className={cn(
                'h-9 text-xs justify-start',
                !dateRange && 'text-muted-foreground'
              )}
            >
              <CalendarIcon className="mr-2 h-3 w-3" />
              {dateRange?.from && dateRange?.to ? (
                <>
                  {format(dateRange.from, 'dd/MM')} - {format(dateRange.to, 'dd/MM')}
                </>
              ) : (
                <span>Pilih</span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              initialFocus
              mode="range"
              defaultMonth={tempDateRange?.from}
              selected={tempDateRange}
              onSelect={setTempDateRange}
              numberOfMonths={2}
            />
            <div className="p-3 border-t flex gap-2">
              <Button 
                onClick={handleDateRangeApply} 
                className="flex-1"
                size="sm"
                disabled={!tempDateRange?.from || !tempDateRange?.to}
              >
                Terapkan
              </Button>
              <Button 
                onClick={() => setIsCalendarOpen(false)} 
                variant="outline"
                size="sm"
              >
                Batal
              </Button>
            </div>
          </PopoverContent>
        </Popover>
      )}
    </div>
  );
}
