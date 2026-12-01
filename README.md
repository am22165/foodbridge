# FoodBridge: Save the Plate — Advanced Edition

A browser-based educational game about rescuing surplus food and delivering it to community partners.

## Run the game
1. Extract the ZIP archive.
2. Open `index.html` in a modern browser, or use VS Code Live Server.
3. Complete the three introductory pickups.
4. Scroll to **Advanced rescue operations** and complete the five campaign operations in order.

No build step, backend, or package installation is required. The game uses plain HTML, CSS, and JavaScript.

## Game modes
### Rescue day
Three introductory pickups (bakery, market, café) demonstrate the food-rescue workflow and show total kilograms and meal portions delivered.

### Advanced rescue operations
Five progressively harder operations introduce:
- **Time limit:** driving consumes in-game minutes.
- **Fuel budget:** each journey consumes fuel; running out ends the operation.
- **Vehicle capacity:** the van cannot carry more than the current operation's capacity. Return to the community hub to unload before collecting more.
- **Food freshness:** each pickup has a freshness window. The entire load must reach the hub before its items expire.
- **Cold chain:** selected operations allow an insulated box. It costs 2.0 L of fuel and adds 30 minutes to freshness windows.
- **Route planning:** pickup order changes travel distance, time, and fuel consumption.
- **Progression and score:** complete all pickups and deliveries to unlock the next operation and earn points.

## Controls
- **Pick up:** drive to a selected supplier and add its food to the van.
- **Return to community hub:** unload the current cargo. This is required to count pickups as delivered.
- **Restart operation:** reset the current level and try a different route.
- **Cold box:** activate before driving when the operation offers it.

## Learning outcomes
Players practise basic resource allocation, route planning, capacity management, time-window planning, and the relationship between food waste and community food access.

## Technical notes
- `index.html` — page structure and interface.
- `style.css` — responsive visual design.
- `game.js` — introductory rescue-day logic.
- `advanced.js` — advanced campaign, route costs, constraints, freshness, progression, and scoring.
- `FoodBridge_Advanced_Campaign_Report.pdf` — expansion design and test plan.

All locations, quantities, travel costs, and food rescue scenarios are illustrative game data, not live logistics data.


## Harder campaign update
The advanced campaign now enforces meaningful failure conditions:
- Fuel and time are consumed by travel, loading and unloading.
- Vehicle capacity is checked before every pickup.
- Food freshness is checked at handover; spoiled cargo is rejected.
- Temperature-sensitive orders benefit from the insulated cold box, which costs fuel to activate.
- Players can make several trips, but every return costs time and fuel.
- Each successful delivery earns a score based on portions, remaining freshness, fuel and time.
- Each operation receives a grade (S, A, B, C or D). A failed operation must be restarted.

The game remains a local browser simulation with illustrative distances, fuel consumption and timings.
