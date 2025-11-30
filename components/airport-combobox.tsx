"use client"

import * as React from "react"
import { Check, ChevronsUpDown } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

export interface Airport {
  code: string
  name: string
  city: string
  country: string
}

// Comprehensive list of major airports worldwide
export const airports: Airport[] = [
  // United States
  { code: "ATL", name: "Hartsfield-Jackson Atlanta International Airport", city: "Atlanta", country: "USA" },
  { code: "LAX", name: "Los Angeles International Airport", city: "Los Angeles", country: "USA" },
  { code: "ORD", name: "O'Hare International Airport", city: "Chicago", country: "USA" },
  { code: "DFW", name: "Dallas/Fort Worth International Airport", city: "Dallas", country: "USA" },
  { code: "DEN", name: "Denver International Airport", city: "Denver", country: "USA" },
  { code: "JFK", name: "John F. Kennedy International Airport", city: "New York", country: "USA" },
  { code: "SFO", name: "San Francisco International Airport", city: "San Francisco", country: "USA" },
  { code: "SEA", name: "Seattle-Tacoma International Airport", city: "Seattle", country: "USA" },
  { code: "LAS", name: "Harry Reid International Airport", city: "Las Vegas", country: "USA" },
  { code: "MCO", name: "Orlando International Airport", city: "Orlando", country: "USA" },
  { code: "EWR", name: "Newark Liberty International Airport", city: "Newark", country: "USA" },
  { code: "CLT", name: "Charlotte Douglas International Airport", city: "Charlotte", country: "USA" },
  { code: "PHX", name: "Phoenix Sky Harbor International Airport", city: "Phoenix", country: "USA" },
  { code: "IAH", name: "George Bush Intercontinental Airport", city: "Houston", country: "USA" },
  { code: "MIA", name: "Miami International Airport", city: "Miami", country: "USA" },
  { code: "BOS", name: "Logan International Airport", city: "Boston", country: "USA" },
  { code: "MSP", name: "Minneapolis-St Paul International Airport", city: "Minneapolis", country: "USA" },
  { code: "DTW", name: "Detroit Metropolitan Wayne County Airport", city: "Detroit", country: "USA" },
  { code: "PHL", name: "Philadelphia International Airport", city: "Philadelphia", country: "USA" },
  { code: "LGA", name: "LaGuardia Airport", city: "New York", country: "USA" },
  { code: "FLL", name: "Fort Lauderdale-Hollywood International Airport", city: "Fort Lauderdale", country: "USA" },
  { code: "BWI", name: "Baltimore/Washington International Airport", city: "Baltimore", country: "USA" },
  { code: "DCA", name: "Ronald Reagan Washington National Airport", city: "Washington D.C.", country: "USA" },
  { code: "IAD", name: "Washington Dulles International Airport", city: "Washington D.C.", country: "USA" },
  { code: "SAN", name: "San Diego International Airport", city: "San Diego", country: "USA" },
  { code: "TPA", name: "Tampa International Airport", city: "Tampa", country: "USA" },
  { code: "PDX", name: "Portland International Airport", city: "Portland", country: "USA" },
  { code: "SLC", name: "Salt Lake City International Airport", city: "Salt Lake City", country: "USA" },
  { code: "HNL", name: "Daniel K. Inouye International Airport", city: "Honolulu", country: "USA" },
  { code: "AUS", name: "Austin-Bergstrom International Airport", city: "Austin", country: "USA" },
  { code: "BNA", name: "Nashville International Airport", city: "Nashville", country: "USA" },
  { code: "OAK", name: "Oakland International Airport", city: "Oakland", country: "USA" },
  { code: "SJC", name: "Norman Y. Mineta San Jose International Airport", city: "San Jose", country: "USA" },
  { code: "SMF", name: "Sacramento International Airport", city: "Sacramento", country: "USA" },
  { code: "RDU", name: "Raleigh-Durham International Airport", city: "Raleigh/Durham", country: "USA" },
  { code: "MSY", name: "Louis Armstrong New Orleans International Airport", city: "New Orleans", country: "USA" },
  { code: "SJU", name: "Luis Muñoz Marín International Airport", city: "San Juan", country: "Puerto Rico" },

  // Canada
  { code: "YYZ", name: "Toronto Pearson International Airport", city: "Toronto", country: "Canada" },
  { code: "YVR", name: "Vancouver International Airport", city: "Vancouver", country: "Canada" },
  { code: "YUL", name: "Montréal-Pierre Elliott Trudeau International Airport", city: "Montreal", country: "Canada" },
  { code: "YYC", name: "Calgary International Airport", city: "Calgary", country: "Canada" },
  { code: "YEG", name: "Edmonton International Airport", city: "Edmonton", country: "Canada" },
  { code: "YOW", name: "Ottawa Macdonald-Cartier International Airport", city: "Ottawa", country: "Canada" },

  // Mexico & Central America
  { code: "MEX", name: "Mexico City International Airport", city: "Mexico City", country: "Mexico" },
  { code: "CUN", name: "Cancún International Airport", city: "Cancún", country: "Mexico" },
  { code: "GDL", name: "Guadalajara International Airport", city: "Guadalajara", country: "Mexico" },
  { code: "PTY", name: "Tocumen International Airport", city: "Panama City", country: "Panama" },
  { code: "SJO", name: "Juan Santamaría International Airport", city: "San José", country: "Costa Rica" },

  // Europe
  { code: "LHR", name: "London Heathrow Airport", city: "London", country: "UK" },
  { code: "CDG", name: "Charles de Gaulle Airport", city: "Paris", country: "France" },
  { code: "AMS", name: "Amsterdam Airport Schiphol", city: "Amsterdam", country: "Netherlands" },
  { code: "FRA", name: "Frankfurt Airport", city: "Frankfurt", country: "Germany" },
  { code: "MAD", name: "Adolfo Suárez Madrid-Barajas Airport", city: "Madrid", country: "Spain" },
  { code: "BCN", name: "Barcelona-El Prat Airport", city: "Barcelona", country: "Spain" },
  { code: "FCO", name: "Leonardo da Vinci-Fiumicino Airport", city: "Rome", country: "Italy" },
  { code: "MUC", name: "Munich Airport", city: "Munich", country: "Germany" },
  { code: "LGW", name: "London Gatwick Airport", city: "London", country: "UK" },
  { code: "IST", name: "Istanbul Airport", city: "Istanbul", country: "Turkey" },
  { code: "ZRH", name: "Zurich Airport", city: "Zurich", country: "Switzerland" },
  { code: "VIE", name: "Vienna International Airport", city: "Vienna", country: "Austria" },
  { code: "CPH", name: "Copenhagen Airport", city: "Copenhagen", country: "Denmark" },
  { code: "ARN", name: "Stockholm Arlanda Airport", city: "Stockholm", country: "Sweden" },
  { code: "OSL", name: "Oslo Airport", city: "Oslo", country: "Norway" },
  { code: "DUB", name: "Dublin Airport", city: "Dublin", country: "Ireland" },
  { code: "BRU", name: "Brussels Airport", city: "Brussels", country: "Belgium" },
  { code: "LIS", name: "Lisbon Portela Airport", city: "Lisbon", country: "Portugal" },
  { code: "ATH", name: "Athens International Airport", city: "Athens", country: "Greece" },
  { code: "PRG", name: "Václav Havel Airport Prague", city: "Prague", country: "Czech Republic" },

  // Asia Pacific
  { code: "DXB", name: "Dubai International Airport", city: "Dubai", country: "UAE" },
  { code: "SIN", name: "Singapore Changi Airport", city: "Singapore", country: "Singapore" },
  { code: "HKG", name: "Hong Kong International Airport", city: "Hong Kong", country: "Hong Kong" },
  { code: "NRT", name: "Narita International Airport", city: "Tokyo", country: "Japan" },
  { code: "HND", name: "Tokyo Haneda Airport", city: "Tokyo", country: "Japan" },
  { code: "ICN", name: "Incheon International Airport", city: "Seoul", country: "South Korea" },
  { code: "PEK", name: "Beijing Capital International Airport", city: "Beijing", country: "China" },
  { code: "PVG", name: "Shanghai Pudong International Airport", city: "Shanghai", country: "China" },
  { code: "DEL", name: "Indira Gandhi International Airport", city: "Delhi", country: "India" },
  { code: "BOM", name: "Chhatrapati Shivaji Maharaj International Airport", city: "Mumbai", country: "India" },
  { code: "BKK", name: "Suvarnabhumi Airport", city: "Bangkok", country: "Thailand" },
  { code: "KUL", name: "Kuala Lumpur International Airport", city: "Kuala Lumpur", country: "Malaysia" },
  { code: "CGK", name: "Soekarno-Hatta International Airport", city: "Jakarta", country: "Indonesia" },
  { code: "MNL", name: "Ninoy Aquino International Airport", city: "Manila", country: "Philippines" },
  { code: "SYD", name: "Sydney Kingsford Smith Airport", city: "Sydney", country: "Australia" },
  { code: "MEL", name: "Melbourne Airport", city: "Melbourne", country: "Australia" },
  { code: "BNE", name: "Brisbane Airport", city: "Brisbane", country: "Australia" },
  { code: "AKL", name: "Auckland Airport", city: "Auckland", country: "New Zealand" },

  // Middle East
  { code: "DOH", name: "Hamad International Airport", city: "Doha", country: "Qatar" },
  { code: "AUH", name: "Abu Dhabi International Airport", city: "Abu Dhabi", country: "UAE" },
  { code: "TLV", name: "Ben Gurion Airport", city: "Tel Aviv", country: "Israel" },
  { code: "RUH", name: "King Khalid International Airport", city: "Riyadh", country: "Saudi Arabia" },
  { code: "JED", name: "King Abdulaziz International Airport", city: "Jeddah", country: "Saudi Arabia" },

  // South America
  { code: "GRU", name: "São Paulo/Guarulhos International Airport", city: "São Paulo", country: "Brazil" },
  { code: "GIG", name: "Rio de Janeiro/Galeão International Airport", city: "Rio de Janeiro", country: "Brazil" },
  { code: "EZE", name: "Ministro Pistarini International Airport", city: "Buenos Aires", country: "Argentina" },
  { code: "BOG", name: "El Dorado International Airport", city: "Bogotá", country: "Colombia" },
  { code: "LIM", name: "Jorge Chávez International Airport", city: "Lima", country: "Peru" },
  { code: "SCL", name: "Arturo Merino Benítez International Airport", city: "Santiago", country: "Chile" },

  // Africa
  { code: "JNB", name: "O.R. Tambo International Airport", city: "Johannesburg", country: "South Africa" },
  { code: "CPT", name: "Cape Town International Airport", city: "Cape Town", country: "South Africa" },
  { code: "CAI", name: "Cairo International Airport", city: "Cairo", country: "Egypt" },
  { code: "ADD", name: "Addis Ababa Bole International Airport", city: "Addis Ababa", country: "Ethiopia" },
  { code: "NBO", name: "Jomo Kenyatta International Airport", city: "Nairobi", country: "Kenya" },
]

