/* =========================================================================
   Casa Athalia: site content
   All editable content lives here. main.js reads window.CASA.
   Image names refer to files in assets/img/<name>.webp (falls back to .jpg,
   then to a beige placeholder if neither exists).
   modePhotos: optional { sunset: "...", night: "..." } swaps the photo when
   the visitor switches the hero's Day / Sunset / Night mode.
   ========================================================================= */
window.CASA = {

  /* ---------------------------------------------------------------- contact */
  contact: {
    lines: ["Email and phone coming soon"], // TODO: client copy (email / phone)
    address: "Ilocos Sur coast, Philippines",
    mapsUrl: "https://maps.app.goo.gl/zPYa36A3hCzyjbUm8",          // Casa Athalia listing on Google Maps
    directionsUrl: "https://maps.app.goo.gl/zPYa36A3hCzyjbUm8",    // "Get directions" button (listing has a Directions button)
    coords: "17.3689° N, 120.4503° E"
  },

  social: [
    { label: "Facebook",  href: "#" }, // TODO: client Facebook URL
    { label: "Instagram", href: "#" }, // TODO: client Instagram URL
    { label: "TikTok",    href: "#" }  // TODO: client TikTok URL
  ],

  /* ------------------------------------------------------------------- hero */
  hero: {
    day:    { img: "front-day",    alt: "Casa Athalia's whitewashed front wall and A-frame villa in daylight" },
    sunset: { img: "front-sunset", alt: "Casa Athalia's front wall and A-frame villa under a pink sunset sky" },
    night:  { img: "front-night",  alt: "Casa Athalia's front wall and villa lit warmly at night" }
  },

  /* ------------------------------------------------------- 360° panoramas
     List the scene ids that have a file in assets/pano/<id>.jpg.
     Example: panoramas: ["entrance", "pool"]
     Scenes not listed here use the flat, drag-to-pan photo.            */
  panoramas: [],

  /* ------------------------------------------------------- walkthrough scenes
     pano: assets/pano/<id>.jpg (equirectangular 2:1). If missing, the flat
     photo is shown instead and can be dragged to pan.
     hotspots:
       pitch / yaw: position in the 360° panorama (degrees)
       x / y:       position in % on the flat fallback photo
     room: which floor-plan room lights up on the mini map              */
  scenes: [
    { id: "entrance", label: "Entrance", photo: "front-day", room: "entrance",
      modePhotos: { sunset: "front-sunset", night: "front-night" }, // follows the Day/Sunset/Night switch
      alt: "The arched entrance gate in the whitewashed front wall",
      hotspots: [
        { target: "room1-living", label: "Enter Room 1", x: 49, y: 50, pitch: -2, yaw: 0 },
        { target: "pool",         label: "Private pool", x: 75, y: 42, pitch: 2,  yaw: 45 }
      ] },
    { id: "room1-living", label: "Room 1 · Living", photo: "room-1-02", room: "room1",
      alt: "Living room with white sofa under a vaulted timber ceiling",
      hotspots: [
        { target: "room1-aframe", label: "Look up",       x: 40, y: 24, pitch: 30, yaw: -20 },
        { target: "pool",         label: "Out to the pool", x: 78, y: 52, pitch: 0, yaw: 80 }
      ] },
    { id: "room1-aframe", label: "Room 1 · A-frame", photo: "room-1-03", room: "room1",
      alt: "The A-frame living room with timber rafters and pendant lights",
      hotspots: [
        { target: "room1-sea", label: "Sea window", x: 66, y: 46, pitch: 0, yaw: 40 }
      ] },
    { id: "room1-sea", label: "Room 1 · Sea window", photo: "room-1-10", room: "room1",
      alt: "Living area facing tall windows toward the sea",
      hotspots: [
        { target: "room1-living", label: "Back to living", x: 30, y: 60, pitch: -5, yaw: -60 }
      ] },
    { id: "room2", label: "Room 2 · Master bedroom", photo: "room-2-01", room: "room2",
      alt: "Master bedroom with an arched niche headboard and bench",
      hotspots: [
        { target: "cr", label: "Comfort room", x: 22, y: 48, pitch: 0, yaw: -70 }
      ] },
    { id: "room3", label: "Room 3 · Two-bed room", photo: "room-3-02", room: "room3",
      alt: "Two-bed room with warm cove lighting and linen bedding",
      hotspots: [
        { target: "kitchen", label: "Outdoor kitchen", x: 72, y: 50, pitch: 0, yaw: 60 }
      ] },
    { id: "cr", label: "Comfort room", photo: "cr-01", room: "cr",
      alt: "Comfort room with a curved fluted vanity and arched mirrors",
      hotspots: [
        { target: "room2", label: "Room 2", x: 70, y: 50, pitch: 0, yaw: 60 }
      ] },
    { id: "pool", label: "Private Pool", photo: "pool-01", room: "pool",
      alt: "Private pool glowing at night beside the villa",
      hotspots: [
        { target: "kitchen",      label: "Outdoor kitchen", x: 70, y: 40, pitch: 2, yaw: 50 },
        { target: "room1-living", label: "Room 1",          x: 28, y: 44, pitch: 0, yaw: -50 }
      ] },
    { id: "kitchen", label: "Outdoor Kitchen", photo: "outdoor-kitchen-02", room: "kitchen",
      alt: "Outdoor kitchen island under a timber canopy with sea views",
      hotspots: [
        { target: "kitchen-dining", label: "Dining", x: 74, y: 52, pitch: 0, yaw: 70 }
      ] },
    { id: "kitchen-dining", label: "Outdoor Kitchen · Dining", photo: "outdoor-kitchen-04", room: "kitchen",
      alt: "Long outdoor dining table under a parasol by the sea",
      hotspots: [
        { target: "pool", label: "Private pool", x: 30, y: 56, pitch: -5, yaw: -60 }
      ] }
  ],

  /* ------------------------------------------------------------- spaces track */
  spaces: [
    { label: "Room 1 · Living",  photo: "room-1-02",          scene: "room1-living", alt: "Living room with white sofa under a vaulted timber ceiling" },
    { label: "Room 2 · Master",  photo: "room-2-01",          scene: "room2",        alt: "Master bedroom with an arched niche headboard" },
    { label: "Room 3 · Two beds", photo: "room-3-02",         scene: "room3",        alt: "Two-bed room with warm cove lighting" },
    { label: "Comfort room",     photo: "cr-01",              scene: "cr",           alt: "Comfort room with a curved fluted vanity" },
    { label: "Private Pool",     photo: "pool-02",            scene: "pool",         alt: "Private pool beside the villa at night" },
    { label: "Outdoor Kitchen",  photo: "outdoor-kitchen-02", scene: "kitchen",      alt: "Outdoor kitchen island under a timber canopy" }
  ],

  /* --------------------------------------------------------------- floor plan
     Geometry in design px inside the 764×496 plan frame.                  */
  rooms: [
    { id: "room2",    x: 20,  y: 20,  w: 208, h: 154, name: "Room 2",          sub: "MASTER BEDROOM",
      eyebrow: "Master bedroom", photo: "room-2-01", scene: "room2",
      alt: "Master bedroom with an arched niche headboard",
      desc: "A quiet arch of white plaster, linen and morning light." },           // TODO: client copy
    { id: "cr",       x: 228, y: 20,  w: 132, h: 154, name: "CR",              sub: "COMFORT ROOM",
      eyebrow: "Comfort room", photo: "cr-01", scene: "cr",
      alt: "Comfort room with a curved fluted vanity",
      desc: "Soft curves, warm cove light and cool stone underfoot." },           // TODO: client copy
    { id: "garden",   x: 360, y: 20,  w: 160, h: 154, name: "Garden",          sub: "GARDEN",
      eyebrow: "Garden", photo: "outdoor-kitchen-04", scene: "kitchen-dining",
      alt: "Long dining table among palms and greenery",
      desc: "Palms, shade and a long table for slow lunches." },                  // TODO: client copy
    { id: "room3",    x: 520, y: 20,  w: 224, h: 200, name: "Room 3",          sub: "TWO-BED ROOM",
      eyebrow: "Two-bed room", photo: "room-3-02", scene: "room3",
      alt: "Two-bed room with warm cove lighting",
      desc: "Two beds, golden light, room for friends to drift off." },          // TODO: client copy
    { id: "room1",    x: 20,  y: 174, w: 240, h: 184, name: "Room 1",          sub: "LIVING AREA",
      eyebrow: "Living area", photo: "room-1-05", scene: "room1-living",
      alt: "A-frame living room with timber rafters",
      desc: "A tall A-frame of timber and white, open to the breeze." },          // TODO: client copy
    { id: "pool",     x: 260, y: 174, w: 260, h: 184, name: "Pool",            sub: "PRIVATE POOL",
      eyebrow: "Private pool", photo: "pool-01", scene: "pool",
      alt: "Private pool glowing at night",
      desc: "The heart of the house, glowing after dark." },                      // TODO: client copy
    { id: "kitchen",  x: 520, y: 220, w: 224, h: 192, name: "Outdoor Kitchen", sub: "KITCHEN & DINING",
      eyebrow: "Kitchen & dining", photo: "outdoor-kitchen-02", scene: "kitchen",
      alt: "Outdoor kitchen island under a timber canopy",
      desc: "Cook in the open air, with the sea just past the counter." },       // TODO: client copy
    { id: "entrance", x: 20,  y: 358, w: 240, h: 54,  name: "Entrance",        sub: "ARRIVAL",
      eyebrow: "Arrival", photo: "front-day", scene: "entrance",
      modePhotos: { sunset: "front-sunset", night: "front-night" },
      alt: "The whitewashed front wall and arched gate",
      desc: "Through the arched gate, the noise of the road falls away." },     // TODO: client copy
    { id: "lawn",     x: 260, y: 358, w: 260, h: 54,  name: "Lawn",            sub: "LAWN",
      eyebrow: "Lawn", photo: "room-1-10", scene: "room1-sea",
      alt: "Living area opening toward the lawn and sea",
      desc: "Soft grass between the house and the shore." },                      // TODO: client copy
    { id: "beachfront", name: "Beachfront", sub: "SEA VIEW",
      eyebrow: "Beachfront · Sea view", photo: "front-sunset", scene: "room1-sea",
      alt: "The villa at sunset",
      desc: "Step off the lawn and onto the sand, with the sea at your feet." }  // TODO: client copy
  ],
  defaultRoom: "pool",

  /* ------------------------------------------------------------------ gallery
     Listed in column order for the 4-column desktop layout.
     h = design height at 252px column width (keeps the aspect ratio).    */
  gallery: [
    [ { img: "front-sunset", h: 176, alt: "The villa's front wall under a pink sunset" },
      { img: "room-2-03",    h: 335, alt: "Master bedroom with sheer curtains and a reading chair" },
      { img: "pool-02",      h: 403, alt: "Private pool lit at night beside a white arched wall" } ],
    [ { img: "room-1-08",    h: 335, alt: "Console table with woven baskets beneath tall A-frame windows" },
      { img: "room-1-05",    h: 403, alt: "A-frame living room with timber rafters and ceiling fan" },
      { img: "outdoor-kitchen-03", h: 335, alt: "Outdoor kitchen counter under a slatted timber ceiling" } ],
    [ { img: "pool-03",      h: 335, alt: "Pool deck and glass doors at night" },
      { img: "cr-02",        h: 335, alt: "Corridor of timber doors beside the comfort room" },
      { img: "room-3-03",    h: 335, alt: "Two-bed room with a wall-mounted TV and air conditioning" } ],
    [ { img: "outdoor-kitchen-04", h: 335, alt: "Outdoor dining table beneath a parasol by the sea" },
      { img: "room-1-10",    h: 335, alt: "Living room facing tall windows and the sea" },
      { img: "front-night",  h: 335, alt: "The villa glowing warmly at night" } ]
  ]
};
