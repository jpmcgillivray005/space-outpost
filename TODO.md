# Space Outpost TODO

## Turret upgrades

- [ ] Upgrade paths, with more damage and rate of fire at each level
  - Basic initial path, turrets gain a colored ring that indicates their level
- [ ] Popup panel for upgrades, shown when you select a placed turret
- [ ] Target priority option per turret: nearest, furthest, highest health

## Selling and moving

- [Done] Sell turrets
  - During build phase and never used: full refund
  - Used or sold during a wave : half the cost back
- [Done] Move turrets
  - During the build phase and never used: free
  - Used or moved during a wave: costs a fee

## Controls and UI

- [Done] Number keys (1, 2, 3, ...) select each turret type
- [Done] Enter or Space starts wave
- [ ] Can start multiple waves at once, needs secondary confirmation
- [Done] Selected turret button changes color
- [Done] Show the selected turret's name at the top, next to its cost

## Waves

- [Done] Procedurally generated waves that go on forever
  - Idea: a few ranges of wave numbers, each with a list of allowed enemy types and a minimum count

## Enemies

- [Done] Each enemy type has its own base health in the config, and waves scale it up
- [ ] More enemy types
- [ ] Armor: reduces explosive damage, but direct damage applies in full

## Art

- [ ] Art for the other turret types
- [ ] Art for each upgrade level

## Much later (complex)

- [ ] Maze mode: an open board instead of a set path
  - Start and end points, and enemies take the shortest route
  - Your buildings block the way, so you create the path

## From earlier

- [ ] Tests, starting with "fast turret damages a drone in range"
