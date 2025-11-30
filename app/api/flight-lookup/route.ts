import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const flightNumber = searchParams.get("flightNumber")

  if (!flightNumber) {
    return NextResponse.json({ error: "Flight number is required" }, { status: 400 })
  }

  const apiKey = process.env.AVIATIONSTACK_API_KEY

  if (!apiKey) {
    return NextResponse.json(
      { error: "API key not configured. Please add AVIATIONSTACK_API_KEY to your environment variables." },
      { status: 500 },
    )
  }

  try {
    // Free tier only supports real-time flight lookups without date filtering
    const url = `https://api.aviationstack.com/v1/flights?access_key=${apiKey}&flight_iata=${flightNumber}`

    console.log("[v0] Fetching real-time flight data for:", flightNumber)
    const response = await fetch(url)

    const responseText = await response.text()
    console.log("[v0] API response status:", response.status)
    console.log("[v0] API response (first 200 chars):", responseText.substring(0, 200))

    if (!response.ok) {
      // Try to parse as JSON for structured error, fallback to text
      let errorMessage = responseText
      try {
        const errorData = JSON.parse(responseText)
        if (errorData.error?.code === "function_access_restricted") {
          errorMessage =
            "This feature requires a paid AviationStack subscription. The free tier only supports basic real-time flight lookups."
        } else {
          errorMessage = errorData.error?.message || errorData.message || responseText
        }
      } catch {
        // Not JSON, use text as-is
      }
      return NextResponse.json({ error: `API error: ${errorMessage}` }, { status: response.status })
    }

    let data
    try {
      data = JSON.parse(responseText)
    } catch (parseError) {
      console.error("[v0] Failed to parse API response as JSON:", parseError)
      return NextResponse.json(
        { error: "Invalid response from flight API. Please check your API key and try again." },
        { status: 500 },
      )
    }

    if (data.error) {
      console.error("[v0] API returned error:", data.error)
      if (data.error.code === "function_access_restricted") {
        return NextResponse.json(
          {
            error:
              "This feature requires a paid AviationStack subscription. The free tier only supports basic real-time flight lookups.",
          },
          { status: 403 },
        )
      }
      return NextResponse.json({ error: data.error.message || "Failed to fetch flight data" }, { status: 400 })
    }

    if (!data.data || data.data.length === 0) {
      console.log("[v0] No flights found for:", flightNumber)
      return NextResponse.json(
        { error: "Flight not found. Please check the flight number and try again." },
        { status: 404 },
      )
    }

    // Get the most relevant flight (first result)
    const flight = data.data[0]
    console.log("[v0] Flight found:", flight.flight.iata)

    const flightInfo = {
      flightNumber: flight.flight.iata || flight.flight.number,
      airline: flight.airline.name,
      departure: {
        airport: flight.departure.airport,
        iata: flight.departure.iata,
        timezone: flight.departure.timezone, // Add timezone info
        scheduled: flight.departure.scheduled, // Keep as ISO string
        estimated: flight.departure.estimated,
        delay: flight.departure.delay,
        gate: flight.departure.gate,
        terminal: flight.departure.terminal,
      },
      arrival: {
        airport: flight.arrival.airport,
        iata: flight.arrival.iata,
        timezone: flight.arrival.timezone, // Add timezone info
        scheduled: flight.arrival.scheduled,
        estimated: flight.arrival.estimated,
      },
      status: flight.flight_status,
    }

    console.log("[v0] Departure timezone:", flight.departure.timezone)
    console.log("[v0] Scheduled departure:", flight.departure.scheduled)

    return NextResponse.json(flightInfo)
  } catch (error) {
    console.error("[v0] Flight lookup error:", error)
    return NextResponse.json({ error: "Failed to fetch flight data. Please try again later." }, { status: 500 })
  }
}
