"use client"

import { useState, useEffect } from "react"
import { Card, CardHeader, CardContent, CardFooter } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Plane, Clock, Search, Loader2, AlertCircle } from "lucide-react"
import { subMinutes, format, isBefore, isSameDay, startOfDay, parseISO } from "date-fns"
import { cn } from "@/lib/utils"
import { Alert, AlertDescription } from "@/components/ui/alert"

type FlightType = "domestic" | "international"

type FlightData = {
  flightNumber: string
  airline: string
  departure: {
    airport: string
    iata: string
    timezone: string // Added timezone field
    scheduled: string
    estimated: string | null
    delay: number | null
    gate: string | null
    terminal: string | null
  }
  arrival: {
    airport: string
    iata: string
    timezone: string // Added timezone field
    scheduled: string
    estimated: string | null
  }
  status: string
}

export default function Home() {
  const [flightType, setFlightType] = useState<FlightType>("domestic")
  const [boardingTime, setBoardingTime] = useState<Date | null>(null)
  const [commuteMinutes, setCommuteMinutes] = useState(30)
  const [arrivalWindowMinutes, setArrivalWindowMinutes] = useState(90)

  const [lookupFlightNumber, setLookupFlightNumber] = useState("")
  const [isLookingUp, setIsLookingUp] = useState(false)
  const [lookupError, setLookupError] = useState<string | null>(null)
  const [flightData, setFlightData] = useState<FlightData | null>(null)

  useEffect(() => {
    const now = new Date()
    now.setHours(now.getHours() + 3)
    now.setMinutes(0)
    setBoardingTime(now)
  }, [])

  useEffect(() => {
    // Fetch flight data on component mount if flightNumber is provided
    if (lookupFlightNumber.trim()) {
      handleFlightLookup()
    }
  }, [lookupFlightNumber])

  const handleFlightLookup = async () => {
    if (!lookupFlightNumber.trim()) {
      setLookupError("Please enter a flight number")
      return
    }

    setIsLookingUp(true)
    setLookupError(null)
    setFlightData(null)

    try {
      const response = await fetch(`/api/flight-lookup?flightNumber=${encodeURIComponent(lookupFlightNumber)}`)
      const data = await response.json()

      if (!response.ok) {
        setLookupError(data.error || "Failed to fetch flight data")
        return
      }

      console.log("[v0] Flight data received:", data)
      console.log("[v0] Departure timezone:", data.departure?.timezone)
      console.log("[v0] Scheduled departure:", data.departure?.scheduled)

      setFlightData(data)

      // Parse the time as local time by removing the timezone offset
      // AviationStack returns times like "2025-11-30T20:35:00+00:00" but 20:35 is local time, not UTC
      const scheduledTimeStr = data.departure?.estimated || data.departure.scheduled

      if (scheduledTimeStr) {
        // Remove everything after and including the "+" or "Z" to get local time
        const localTimeStr = scheduledTimeStr.split("+")[0].split("Z")[0]
        console.log("[v0] Cleaned time string:", localTimeStr)

        const departureTime = parseISO(localTimeStr)

        if (!isNaN(departureTime.getTime())) {
          console.log("[v0] Parsed local departure time:", format(departureTime, "h:mm a"))

          const estimatedBoardingTime = subMinutes(departureTime, 60)
          setBoardingTime(estimatedBoardingTime)

          const isDomestic = data.departure.airport === data.arrival.airport
          setFlightType(isDomestic ? "domestic" : "international")
          setArrivalWindowMinutes(isDomestic ? 90 : 180)
        } else {
          console.error("[v0] Invalid date parsed")
          setLookupError("Unable to parse flight time")
        }
      }
    } catch (error) {
      console.error("Flight lookup error:", error)
      setLookupError(error instanceof Error ? error.message : "Failed to look up flight")
    } finally {
      setIsLookingUp(false)
    }
  }

  const handleFlightTypeChange = (value: FlightType) => {
    setFlightType(value)
    setArrivalWindowMinutes(value === "domestic" ? 90 : 180)
  }

  const calculateLeaveTime = () => {
    if (!boardingTime) return null

    const arrivalTime = subMinutes(boardingTime, arrivalWindowMinutes)
    const leaveTime = subMinutes(arrivalTime, commuteMinutes + 15)

    return {
      leaveTime,
      arrivalTime,
      boardingDate: boardingTime,
      arrivalWindow: arrivalWindowMinutes,
      bufferMinutes: 15,
    }
  }

  const result = calculateLeaveTime()

  const shouldAlreadyBeGone = result && isBefore(result.leaveTime, new Date())
  const isYesterday = result && !isSameDay(result.leaveTime, startOfDay(new Date()))

  const incrementCommute = () => {
    setCommuteMinutes((prev) => Math.min(prev + 5, 240))
  }

  const decrementCommute = () => {
    setCommuteMinutes((prev) => Math.max(prev - 5, 0))
  }

  const incrementArrivalWindow = () => {
    setArrivalWindowMinutes((prev) => Math.min(prev + 15, 300))
  }

  const decrementArrivalWindow = () => {
    setArrivalWindowMinutes((prev) => Math.max(prev - 15, 30))
  }

  if (!boardingTime) {
    return null
  }

  return (
    <main className="min-h-screen bg-background flex items-center justify-center p-3 sm:p-4">
      <Card className="w-full max-w-2xl shadow-xl border-border">
        <CardHeader className="text-center space-y-2 pb-4 px-4 sm:px-6">
          <div className="flex items-center justify-center gap-2 mb-1">
            <Plane className="h-7 w-7 sm:h-6 sm:w-6 text-primary" />
            <h1 className="text-2xl sm:text-3xl font-bold text-textPrimary">When Should I Leave?</h1>
          </div>
          <p className="text-sm sm:text-base text-textSecondary">Calculate your optimal airport departure time</p>
        </CardHeader>

        <CardContent className="space-y-6 px-4 sm:px-6">
          <div className="space-y-4 pb-6 border-b border-border">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Search className="h-5 w-5 sm:h-4 sm:w-4 text-primary" />
                <Label htmlFor="lookup-flight" className="text-base sm:text-base font-semibold">
                  Look up by flight number (optional)
                </Label>
              </div>
              <p className="text-sm sm:text-xs text-muted-foreground">Auto-fill boarding time and route details</p>
              <p className="text-sm sm:text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded p-3 sm:p-2">
                Note: Free tier only supports real-time flight lookups for today's flights
              </p>
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-2">
                <Input
                  id="lookup-flight"
                  placeholder="e.g., AA1234, DL567, UA890"
                  value={lookupFlightNumber}
                  onChange={(e) => {
                    setLookupFlightNumber(e.target.value.toUpperCase())
                    setLookupError(null)
                  }}
                  className="h-12 sm:h-11 uppercase text-base"
                  disabled={isLookingUp}
                />
                <Button
                  onClick={handleFlightLookup}
                  disabled={isLookingUp || !lookupFlightNumber.trim()}
                  className="h-12 sm:h-11 px-6 bg-primary hover:bg-primary/90 transition-colors w-full sm:w-auto"
                >
                  {isLookingUp ? (
                    <>
                      <Loader2 className="h-5 w-5 sm:h-4 sm:w-4 mr-2 animate-spin" />
                      Looking up...
                    </>
                  ) : (
                    <>
                      <Search className="h-5 w-5 sm:h-4 sm:w-4 mr-2" />
                      Lookup
                    </>
                  )}
                </Button>
              </div>
              {lookupError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-5 w-5 sm:h-4 sm:w-4" />
                  <AlertDescription className="text-sm">{lookupError}</AlertDescription>
                </Alert>
              )}
            </div>
          </div>

          {flightData && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-5 sm:p-4 bg-gradient-to-br from-cyan-50 to-cyan-100/50 rounded-lg border-2 border-cyan-200 space-y-2 sm:space-y-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock className="h-5 w-5 sm:h-4 sm:w-4 text-cyan-700" />
                    <p className="text-sm font-semibold text-cyan-900">Boarding Time</p>
                  </div>
                  <p className="text-4xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-cyan-600">
                    {flightData.departure.scheduled
                      ? (() => {
                          try {
                            const timeStr = flightData.departure.scheduled.split("+")[0].split("Z")[0]
                            const time = parseISO(timeStr)
                            return format(subMinutes(time, 60), "h:mm a")
                          } catch {
                            return "N/A"
                          }
                        })()
                      : "N/A"}
                  </p>
                  <p className="text-sm sm:text-xs text-cyan-700/70">
                    {flightData.departure.scheduled
                      ? (() => {
                          try {
                            const timeStr = flightData.departure.scheduled.split("+")[0].split("Z")[0]
                            const time = parseISO(timeStr)
                            return format(time, "MMMM d, yyyy")
                          } catch {
                            return ""
                          }
                        })()
                      : ""}
                  </p>
                  <p className="text-sm sm:text-xs text-cyan-700/60 mt-1">
                    {flightData.departure.timezone
                      ? flightData.departure.timezone.split("/")[1]?.replace("_", " ")
                      : ""}{" "}
                    time
                  </p>
                  <p className="text-sm sm:text-xs text-cyan-700/60">Estimated 1 hour before departure</p>
                </div>

                <div className="p-5 sm:p-4 bg-muted/50 rounded-lg border-2 border-border space-y-2 sm:space-y-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Plane className="h-5 w-5 sm:h-4 sm:w-4 text-textSecondary" />
                    <p className="text-sm font-semibold text-textPrimary">Scheduled Departure</p>
                  </div>
                  <p className="text-4xl sm:text-3xl md:text-4xl font-bold text-textPrimary">
                    {flightData.departure.scheduled
                      ? (() => {
                          try {
                            const timeStr = flightData.departure.scheduled.split("+")[0].split("Z")[0]
                            const time = parseISO(timeStr)
                            return format(time, "h:mm a")
                          } catch {
                            return "N/A"
                          }
                        })()
                      : "N/A"}
                  </p>
                  <p className="text-sm sm:text-xs text-textSecondary">
                    {flightData.departure.scheduled
                      ? (() => {
                          try {
                            const timeStr = flightData.departure.scheduled.split("+")[0].split("Z")[0]
                            const time = parseISO(timeStr)
                            return format(time, "MMMM d, yyyy")
                          } catch {
                            return ""
                          }
                        })()
                      : ""}
                  </p>
                  <p className="text-sm sm:text-xs text-muted-foreground mt-1">
                    {flightData.departure.timezone
                      ? flightData.departure.timezone.split("/")[1]?.replace("_", " ")
                      : ""}{" "}
                    time
                  </p>
                </div>
              </div>

              <div className="p-5 sm:p-4 bg-muted/30 rounded-lg space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <p className="text-base sm:text-sm font-semibold text-textPrimary">
                      {flightData.airline} {flightData.flightNumber}
                    </p>
                    <p className="text-sm sm:text-xs text-textSecondary break-words">
                      {flightData.departure.airport} ({flightData.departure.iata}) → {flightData.arrival.airport} (
                      {flightData.arrival.iata})
                    </p>
                  </div>
                  <div className="text-right space-y-1 shrink-0">
                    {flightData.status && (
                      <div
                        className={`inline-flex items-center px-3 py-1.5 sm:px-2 sm:py-1 rounded-full text-sm sm:text-xs font-medium ${
                          flightData.status === "active" || flightData.status === "scheduled"
                            ? "bg-green-100 text-green-800"
                            : flightData.status === "cancelled"
                              ? "bg-red-100 text-red-800"
                              : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {flightData.status}
                      </div>
                    )}
                    {flightData.departure.delay && (
                      <p className="text-sm sm:text-xs text-amber-600 font-medium">
                        Delayed: +{flightData.departure.delay} min
                      </p>
                    )}
                  </div>
                </div>
                {(flightData.departure.gate || flightData.departure.terminal) && (
                  <div className="flex gap-4 text-sm sm:text-xs text-textSecondary">
                    {flightData.departure.terminal && <p>Terminal: {flightData.departure.terminal}</p>}
                    {flightData.departure.gate && <p>Gate: {flightData.departure.gate}</p>}
                  </div>
                )}
              </div>
            </>
          )}

          {!flightData && (
            <div className="relative py-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="bg-surface px-4 text-muted-foreground font-medium">OR</span>
              </div>
            </div>
          )}

          {flightData && result && (
            <div className="space-y-6 pt-6">
              <div className="text-center space-y-3">
                <div className="flex items-center justify-center gap-2 text-muted-foreground">
                  <Clock className="h-6 w-6 sm:h-5 sm:w-5" />
                  <span className="text-base sm:text-sm font-medium uppercase tracking-wide">Leave by</span>
                </div>
                <div className="text-7xl sm:text-6xl md:text-7xl font-bold text-primary animate-in fade-in duration-300">
                  {format(result.leaveTime, "h:mm a")}
                </div>
                {isYesterday && <div className="text-base sm:text-sm text-muted-foreground font-medium">Yesterday</div>}
              </div>

              <div className="bg-muted/30 rounded-lg p-5 sm:p-4 space-y-3 text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground text-base sm:text-sm">Arrive at airport</span>
                  <span className="font-semibold text-lg sm:text-base">{format(result.arrivalTime, "h:mm a")}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground text-base sm:text-sm">Boarding starts</span>
                  <span className="font-semibold text-lg sm:text-base">{format(result.boardingDate, "h:mm a")}</span>
                </div>
                <div className="h-px bg-border my-2" />
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground text-base sm:text-sm">Commute time</span>
                  <span className="font-medium text-base sm:text-sm">{commuteMinutes} min</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground text-base sm:text-sm">Safety buffer</span>
                  <span className="font-medium text-base sm:text-sm">{result.bufferMinutes} min</span>
                </div>
              </div>

              <div className="relative py-4">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-border"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="bg-surface px-4 text-muted-foreground font-medium">Adjust Details</span>
                </div>
              </div>
            </div>
          )}

          {!flightData && result && (
            <div className="space-y-6 pt-6 border-t-2">
              <div className="text-center space-y-3">
                <div className="flex items-center justify-center gap-2 text-muted-foreground">
                  <Clock className="h-6 w-6 sm:h-5 sm:w-5" />
                  <span className="text-base sm:text-sm font-medium uppercase tracking-wide">Leave by</span>
                </div>
                <div className="text-7xl sm:text-6xl md:text-7xl font-bold text-primary animate-in fade-in duration-300">
                  {format(result.leaveTime, "h:mm a")}
                </div>
                {isYesterday && <div className="text-base sm:text-sm text-muted-foreground font-medium">Yesterday</div>}
              </div>

              <div className="bg-muted/30 rounded-lg p-5 sm:p-4 space-y-3 text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground text-base sm:text-sm">Arrive at airport</span>
                  <span className="font-semibold text-lg sm:text-base">{format(result.arrivalTime, "h:mm a")}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground text-base sm:text-sm">Boarding starts</span>
                  <span className="font-semibold text-lg sm:text-base">{format(result.boardingDate, "h:mm a")}</span>
                </div>
                <div className="h-px bg-border my-2" />
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground text-base sm:text-sm">Commute time</span>
                  <span className="font-medium text-base sm:text-sm">{commuteMinutes} min</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground text-base sm:text-sm">Safety buffer</span>
                  <span className="font-medium text-base sm:text-sm">{result.bufferMinutes} min</span>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Label className="text-base font-semibold">Flight Type</Label>
            </div>
            <ToggleGroup
              type="single"
              value={flightType}
              onValueChange={(value) => value && handleFlightTypeChange(value as FlightType)}
              className="grid grid-cols-2 gap-3 sm:gap-2 w-full"
            >
              <ToggleGroupItem
                value="domestic"
                className="data-[state=on]:bg-primary data-[state=on]:text-primary-foreground h-14 sm:h-11 transition-all hover:bg-primary hover:text-primary-foreground text-base sm:text-sm"
              >
                Domestic
              </ToggleGroupItem>
              <ToggleGroupItem
                value="international"
                className="data-[state=on]:bg-primary data-[state=on]:text-primary-foreground h-14 sm:h-11 transition-all hover:bg-primary hover:text-primary-foreground text-base sm:text-sm"
              >
                International
              </ToggleGroupItem>
            </ToggleGroup>
          </div>

          <div className="space-y-3">
            <Label htmlFor="boarding-time" className="text-base font-semibold">
              Boarding Time
            </Label>
            <Input
              id="boarding-time"
              type="time"
              value={boardingTime && !isNaN(boardingTime.getTime()) ? format(boardingTime, "HH:mm") : "00:00"}
              onChange={(e) => {
                const time = e.target.value
                const [hours, minutes] = time.split(":").map(Number)
                const newBoardingTime = new Date()
                newBoardingTime.setHours(hours, minutes, 0, 0)
                setBoardingTime(newBoardingTime)
              }}
              className="h-14 sm:h-12 text-xl sm:text-lg transition-all focus-visible:ring-2"
              required
            />
          </div>

          <div className="space-y-3">
            <div>
              <Label htmlFor="arrival-window" className="text-base font-semibold">
                How early do you want to arrive?
              </Label>
              <p className="text-sm sm:text-xs text-muted-foreground mt-1">Time from airport arrival to boarding</p>
            </div>
            <div className="bg-accent/10 border border-accent/20 rounded-lg p-4 sm:p-3 text-sm">
              <div className="flex items-start gap-3 sm:gap-2">
                <svg
                  className="h-6 w-6 sm:h-5 sm:w-5 text-accent shrink-0 mt-0.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <div>
                  <p className="font-medium text-textPrimary text-base sm:text-sm leading-relaxed">
                    {flightType === "international"
                      ? "For international flights, it's recommended to arrive 3 hours in advance."
                      : "For domestic flights, it's recommended to arrive 2 hours in advance."}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4 sm:gap-3">
              <Button
                variant="outline"
                size="icon"
                onClick={decrementArrivalWindow}
                disabled={arrivalWindowMinutes <= 30}
                className="h-14 w-14 sm:h-12 sm:w-12 shrink-0 transition-all hover:scale-105 active:scale-95 bg-transparent text-xl sm:text-base"
              >
                -
              </Button>
              <div className="flex-1 text-center">
                <div className="text-5xl sm:text-4xl font-bold text-primary transition-all">{arrivalWindowMinutes}</div>
                <div className="text-base sm:text-sm text-muted-foreground mt-1">minutes</div>
              </div>
              <Button
                variant="outline"
                size="icon"
                onClick={incrementArrivalWindow}
                disabled={arrivalWindowMinutes >= 300}
                className="h-14 w-14 sm:h-12 sm:w-12 shrink-0 transition-all hover:scale-105 active:scale-95 text-xl sm:text-base"
              >
                +
              </Button>
            </div>

            <div className="flex gap-3 sm:gap-2 justify-center flex-wrap">
              {[60, 90, 120, 180].map((preset) => (
                <Button
                  key={preset}
                  variant={arrivalWindowMinutes === preset ? "default" : "outline"}
                  size="sm"
                  onClick={() => setArrivalWindowMinutes(preset)}
                  className={cn(
                    "transition-all hover:scale-105 active:scale-95 hover:bg-primary hover:text-primary-foreground h-11 sm:h-9 px-5 sm:px-3 text-base sm:text-sm",
                    arrivalWindowMinutes === preset && "text-primary-foreground",
                  )}
                >
                  {preset}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <Label htmlFor="commute-time" className="text-base font-semibold">
                How long does it take to get to the airport?
              </Label>
              <p className="text-sm sm:text-xs text-muted-foreground mt-1">Include parking or shuttle time</p>
            </div>
            <div className="flex items-center gap-4 sm:gap-3">
              <Button
                variant="outline"
                size="icon"
                onClick={decrementCommute}
                disabled={commuteMinutes <= 0}
                className="h-14 w-14 sm:h-12 sm:w-12 shrink-0 transition-all hover:scale-105 active:scale-95 bg-transparent text-xl sm:text-base"
              >
                -
              </Button>
              <div className="flex-1 text-center">
                <div className="text-5xl sm:text-4xl font-bold text-primary transition-all">{commuteMinutes}</div>
                <div className="text-base sm:text-sm text-muted-foreground mt-1">minutes</div>
              </div>
              <Button
                variant="outline"
                size="icon"
                onClick={incrementCommute}
                disabled={commuteMinutes >= 240}
                className="h-14 w-14 sm:h-12 sm:w-12 shrink-0 transition-all hover:scale-105 active:scale-95 text-xl sm:text-base"
              >
                +
              </Button>
            </div>

            <div className="flex gap-3 sm:gap-2 justify-center flex-wrap">
              {[15, 30, 45, 60].map((preset) => (
                <Button
                  key={preset}
                  variant={commuteMinutes === preset ? "default" : "outline"}
                  size="sm"
                  onClick={() => setCommuteMinutes(preset)}
                  className={cn(
                    "transition-all hover:scale-105 active:scale-95 hover:bg-primary hover:text-primary-foreground h-11 sm:h-9 px-5 sm:px-3 text-base sm:text-sm",
                    commuteMinutes === preset && "text-primary-foreground",
                  )}
                >
                  {preset}
                </Button>
              ))}
            </div>
          </div>

          {!flightData && shouldAlreadyBeGone && (
            <div className="p-5 sm:p-4 bg-orange-50 border border-orange-200 rounded-lg flex items-start gap-3">
              <AlertCircle className="h-6 w-6 sm:h-5 sm:w-5 text-orange-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-medium text-orange-900 text-base sm:text-sm">You should already be on your way</p>
                <p className="text-sm text-orange-700 leading-relaxed">
                  Based on your inputs, you should have left by {format(result.leaveTime, "h:mm a")}. Consider leaving
                  immediately or adjusting your flight details.
                </p>
              </div>
            </div>
          )}
        </CardContent>

        <CardFooter className="text-center text-sm sm:text-xs text-muted-foreground pt-4 border-t border-border px-4 sm:px-6">
          Built with v0 by Vercel
        </CardFooter>
      </Card>
    </main>
  )
}
