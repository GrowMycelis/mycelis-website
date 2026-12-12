// Customer catalogue from the design packing lists. Prices in NZ cents.
import {unitPrices,kitPrices,familyOf} from './retail.mjs?v=starter249';
import {currentParts} from './current-parts.mjs?v=starter249';
import {gardenKits} from './garden-kits.mjs?v=starter249';
export const products = [
  {
    "id": "starter",
    "group": "Growing kits",
    "name": "Starter",
    "variant": "",
    "unit": "1 complete kit",
    "description": "A two-position garden for a first grow. Includes 2 removable trays and 3 seed mats.",
    "price": 1900,
    "status": "Awaiting validation",
    "stock": null,
    "image": "assets/virelis/kits/starter-concept.webp",
    "positions": 2,
    "mats": 3,
    "contents": [
      [
        "Base panel",
        "Starter / Twin",
        1
      ],
      [
        "Growing tray",
        "R35 removable insert",
        2
      ],
      [
        "Seed mat",
        "80 x 80 mm; varieties per order",
        3
      ]
    ]
  },
  {
    "id": "window",
    "group": "Growing kits",
    "name": "Window",
    "variant": "",
    "unit": "1 complete kit",
    "description": "Three growing positions in a narrow windowsill row. Includes 3 removable trays and 6 seed mats.",
    "price": 3200,
    "status": "Awaiting validation",
    "stock": null,
    "image": "assets/virelis/kits/window-concept.webp",
    "positions": 3,
    "mats": 6,
    "contents": [
      [
        "Base panel",
        "Window / Left twin",
        1
      ],
      [
        "Base panel",
        "Window / Right end",
        1
      ],
      [
        "Growing tray",
        "R35 removable insert",
        3
      ],
      [
        "Tray holder",
        "R38 retaining holder",
        1
      ],
      [
        "Shelf rail",
        "R37 two-pin rail",
        2
      ],
      [
        "Support rod",
        "R33 matched-band section",
        4
      ],
      [
        "Seed mat",
        "80 x 80 mm; varieties per order",
        6
      ]
    ]
  },
  {
    "id": "steps",
    "group": "Growing kits",
    "name": "Steps",
    "variant": "",
    "unit": "1 complete kit",
    "description": "Three trays rise from ground level through a half-step to a full step. Includes 3 removable trays and 6 seed mats.",
    "price": 4300,
    "status": "Awaiting validation",
    "stock": null,
    "image": "assets/virelis/kits/steps-concept.webp",
    "positions": 3,
    "mats": 6,
    "contents": [
      [
        "Base panel",
        "Steps / Low end",
        1
      ],
      [
        "Base panel",
        "Steps / Middle",
        1
      ],
      [
        "Base panel",
        "Steps / High end",
        1
      ],
      [
        "Growing tray",
        "R35 removable insert",
        3
      ],
      [
        "Tray holder",
        "R38 retaining holder",
        2
      ],
      [
        "Shelf rail",
        "R37 two-pin rail",
        4
      ],
      [
        "Support rod",
        "R33 matched-band section",
        6
      ],
      [
        "Seed mat",
        "80 x 80 mm; varieties per order",
        6
      ]
    ]
  },
  {
    "id": "terrace",
    "group": "Growing kits",
    "name": "Terrace",
    "variant": "",
    "unit": "1 complete kit",
    "description": "Four growing positions in a compact terraced garden. Includes 4 removable trays and 9 seed mats.",
    "price": 5200,
    "status": "Awaiting validation",
    "stock": null,
    "image": "assets/virelis/kits/terrace-concept.webp",
    "positions": 4,
    "mats": 9,
    "contents": [
      [
        "Base panel",
        "Terrace / Square",
        1
      ],
      [
        "Growing tray",
        "R35 removable insert",
        4
      ],
      [
        "Tray holder",
        "R38 retaining holder",
        2
      ],
      [
        "Shelf rail",
        "R37 two-pin rail",
        4
      ],
      [
        "Support rod",
        "R33 matched-band section",
        6
      ],
      [
        "Seed mat",
        "80 x 80 mm; varieties per order",
        9
      ]
    ]
  },
  {
    "id": "ladder",
    "group": "Growing kits",
    "name": "Ladder",
    "variant": "",
    "unit": "1 complete kit",
    "description": "Six growing positions in two staggered runs. Includes 6 removable trays and 12 seed mats.",
    "price": 6900,
    "status": "Awaiting validation",
    "stock": null,
    "image": "assets/virelis/kits/ladder-concept.webp",
    "positions": 6,
    "mats": 12,
    "contents": [
      [
        "Base panel",
        "Ladder / Left square",
        1
      ],
      [
        "Base panel",
        "Ladder / Right return",
        1
      ],
      [
        "Growing tray",
        "R35 removable insert",
        6
      ],
      [
        "Tray holder",
        "R38 retaining holder",
        5
      ],
      [
        "Shelf rail",
        "R37 two-pin rail",
        10
      ],
      [
        "Support rod",
        "R33 matched-band section",
        25
      ],
      [
        "Seed mat",
        "80 x 80 mm; varieties per order",
        12
      ]
    ]
  },
  {
    "id": "canopy",
    "group": "Growing kits",
    "name": "Canopy",
    "variant": "",
    "unit": "1 complete kit",
    "description": "Seven growing positions across two angled wings with a fitted centre panel. Includes 7 removable trays and 15 seed mats.",
    "price": 7900,
    "status": "Awaiting validation",
    "stock": null,
    "image": "assets/virelis/kits/canopy-concept.webp",
    "positions": 7,
    "mats": 15,
    "contents": [
      [
        "Base panel",
        "Canopy / Left",
        1
      ],
      [
        "Base panel",
        "Canopy / Right",
        1
      ],
      [
        "Base panel",
        "Canopy / Centre infill",
        1
      ],
      [
        "Growing tray",
        "R35 removable insert",
        7
      ],
      [
        "Tray holder",
        "R38 retaining holder",
        5
      ],
      [
        "Shelf rail",
        "R37 two-pin rail",
        10
      ],
      [
        "Support rod",
        "R33 matched-band section",
        23
      ],
      [
        "Seed mat",
        "80 x 80 mm; varieties per order",
        15
      ]
    ]
  },
  {
    "id": "treehouse",
    "group": "Growing kits",
    "name": "Treehouse",
    "variant": "",
    "unit": "1 complete kit",
    "description": "Nine growing positions at staggered heights across an asymmetric base. Includes 9 removable trays and 18 seed mats.",
    "price": 9900,
    "status": "Awaiting validation",
    "stock": null,
    "image": "assets/virelis/kits/treehouse-concept.webp",
    "positions": 9,
    "mats": 18,
    "contents": [
      [
        "Base panel",
        "Treehouse / Left",
        1
      ],
      [
        "Base panel",
        "Treehouse / Right",
        1
      ],
      [
        "Base panel",
        "Treehouse / Tail",
        1
      ],
      [
        "Base panel",
        "Treehouse / Centre infill",
        1
      ],
      [
        "Growing tray",
        "R35 removable insert",
        9
      ],
      [
        "Tray holder",
        "R38 retaining holder",
        7
      ],
      [
        "Shelf rail",
        "R37 two-pin rail",
        14
      ],
      [
        "Support rod",
        "R33 matched-band section",
        34
      ],
      [
        "Seed mat",
        "80 x 80 mm; varieties per order",
        18
      ]
    ]
  },
  {
    "id": "removable-growing-tray",
    "group": "Parts",
    "name": "Removable growing tray",
    "variant": "",
    "unit": "1 tray",
    "description": "Lift out your crop for watering, cleaning or harvest. Fits one 80 × 80 mm mat and the Mycelis retaining holder.",
    "price": null,
    "status": "Awaiting validation",
    "stock": null
  },
  {
    "id": "retaining-tray-holder",
    "group": "Parts",
    "name": "Retaining tray holder",
    "variant": "",
    "unit": "1 holder",
    "description": "Holds one removable growing tray on two elevated shelf rails. Ground-level trays do not use a holder.",
    "price": null,
    "status": "Awaiting validation",
    "stock": null
  },
  {
    "id": "shelf-rail",
    "group": "Parts",
    "name": "Shelf rail",
    "variant": "",
    "unit": "1 rail",
    "description": "Two matching shelf rails support one raised retaining holder. Choose one for a replacement or two for a pair.",
    "price": null,
    "status": "Awaiting validation",
    "stock": null
  },
  {
    "id": "universal-support-rod",
    "group": "Parts",
    "name": "Universal support rod",
    "variant": "",
    "unit": "1 rod section",
    "description": "Stack matching rod sections to extend a post. Two mounting bands let the same shelf rail sit at either height.",
    "price": null,
    "status": "Awaiting validation",
    "stock": null
  },
  {
    "id": "grid-base-1-x-1",
    "group": "Bases",
    "name": "Grid base",
    "variant": "1 × 1",
    "unit": "1 matched base set",
    "description": "A base for a rectangular garden. Choose the footprint in tray positions.",
    "price": null,
    "status": "Awaiting validation",
    "stock": null
  },
  {
    "id": "grid-base-2-x-1",
    "group": "Bases",
    "name": "Grid base",
    "variant": "2 × 1",
    "unit": "1 matched base set",
    "description": "A base for a rectangular garden. Choose the footprint in tray positions.",
    "price": null,
    "status": "Awaiting validation",
    "stock": null
  },
  {
    "id": "grid-base-3-x-1",
    "group": "Bases",
    "name": "Grid base",
    "variant": "3 × 1",
    "unit": "1 matched base set",
    "description": "A base for a rectangular garden. Choose the footprint in tray positions.",
    "price": null,
    "status": "Awaiting validation",
    "stock": null
  },
  {
    "id": "grid-base-2-x-2",
    "group": "Bases",
    "name": "Grid base",
    "variant": "2 × 2",
    "unit": "1 matched base set",
    "description": "A base for a rectangular garden. Choose the footprint in tray positions.",
    "price": null,
    "status": "Awaiting validation",
    "stock": null
  },
  {
    "id": "grid-base-3-x-2",
    "group": "Bases",
    "name": "Grid base",
    "variant": "3 × 2",
    "unit": "1 matched base set",
    "description": "A base for a rectangular garden. Choose the footprint in tray positions.",
    "price": null,
    "status": "Awaiting validation",
    "stock": null
  },
  {
    "id": "grid-base-3-x-3",
    "group": "Bases",
    "name": "Grid base",
    "variant": "3 × 3",
    "unit": "1 matched base set",
    "description": "A base for a rectangular garden. Choose the footprint in tray positions.",
    "price": null,
    "status": "Awaiting validation",
    "stock": null
  },
  {
    "id": "contour-base-set-canopy",
    "group": "Bases",
    "name": "Contour base set",
    "variant": "Canopy",
    "unit": "1 matched panel set",
    "description": "The recessed base for the Canopy layout, including its flush-fitting centre infill.",
    "price": null,
    "status": "Awaiting validation",
    "stock": null
  },
  {
    "id": "canopy-base-panel-left-wing",
    "group": "Replacement parts",
    "name": "Canopy base panel",
    "variant": "Left wing",
    "unit": "1 replacement panel",
    "description": "Replacement left wing for the Canopy contour base. Select the panel marked on your assembly diagram.",
    "price": null,
    "status": "Awaiting validation",
    "stock": null
  },
  {
    "id": "canopy-base-panel-right-wing",
    "group": "Replacement parts",
    "name": "Canopy base panel",
    "variant": "Right wing",
    "unit": "1 replacement panel",
    "description": "Replacement right wing for the Canopy contour base. Select the panel marked on your assembly diagram.",
    "price": null,
    "status": "Awaiting validation",
    "stock": null
  },
  {
    "id": "canopy-base-panel-centre-infill",
    "group": "Replacement parts",
    "name": "Canopy base panel",
    "variant": "Centre infill",
    "unit": "1 replacement panel",
    "description": "Replacement centre infill for the Canopy contour base. Select the panel marked on your assembly diagram.",
    "price": null,
    "status": "Awaiting validation",
    "stock": null
  },
  {
    "id": "contour-base-set-treehouse",
    "group": "Bases",
    "name": "Contour base set",
    "variant": "Treehouse",
    "unit": "1 matched panel set",
    "description": "The recessed base for the Treehouse layout, including its flush-fitting centre infill.",
    "price": null,
    "status": "Awaiting validation",
    "stock": null
  },
  {
    "id": "treehouse-base-panel-left-wing",
    "group": "Replacement parts",
    "name": "Treehouse base panel",
    "variant": "Left wing",
    "unit": "1 replacement panel",
    "description": "Replacement left wing for the Treehouse contour base. Select the panel marked on your assembly diagram.",
    "price": null,
    "status": "Awaiting validation",
    "stock": null
  },
  {
    "id": "treehouse-base-panel-right-wing",
    "group": "Replacement parts",
    "name": "Treehouse base panel",
    "variant": "Right wing",
    "unit": "1 replacement panel",
    "description": "Replacement right wing for the Treehouse contour base. Select the panel marked on your assembly diagram.",
    "price": null,
    "status": "Awaiting validation",
    "stock": null
  },
  {
    "id": "treehouse-base-panel-centre-infill",
    "group": "Replacement parts",
    "name": "Treehouse base panel",
    "variant": "Centre infill",
    "unit": "1 replacement panel",
    "description": "Replacement centre infill for the Treehouse contour base. Select the panel marked on your assembly diagram.",
    "price": null,
    "status": "Awaiting validation",
    "stock": null
  },
  {
    "id": "treehouse-base-panel-tail-extension",
    "group": "Replacement parts",
    "name": "Treehouse base panel",
    "variant": "Tail extension",
    "unit": "1 replacement panel",
    "description": "Replacement tail extension for the Treehouse contour base. Select the panel marked on your assembly diagram.",
    "price": null,
    "status": "Awaiting validation",
    "stock": null
  },
  {
    "id": "curved-base-connector-30",
    "group": "Expansion parts",
    "name": "Curved base connector",
    "variant": "30°",
    "unit": "1 connector",
    "description": "Turn a compatible base run through 30° while keeping the standard rod spacing at the next growing section.",
    "price": null,
    "status": "Awaiting validation",
    "stock": null
  },
  {
    "id": "curved-base-connector-60",
    "group": "Expansion parts",
    "name": "Curved base connector",
    "variant": "60°",
    "unit": "1 connector",
    "description": "Turn a compatible base run through 60° while keeping the standard rod spacing at the next growing section.",
    "price": null,
    "status": "Awaiting validation",
    "stock": null
  },
  {
    "id": "curved-base-connector-90",
    "group": "Expansion parts",
    "name": "Curved base connector",
    "variant": "90°",
    "unit": "1 connector",
    "description": "Turn a compatible base run through 90° while keeping the standard rod spacing at the next growing section.",
    "price": null,
    "status": "Awaiting validation",
    "stock": null
  },
  {
    "id": "variety-tag-broccoli-for-micros",
    "group": "Accessories",
    "name": "Variety tag",
    "variant": "Broccoli for Micros",
    "unit": "1 tag",
    "description": "A removable Broccoli for Micros label for a centre hole on the tray holder.",
    "price": null,
    "status": "Awaiting validation",
    "stock": null
  },
  {
    "id": "variety-tag-radish-rambo",
    "group": "Accessories",
    "name": "Variety tag",
    "variant": "Radish Rambo",
    "unit": "1 tag",
    "description": "A removable Radish Rambo label for a centre hole on the tray holder.",
    "price": null,
    "status": "Awaiting validation",
    "stock": null
  },
  {
    "id": "variety-tag-tasty-tendrils-pea",
    "group": "Accessories",
    "name": "Variety tag",
    "variant": "Tasty Tendrils Pea",
    "unit": "1 tag",
    "description": "A removable Tasty Tendrils Pea label for a centre hole on the tray holder.",
    "price": null,
    "status": "Awaiting validation",
    "stock": null
  },
  {
    "id": "variety-tag-dark-dragon-pak-choi",
    "group": "Accessories",
    "name": "Variety tag",
    "variant": "Dark Dragon Pak Choi",
    "unit": "1 tag",
    "description": "A removable Dark Dragon Pak Choi label for a centre hole on the tray holder.",
    "price": null,
    "status": "Awaiting validation",
    "stock": null
  },
  {
    "id": "variety-tag-purple-kohlrabi",
    "group": "Accessories",
    "name": "Variety tag",
    "variant": "Purple Kohlrabi",
    "unit": "1 tag",
    "description": "A removable Purple Kohlrabi label for a centre hole on the tray holder.",
    "price": null,
    "status": "Awaiting validation",
    "stock": null
  },
  {
    "id": "variety-tag-moss-curled-cress",
    "group": "Accessories",
    "name": "Variety tag",
    "variant": "Moss Curled Cress",
    "unit": "1 tag",
    "description": "A removable Moss Curled Cress label for a centre hole on the tray holder.",
    "price": null,
    "status": "Awaiting validation",
    "stock": null
  },
  {
    "id": "variety-tag-sunflower",
    "group": "Accessories",
    "name": "Variety tag",
    "variant": "Sunflower",
    "unit": "1 tag",
    "description": "A removable Sunflower label for a centre hole on the tray holder.",
    "price": null,
    "status": "Awaiting validation",
    "stock": null
  },
  {
    "id": "variety-tag-coriander-picante",
    "group": "Accessories",
    "name": "Variety tag",
    "variant": "Coriander Picante",
    "unit": "1 tag",
    "description": "A removable Coriander Picante label for a centre hole on the tray holder.",
    "price": null,
    "status": "Awaiting validation",
    "stock": null
  },
  {
    "id": "variety-tag-basil-sweet-genovese",
    "group": "Accessories",
    "name": "Variety tag",
    "variant": "Basil Sweet Genovese",
    "unit": "1 tag",
    "description": "A removable Basil Sweet Genovese label for a centre hole on the tray holder.",
    "price": null,
    "status": "Awaiting validation",
    "stock": null
  },
  {
    "id": "variety-tag-bulls-blood-beet",
    "group": "Accessories",
    "name": "Variety tag",
    "variant": "Bull’s Blood Beet",
    "unit": "1 tag",
    "description": "A removable Bull’s Blood Beet label for a centre hole on the tray holder.",
    "price": null,
    "status": "Awaiting validation",
    "stock": null
  },
  {
    "id": "variety-tag-spinach-santana-f1",
    "group": "Accessories",
    "name": "Variety tag",
    "variant": "Spinach Santana F1",
    "unit": "1 tag",
    "description": "A removable Spinach Santana F1 label for a centre hole on the tray holder.",
    "price": null,
    "status": "Awaiting validation",
    "stock": null
  },
  {
    "id": "variety-tag-amaranth-garnet-red",
    "group": "Accessories",
    "name": "Variety tag",
    "variant": "Amaranth Garnet Red",
    "unit": "1 tag",
    "description": "A removable Amaranth Garnet Red label for a centre hole on the tray holder.",
    "price": null,
    "status": "Awaiting validation",
    "stock": null
  },
  {
    "id": "watering-bottle",
    "group": "Accessories",
    "name": "Watering bottle",
    "variant": "",
    "unit": "1 bottle",
    "description": "A squeeze bottle for hand-watering your seed mats.",
    "price": 300,
    "status": "Awaiting validation",
    "stock": null
  },
  {
    "id": "microgreen-seed-mats-broccoli-for-micros",
    "group": "Seed mats",
    "name": "Microgreen seed mats",
    "variant": "Broccoli for Micros",
    "unit": "80 × 80 mm mats",
    "description": "Grow Broccoli for Micros in your removable Mycelis tray. Choose your varieties when ordering refills.",
    "price": null,
    "status": "Awaiting validation",
    "stock": null
  },
  {
    "id": "microgreen-seed-mats-radish-rambo",
    "group": "Seed mats",
    "name": "Microgreen seed mats",
    "variant": "Radish Rambo",
    "unit": "80 × 80 mm mats",
    "description": "Grow Radish Rambo in your removable Mycelis tray. Choose your varieties when ordering refills.",
    "price": null,
    "status": "Awaiting validation",
    "stock": null
  },
  {
    "id": "microgreen-seed-mats-tasty-tendrils-pea",
    "group": "Seed mats",
    "name": "Microgreen seed mats",
    "variant": "Tasty Tendrils Pea",
    "unit": "80 × 80 mm mats",
    "description": "Grow Tasty Tendrils Pea in your removable Mycelis tray. Choose your varieties when ordering refills.",
    "price": null,
    "status": "Awaiting validation",
    "stock": null
  },
  {
    "id": "microgreen-seed-mats-dark-dragon-pak-choi",
    "group": "Seed mats",
    "name": "Microgreen seed mats",
    "variant": "Dark Dragon Pak Choi",
    "unit": "80 × 80 mm mats",
    "description": "Grow Dark Dragon Pak Choi in your removable Mycelis tray. Choose your varieties when ordering refills.",
    "price": null,
    "status": "Awaiting validation",
    "stock": null
  },
  {
    "id": "microgreen-seed-mats-purple-kohlrabi",
    "group": "Seed mats",
    "name": "Microgreen seed mats",
    "variant": "Purple Kohlrabi",
    "unit": "80 × 80 mm mats",
    "description": "Grow Purple Kohlrabi in your removable Mycelis tray. Choose your varieties when ordering refills.",
    "price": null,
    "status": "Awaiting validation",
    "stock": null
  },
  {
    "id": "microgreen-seed-mats-moss-curled-cress",
    "group": "Seed mats",
    "name": "Microgreen seed mats",
    "variant": "Moss Curled Cress",
    "unit": "80 × 80 mm mats",
    "description": "Grow Moss Curled Cress in your removable Mycelis tray. Choose your varieties when ordering refills.",
    "price": null,
    "status": "Awaiting validation",
    "stock": null
  },
  {
    "id": "microgreen-seed-mats-sunflower",
    "group": "Seed mats",
    "name": "Microgreen seed mats",
    "variant": "Sunflower",
    "unit": "80 × 80 mm mats",
    "description": "Grow Sunflower in your removable Mycelis tray. Choose your varieties when ordering refills.",
    "price": null,
    "status": "Awaiting validation",
    "stock": null
  },
  {
    "id": "microgreen-seed-mats-coriander-picante",
    "group": "Seed mats",
    "name": "Microgreen seed mats",
    "variant": "Coriander Picante",
    "unit": "80 × 80 mm mats",
    "description": "Grow Coriander Picante in your removable Mycelis tray. Choose your varieties when ordering refills.",
    "price": null,
    "status": "Awaiting validation",
    "stock": null
  },
  {
    "id": "microgreen-seed-mats-basil-sweet-genovese",
    "group": "Seed mats",
    "name": "Microgreen seed mats",
    "variant": "Basil Sweet Genovese",
    "unit": "80 × 80 mm mats",
    "description": "Grow Basil Sweet Genovese in your removable Mycelis tray. Choose your varieties when ordering refills.",
    "price": null,
    "status": "Awaiting validation",
    "stock": null
  },
  {
    "id": "microgreen-seed-mats-bulls-blood-beet",
    "group": "Seed mats",
    "name": "Microgreen seed mats",
    "variant": "Bull’s Blood Beet",
    "unit": "80 × 80 mm mats",
    "description": "Grow Bull’s Blood Beet in your removable Mycelis tray. Choose your varieties when ordering refills.",
    "price": null,
    "status": "Awaiting validation",
    "stock": null
  },
  {
    "id": "microgreen-seed-mats-spinach-santana-f1",
    "group": "Seed mats",
    "name": "Microgreen seed mats",
    "variant": "Spinach Santana F1",
    "unit": "80 × 80 mm mats",
    "description": "Grow Spinach Santana F1 in your removable Mycelis tray. Choose your varieties when ordering refills.",
    "price": null,
    "status": "Awaiting validation",
    "stock": null
  },
  {
    "id": "microgreen-seed-mats-amaranth-garnet-red",
    "group": "Seed mats",
    "name": "Microgreen seed mats",
    "variant": "Amaranth Garnet Red",
    "unit": "80 × 80 mm mats",
    "description": "Grow Amaranth Garnet Red in your removable Mycelis tray. Choose your varieties when ordering refills.",
    "price": null,
    "status": "Awaiting validation",
    "stock": null
  },
  {
    "id": "long-window",
    "group": "Growing kits",
    "name": "Long Window",
    "variant": "",
    "unit": "1 complete kit",
    "description": "Four growing positions in a windowsill row.",
    "price": 1900,
    "status": "Awaiting validation",
    "stock": null,
    "image": "assets/virelis/kits/long-window-card-v10.webp",
    "positions": 4,
    "mats": 9,
    "contents": [
      [
        "Grid base",
        "3 × 1",
        1
      ],
      [
        "Grid base",
        "1 × 1",
        1
      ],
      [
        "Small base connector",
        "Standard",
        1
      ],
      [
        "Growing tray",
        "R35 removable insert",
        4
      ],
      [
        "Seed mat",
        "80 x 80 mm; varieties per order",
        9
      ]
    ]
  },
  {
    "id": "tower",
    "group": "Growing kits",
    "name": "Tower",
    "variant": "",
    "unit": "1 complete kit",
    "description": "Three growing positions stacked on a single footprint.",
    "price": 1900,
    "status": "Awaiting validation",
    "stock": null,
    "image": "assets/virelis/kits/tower-card-v10.webp",
    "positions": 3,
    "mats": 6,
    "contents": [
      [
        "Grid base",
        "1 × 1",
        1
      ],
      [
        "Tray holder",
        "R38 retaining holder",
        2
      ],
      [
        "Shelf rail",
        "R37 two-pin rail",
        4
      ],
      [
        "Support rod",
        "R33 matched-band section",
        8
      ],
      [
        "Growing tray",
        "R35 removable insert",
        3
      ],
      [
        "Seed mat",
        "80 x 80 mm; varieties per order",
        6
      ]
    ]
  },
  {
    "id": "window-baseplate",
    "name": "Window baseplate",
    "group": "Bases",
    "variant": "",
    "unit": "1 piece",
    "description": "Matched base for the Window garden.",
    "price": null,
    "stock": null,
    "status": "Awaiting validation"
  },
  {
    "id": "small-base-connector",
    "name": "Small base connector",
    "group": "Parts",
    "variant": "",
    "unit": "1 piece",
    "description": "Connects adjoining base sections.",
    "price": null,
    "stock": null,
    "status": "Awaiting validation"
  }
];

products.push({id:'spray-bottle',group:'Accessories',name:'Spray bottle',variant:'',unit:'1 bottle',description:'Replacement 120 ml mini trigger sprayer. One is included with each complete garden unless you skip it at checkout.',price:500,stock:null,status:'Awaiting validation'});
for(const p of products)p.price=unitPrices[familyOf(p.id)]??kitPrices[p.id]??p.price;

// Keep retired IDs readable in saved carts, with checkout held.
for(const product of products) if(product.group==='Growing kits') product.held=true;
const legacyOrder=Object.keys(kitPrices);
products.sort((a,b)=>(legacyOrder.includes(a.id)?legacyOrder.indexOf(a.id):99)-(legacyOrder.includes(b.id)?legacyOrder.indexOf(b.id):99));
products.unshift(...gardenKits);
for(const part of currentParts){
  const existing=products.find(p=>p.id===part.id);
  if(existing)Object.assign(existing,part);
  else products.push({...part,group:'Parts',variant:'',unit:'1 piece',stock:null,status:'Awaiting validation'});
}
export const partIds=currentParts.map(p=>p.id);
