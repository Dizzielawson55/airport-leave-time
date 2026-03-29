# ✈️ When Should I Leave?

A simple web app that calculates the best time to leave for the airport based on your boarding time, flight type, and commute duration.

Built as a portfolio project to demonstrate end-to-end product delivery:
problem discovery → UX design → logic implementation → deployment.

Live: Visit https://airport-leave-time.vercel.app/ to interact with the calculator and find when you should leave.

---

## 🧠 The Problem

Travelers often misjudge when to leave for the airport.

Most apps show boarding or departure time, but don’t translate that into:
- Recommended airport arrival buffers
- Real commute times
- Domestic vs international differences

This leads to:
- Leaving far too early and wasting time
- Leaving too late and increasing stress or missed flights

---

## ✅ The Solution

**When Should I Leave?** answers one simple question:

> “When do I need to leave *home* to comfortably catch my flight?”

Users can:
- Enter boarding time manually or look up a flight by number
- Toggle domestic vs international flight rules
- Add their commute to the airport
- Choose buffer comfort levels
- Instantly see their ideal leave time

---

## ✨ Core Features

- ✍️ Manual flight entry
- 🔎 Flight lookup via Aviationstack API
- 🛫 Automatic domestic vs international detection
- ⏱ Real-time leave-time calculations
- ⚡ Commute presets (15 / 30 / 45 / 60 minutes)
- 📊 Smart default values for fast setup
- 🗺 One-click Google Maps route deep-link (if enabled)
- 🎨 Clean **Air Terminal Minimal** UX palette

---

## 🧮 Calculation Logic

Arrival targets:

- **Domestic:** 90 minutes before boarding
- **International:** 180 minutes before boarding

Universal buffer:
- +15 minutes

Calculation:
leaveTime = boardingTime
- arrivalTarget
- commuteMinutes
- bufferMinutes


---

## 🛠 Tech Stack

- **Next.js (App Router)**
- **React**
- **Tailwind CSS**
- **shadcn/ui components**
- **date-fns / dayjs** for time handling
- **Aviationstack API** for live flight lookup
- **Vercel** for hosting and deployment

---

