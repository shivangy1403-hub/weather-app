# SkyCast: React Weather App

City search, current location, current weather, 24-hour and 7-day forecast, and °C/°F. Made with React and the Open-Meteo API.

## Test cases

| No. | Steps | Expected result | Result |
|---|---|---|---|
| 1 | Open the app for the first time | Greater Noida weather shows | |
| 2 | Search "Delhi" | Delhi weather shows | |
| 3 | Search with an empty box | "Please type a city name." | |
| 4 | Search "xyzabc123" | "City not found." | |
| 5 | Tap My location and allow | Local weather shows | |
| 6 | Tap My location and deny | Error message shows | |
| 7 | Tap Show °F | All temperatures change | |
| 8 | Refresh the page | Last city stays | |
| 9 | Turn off internet, tap Refresh | "No internet connection." | |
