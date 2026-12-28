// Coordinates selected from official Colorado address points or the U.S. Census address-range geocoder.
// State of Colorado Public addresses were accessed on December 28, 2026 from
// https://gis.colorado.gov/public/rest/services/Address_and_Parcel
// Snowmass uses the facility’s published map location. UCCS uses a campus address point.
// Census fallback points represent the matched street address, not a city or ZIP centroid.
// Mountaineer Field House uses the physical facility address instead of the university mailing address.
export type CoordinateSource='colorado-address'|'census-street'|'venue-map';
export type GymPoint={address:string;lat:number;lon:number;coordinateSource:CoordinateSource};
export const gymPoints:Record<string,GymPoint>= {
  "Ritt Kellogg Climbing Gym (Colorado College)": {"address":"44 W Cache La Poudre St, Colorado Springs, CO 80903","lat":38.84715649800006,"lon":-104.82719245199996,"coordinateSource":"colorado-address"},
  "The Campus": {"address": "4699 Nautilus Ct S Unit 404, Boulder, CO 80301", "lat": 40.059621785, "lon": -105.205756075, "coordinateSource": "colorado-address"},
  "UCCS SOLE Climbing Wall": {"address": "1420 Austin Bluffs Pkwy, Colorado Springs, CO 80918", "lat": 38.892326033, "lon": -104.800062709, "coordinateSource": "colorado-address"},
  "Colorado School of Mines Student Recreation Center": {"address": "1651 Elm St, Golden, CO 80401", "lat": 39.749096238, "lon": -105.222799206, "coordinateSource": "colorado-address"},

  "Rifle Climbing Center": {"address": "139 W 3rd St, Rifle, CO 81650", "lat": 39.531305457, "lon": -107.784326146, "coordinateSource": "colorado-address"},
  "Ouray Adventure Center": {"address": "630 Main St, Ouray, CO 81427", "lat": 38.02346586, "lon": -107.671731368, "coordinateSource": "colorado-address"},
  "Fort Lewis College Student Life Center": {"address": "125 W Campus Ct, Durango, CO 81301", "lat": 37.277265287, "lon": -107.869949845, "coordinateSource": "colorado-address"},
  "Glenwood Springs Community Center": {"address": "100 Wulfsohn Rd, Glenwood Springs, CO 81601", "lat": 39.55211518952, "lon": -107.340870586025, "coordinateSource": "census-street"},
  "Cortez Recreation Center": {"address": "425 Roger Smith Ave, Cortez, CO 81321", "lat": 37.352695676, "lon": -108.569420468, "coordinateSource": "colorado-address"},
  "Red Brick Recreation Center": {"address": "110 E Hallam St Suite 135, Aspen, CO 81611", "lat": 39.193235529, "lon": -106.820970885, "coordinateSource": "colorado-address"},
  "Aspen Recreation Center": {"address": "861 Maroon Creek Rd, Aspen, CO 81611", "lat": 39.189556049, "lon": -106.851041235, "coordinateSource": "colorado-address"},
  "Snowmass Village Recreation Center": {"address": "2835 Brush Creek Rd, Snowmass Village, CO 81615", "lat": 39.2254629682411, "lon": -106.923214216458, "coordinateSource": "venue-map"},

  "ABC Kids Climbing": {
    "address": "1960 32nd St, Boulder, CO 80301",
    "lat": 40.021274,
    "lon": -105.25111,
    "coordinateSource": "colorado-address"
  },
  "Ascent Studio Climbing & Fitness": {
    "address": "2150 Joseph Allen Dr, Fort Collins, CO 80525",
    "lat": 40.559142,
    "lon": -105.040901,
    "coordinateSource": "colorado-address"
  },
  "Boulder Rock Club": {
    "address": "2829 Mapleton Ave, Boulder, CO 80301",
    "lat": 40.026078,
    "lon": -105.256756,
    "coordinateSource": "colorado-address"
  },
  "Carbondale Recreation and Community Center": {
    "address": "567 Colorado Ave, Carbondale, CO 81623",
    "lat": 39.401781,
    "lon": -107.212533,
    "coordinateSource": "census-street"
  },
  "CityROCK - Downtown": {
    "address": "21 N Nevada Ave, Colorado Springs, CO 80903",
    "lat": 38.834806,
    "lon": -104.821076,
    "coordinateSource": "colorado-address"
  },
  "CityROCK - North": {
    "address": "11541 Ent Parkway, Colorado Springs, CO 80921",
    "lat": 38.998249,
    "lon": -104.8105,
    "coordinateSource": "colorado-address"
  },
  "Climbing Collective - Greeley": {
    "address": "1516 8th Ave, Greeley, CO 80631",
    "lat": 40.414939,
    "lon": -104.69061,
    "coordinateSource": "colorado-address"
  },
  "Climbing Collective - Longmont": {
    "address": "155 Pinnacle St, Longmont, CO 80504",
    "lat": 40.162613,
    "lon": -105.041762,
    "coordinateSource": "colorado-address"
  },
  "Climbing Collective - Loveland": {
    "address": "1503 Taurus Ct, Loveland, CO 80537",
    "lat": 40.401378,
    "lon": -105.055918,
    "coordinateSource": "colorado-address"
  },
  "Colorado Academy": {
    "address": "3800 S Pierce St, Denver, CO 80235",
    "lat": 39.647644,
    "lon": -105.068368,
    "coordinateSource": "colorado-address"
  },
  "Durango Recreation Center": {
    "address": "2700 Main Ave, Durango, CO 81301",
    "lat": 37.294024,
    "lon": -107.871728,
    "coordinateSource": "colorado-address"
  },
  "Eagle Climbing + Fitness": {
    "address": "700 Chambers Ave A7, Eagle, CO 81631",
    "lat": 39.66068,
    "lon": -106.822952,
    "coordinateSource": "colorado-address"
  },
  "Estes Park Mountain Shop": {
    "address": "2050 Big Thompson Ave, Estes Park, CO 80517",
    "lat": 40.377487,
    "lon": -105.487328,
    "coordinateSource": "colorado-address"
  },
  "Estes Park Rock Climbing": {
    "address": "1230 Big Thompson Ave, Estes Park, CO 80517",
    "lat": 40.383134,
    "lon": -105.502084,
    "coordinateSource": "colorado-address"
  },
  "Fountain Valley School": {
    "address": "6155 Fountain Valley School Rd, Colorado Springs, CO 80911",
    "lat": 38.743493,
    "lon": -104.710332,
    "coordinateSource": "colorado-address"
  },
  "G1 Climbing + Fitness": {
    "address": "8845 W 116th Cir, Broomfield, CO 80021",
    "lat": 39.906436,
    "lon": -105.099607,
    "coordinateSource": "colorado-address"
  },
  "Grand Valley Climbing Gym": {
    "address": "611 25 Road, Grand Junction, CO 81505",
    "lat": 39.093446,
    "lon": -108.590769,
    "coordinateSource": "colorado-address"
  },
  "Gravity Lab": {
    "address": "732 CR 233, Durango, CO 81301",
    "lat": 37.229152,
    "lon": -107.808693,
    "coordinateSource": "colorado-address"
  },
  "Grip Bouldering": {
    "address": "716 Scarlet St, Grand Junction, CO 81505",
    "lat": 39.108056,
    "lon": -108.63746,
    "coordinateSource": "colorado-address"
  },
  "Gripstone Climbing & Fitness": {
    "address": "6220 Tutt Blvd, Colorado Springs, CO 80923",
    "lat": 38.922189,
    "lon": -104.718324,
    "coordinateSource": "colorado-address"
  },
  "Montrose High School": {
    "address": "600 S Selig Ave, Montrose, CO 81401",
    "lat": 38.473497,
    "lon": -107.872865,
    "coordinateSource": "colorado-address"
  },
  "Montrose Recreation District": {
    "address": "16350 Woodgate Rd, Montrose, CO 81401",
    "lat": 38.449229,
    "lon": -107.860133,
    "coordinateSource": "colorado-address"
  },
  "Movement - Baker": {
    "address": "1155 W 5th Ave, Denver, CO 80204",
    "lat": 39.725109,
    "lon": -105.002596,
    "coordinateSource": "colorado-address"
  },
  "Movement - Boulder": {
    "address": "2845 Valmont Rd, Boulder, CO 80301",
    "lat": 40.029611,
    "lon": -105.257545,
    "coordinateSource": "colorado-address"
  },
  "Movement - Centennial": {
    "address": "9657 E County Line Rd, Centennial, CO 80112",
    "lat": 39.566088,
    "lon": -104.876112,
    "coordinateSource": "census-street"
  },
  "Movement - Englewood": {
    "address": "1050 W Hampden Ave Ste 100, Englewood, CO 80110",
    "lat": 39.649829,
    "lon": -105.00069,
    "coordinateSource": "colorado-address"
  },
  "Movement - Golden": {
    "address": "700 Golden Ridge Rd, Golden, CO 80401",
    "lat": 39.728138,
    "lon": -105.207319,
    "coordinateSource": "colorado-address"
  },
  "Movement - RiNo": {
    "address": "3201 Walnut St Suite 107, Denver, CO 80205",
    "lat": 39.765262,
    "lon": -104.978673,
    "coordinateSource": "colorado-address"
  },
  "Ridgway Secondary School": {
    "address": "1200 Green St, Ridgway, CO 81432",
    "lat": 38.163757,
    "lon": -107.757053,
    "coordinateSource": "colorado-address"
  },
  "Salida Boulders": {
    "address": "148 E 1st St, Salida, CO 81201",
    "lat": 38.536012,
    "lon": -105.991218,
    "coordinateSource": "census-street"
  },
  "Springs Climbing Center": {
    "address": "4642 Northpark Dr, Colorado Springs, CO 80918",
    "lat": 38.89897,
    "lon": -104.827282,
    "coordinateSource": "colorado-address"
  },
  "Steamboat Climbing Collective": {
    "address": "2673 Jacob Cir Unit 300, Steamboat Springs, CO 80487",
    "lat": 40.507151,
    "lon": -106.858053,
    "coordinateSource": "census-street"
  },
  "The Spot - Boulder": {
    "address": "3240 Prairie Ave, Boulder, CO 80301",
    "lat": 40.02141,
    "lon": -105.25049,
    "coordinateSource": "colorado-address"
  },
  "The Spot - Denver": {
    "address": "1235 Delaware St, Denver, CO 80204",
    "lat": 39.735829,
    "lon": -104.993015,
    "coordinateSource": "census-street"
  },
  "The Spot - Golden": {
    "address": "1391 Brickyard Rd, Golden, CO 80403",
    "lat": 39.778394,
    "lon": -105.235157,
    "coordinateSource": "colorado-address"
  },
  "The Spot - Louisville": {
    "address": "1754 Dogwood St, Louisville, CO 80027",
    "lat": 39.965782,
    "lon": -105.116938,
    "coordinateSource": "colorado-address"
  },
  "The Spot - Thornton": {
    "address": "9499 Washington St Suite C, Thornton, CO 80229",
    "lat": 39.868356,
    "lon": -104.980063,
    "coordinateSource": "colorado-address"
  },
  "Western Colorado University": {
    "address": "Mountaineer Field House, 500 E Ruby Ave, Gunnison, CO 81231",
    "lat": 38.550089,
    "lon": -106.921188,
    "coordinateSource": "colorado-address"
  },
  "Whetstone Climbing": {
    "address": "220 Smokey St, Fort Collins, CO 80525",
    "lat": 40.506574,
    "lon": -105.075347,
    "coordinateSource": "census-street"
  },
  "The Lab": {
    "address": "1780 55th St Unit 200, Boulder, CO 80301",
    "lat": 40.016713,
    "lon": -105.224691,
    "coordinateSource": "colorado-address"
  },
  "Übergrippen - Castle Rock": {
    "address": "3690 Bilberry St, Castle Rock, CO 80109",
    "lat": 39.401208,
    "lon": -104.887395,
    "coordinateSource": "colorado-address"
  },
  "Übergrippen - Denver": {
    "address": "8610 E 21st Ave, Denver, CO 80238",
    "lat": 39.748586,
    "lon": -104.887563,
    "coordinateSource": "colorado-address"
  }
};