interface AirportComboboxProps {
  value?: string
  onSelect: (airport: Airport | null) => void
  placeholder?: string
  disabled?: boolean
}

export function AirportCombobox({
  value,
  onSelect,
  placeholder = "Select airport...",
  disabled,
}: AirportComboboxProps) {
  const [open, setOpen] = React.useState(false)
  const [searchValue, setSearchValue] = React.useState("")

  const selectedAirport = value ? airports.find((airport) => airport.code === value) : null

  const handleSelect = (currentValue: string) => {
    const airport = airports.find((a) => a.code === currentValue)
    if (airport) {
      onSelect(airport)
      setOpen(false)
      setSearchValue("")
    }
  }

  const handleClear = () => {
    onSelect(null)
    setOpen(false)
    setSearchValue("")
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between h-10 bg-transparent"
          disabled={disabled}
        >
          {selectedAirport ? (
            <span className="flex items-center gap-2">
              <span className="font-semibold">{selectedAirport.code}</span>
              <span className="text-muted-foreground text-xs truncate">{selectedAirport.city}</span>
            </span>
          ) : (
            <span className="text-muted-foreground">{placeholder}</span>
          )}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[300px] p-0" align="start">
        <Command shouldFilter={false}>
          <CommandInput placeholder="Search airports..." value={searchValue} onValueChange={setSearchValue} />
          <CommandList>
            <CommandEmpty>No airport found.</CommandEmpty>
            <CommandGroup>
              {selectedAirport && (
                <CommandItem value={selectedAirport.code} onSelect={handleClear} className="text-destructive">
                  Clear selection
                </CommandItem>
              )}
              {airports
                .filter((airport) => {
                  if (!searchValue) return true
                  const search = searchValue.toLowerCase()
                  return (
                    airport.code.toLowerCase().includes(search) ||
                    airport.name.toLowerCase().includes(search) ||
                    airport.city.toLowerCase().includes(search) ||
                    airport.country.toLowerCase().includes(search)
                  )
                })
                .slice(0, 50)
                .map((airport) => (
                  <CommandItem key={airport.code} value={airport.code} onSelect={handleSelect}>
                    <Check className={cn("mr-2 h-4 w-4", value === airport.code ? "opacity-100" : "opacity-0")} />
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{airport.code}</span>
                        <span className="text-xs text-muted-foreground">{airport.city}</span>
                      </div>
                      <span className="text-xs text-muted-foreground truncate">{airport.name}</span>
                    </div>
                  </CommandItem>
                ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
