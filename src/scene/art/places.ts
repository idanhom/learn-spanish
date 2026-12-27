/** The settings a scene can be drawn in, and the places on the map of the colonia, with their spot on it (360 by 220). */
export const SETTINGS = [
  'fonda', 'street', 'street_night', 'square', 'kitchen', 'kitchen_day', 'kitchen_dark', 'door', 'terminal', 'hallway', 'room', 'window', 'window_night',
  'window_dark', 'blue_door', 'cafe', 'super', 'market', 'bus_stop',
] as const;
export type Setting = (typeof SETTINGS)[number];

export const MAP_PLACES = {
  fonda: { x: 70, y: 150 },
  blue_house: { x: 122, y: 150 },
  shop_house: { x: 214, y: 62 },
  school_house: { x: 74, y: 62 },
  church: { x: 292, y: 150 },
  university: { x: 316, y: 44 },
} as const;
export type MapPlace = keyof typeof MAP_PLACES;
