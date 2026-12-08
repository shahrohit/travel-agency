/* Seeds the database with an admin user, site settings and sample travel content.
 * Run with `npm run db:seed`. Safe to re-run: it clears content tables first
 * (enquiries and users are kept). */
import "dotenv/config";
import bcrypt from "bcryptjs";
import { eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as s from "./schema";

const u = (id: string, w = 1600) =>
  `https://images.unsplash.com/photo-${id}?w=${w}&q=80&auto=format&fit=crop`;

export const IMG = {
  amaDablam: u("1454496522488-7a8e488e8606"),
  amaDablamPeak: u("1486911278844-a81c5267e227"),
  everestStupa: u("1544735716-392fe2489ffa"),
  trekkers: u("1551632811-561732d1e306"),
  swayambhu: u("1558799401-1dcba79834c2"),
  boudhaAerial: u("1605640840605-14ac1855827b"),
  machhapuchhre: u("1571401835393-8c5f35328320"),
  prayerWheels: u("1526712318848-5f38e2740d44"),
  rafting: u("1530866495561-507c9faab2ed"),
  lakeSunset: u("1553856622-d1b352e9a211"),
  tajMahal: u("1524492412937-b28074a5d7da"),
  tajArch: u("1548013146-72479768bada"),
  cycling: u("1576858574144-9ae1ebcf5ae5"),
  cycling2: u("1541625602330-2277a4c46182"),
  horse: u("1598091383021-15ddea10925d"),
  snowTrek: u("1626621341517-bbf3d9990a23"),
  rangeSunset: u("1585409677983-0f6c41ca9c3b"),
  seaOfClouds: u("1506905925346-21bda4d32df4"),
  peakGlow: u("1533130061792-64b345e4a833"),
  valley: u("1464822759023-fed622ff2c3b"),
  greenHills: u("1469474968028-56623f02e42e"),
  boatLake: u("1476514525535-07fb3b4ae5f1"),
  turquoiseLake: u("1501785888041-af3ef285b470"),
  desertRoad: u("1500530855697-b586d89ba3ee"),
  tigersNest: u("1578556881786-851d4b79cb73"),
  paragliding: u("1601024445121-e5b82f020549"),
  iceClimb: u("1520208422220-d12a3c588e6c"),
  hikerFjord: u("1568454537842-d933259bb258"),
  hikerRidge: u("1519904981063-b0cf448d479e"),
  sunriseView: u("1533587851505-d119e13fa0d7"),
  tent: u("1504280390367-361c6d9f38f4"),
  map: u("1503221043305-f7498f8b7888"),
};

const settings: s.SiteSettings = {
  siteName: "Himalayabliss",
  tagline: "Handcrafted Himalayan journeys from Pokhara",
  heroTitle: "Find your trail in the Himalayas",
  heroSubtitle:
    "Treks, tours and adventures across Nepal, Bhutan, Tibet and India — planned by local experts who live at the foot of the mountains.",
  heroImage: IMG.seaOfClouds,
  address: "Lakeside-6, Pokhara, Nepal",
  phone: "+977 9806605868",
  whatsapp: "9779806605868",
  email: "contact@himalayablisstravel.com",
  enquiryEmail: process.env.ENQUIRY_TO || "contact@himalayablisstravel.com",
  facebook: "https://facebook.com",
  instagram: "https://instagram.com",
  youtube: "https://youtube.com",
  tiktok: "https://tiktok.com",
  tripadvisor: "https://tripadvisor.com",
  googleReviews: "https://maps.google.com",
  mapEmbedUrl:
    "https://www.openstreetmap.org/export/embed.html?bbox=83.94%2C28.19%2C83.99%2C28.23&layer=mapnik",
  ctaTitle: "Plan your next Himalayan journey",
  ctaText:
    "Tell us your dates, group size and the kind of trip you want. We'll shape an itinerary around you — no booking fees, no obligation.",
};

type TourSeed = {
  title: string;
  summary: string;
  destination: string;
  activity: string;
  region?: string;
  days: number;
  difficulty: (typeof s.difficulties)[number];
  price?: number;
  oldPrice?: number;
  cover: string;
  gallery?: string[];
  featured?: boolean;
  priceOnRequest?: boolean;
  facts?: Partial<{
    maxElevation: string;
    bestSeason: string;
    transportation: string;
    tripType: string;
    startEnd: string;
    accommodation: string;
    meals: string;
    permits: string;
    groupSize: string;
  }>;
  highlights?: string[];
  itinerary?: {
    title: string;
    altitude?: string;
    duration?: string;
    description: string;
  }[];
  faqs?: { q: string; a: string }[];
  sections?: { title: string; content: string }[];
};

const slug = (v: string) =>
  v
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const defaultInclusions: s.InclusionGroup[] = [
  {
    title: "Accommodation & meals",
    items: [
      "Hotel accommodation in Kathmandu/Pokhara on twin-share basis with breakfast",
      "Best available lodges or teahouses during the trip",
      "Breakfast, lunch and dinner on trekking days",
    ],
  },
  {
    title: "Guide & staff",
    items: [
      "Licensed, English-speaking local guide",
      "Porter service (1 porter for 2 guests) on treks",
      "Staff salary, insurance, food and accommodation",
    ],
  },
  {
    title: "Transport & permits",
    items: [
      "All ground transport listed in the itinerary",
      "All required national park and conservation permits",
      "Government taxes and service charges",
    ],
  },
];

const defaultExclusions = [
  "International flights and Nepal visa fees",
  "Travel and rescue insurance",
  "Personal expenses such as drinks, snacks, hot showers and Wi-Fi",
  "Tips for guides, porters and drivers",
  "Anything not listed under inclusions",
];

const genericFaqs = (title: string) => [
  {
    q: `Is the ${title} suitable for beginners?`,
    a: "Yes, as long as you are in reasonable health and can walk for several hours a day. We pace the trip to the group and build in rest where needed.",
  },
  {
    q: "Can the itinerary be customised?",
    a: "Absolutely. Every trip can be shortened, extended or combined with other activities. Send us an inquiry with your preferences and we'll tailor it.",
  },
  {
    q: "Do I need travel insurance?",
    a: "We strongly recommend insurance that covers medical treatment and, for high-altitude trips, helicopter evacuation up to the maximum altitude of the trip.",
  },
  {
    q: "How do I reserve this trip?",
    a: "Send an inquiry with your preferred dates. Our team replies within 24 hours to confirm availability and share the next steps — there's no payment on the website.",
  },
];

function genericItinerary(t: TourSeed) {
  if (t.itinerary) return t.itinerary;
  if (t.days === 1)
    return [
      {
        title: `${t.title}`,
        duration: "6–8 hours",
        description:
          "Morning pickup from your hotel and a briefing with your guide. Spend the day on the activity with plenty of time for photos and a local lunch, then return to your hotel in the late afternoon.",
      },
    ];
  return Array.from({ length: t.days }, (_, i) => {
    if (i === 0)
      return {
        title: "Arrival and trip briefing",
        description:
          "Meet your guide, check equipment and go over the plan for the days ahead. Evening at leisure.",
      };
    if (i === t.days - 1)
      return {
        title: "Return and farewell",
        description:
          "Wrap up the journey and transfer back to your hotel. Farewell dinner with the team in the evening.",
      };
    return {
      title: `Day ${i + 1} on the trail`,
      duration: "5–6 hours",
      description:
        "A full day of exploring with your guide: changing landscapes, village stops and time to take in the views before settling in for the night.",
    };
  });
}

const destinationsData = [
  {
    name: "Pokhara",
    tagline: "Lakes, sunrise views and adventure capital",
    image: IMG.machhapuchhre,
    featured: true,
  },
  {
    name: "Kathmandu",
    tagline: "Temples, stupas and medieval squares",
    image: IMG.boudhaAerial,
    featured: true,
  },
  {
    name: "Annapurna",
    tagline: "Classic trekking among giants",
    image: IMG.rangeSunset,
    featured: true,
  },
  {
    name: "Everest",
    tagline: "Walk to the foot of the world's highest peak",
    image: IMG.everestStupa,
    featured: true,
  },
  {
    name: "Muktinath",
    tagline: "Sacred temple beyond the Himalayas",
    image: IMG.desertRoad,
    featured: true,
  },
  {
    name: "Lumbini",
    tagline: "Birthplace of the Buddha",
    image: IMG.swayambhu,
    featured: false,
  },
  {
    name: "Bhutan",
    tagline: "The last Himalayan kingdom",
    image: IMG.tigersNest,
    featured: true,
  },
  {
    name: "Tibet",
    tagline: "Monasteries on the roof of the world",
    image: IMG.prayerWheels,
    featured: true,
  },
  {
    name: "India",
    tagline: "Golden Triangle and beyond",
    image: IMG.tajMahal,
    featured: true,
  },
];

const activitiesData = [
  {
    name: "Trekking",
    tagline: "Multi-day treks across Nepal's best trails",
    image: IMG.trekkers,
    featured: true,
  },
  {
    name: "Hiking",
    tagline: "Short hikes and village walks",
    image: IMG.hikerRidge,
    featured: true,
  },
  {
    name: "Sightseeing Tours",
    tagline: "Guided city and heritage tours",
    image: IMG.swayambhu,
    featured: true,
  },
  {
    name: "Mountain Biking",
    tagline: "Single-track and village trails",
    image: IMG.cycling,
    featured: true,
  },
  {
    name: "Helicopter Tours",
    tagline: "Fly to base camp in a morning",
    image: IMG.seaOfClouds,
    featured: true,
  },
  {
    name: "Paragliding",
    tagline: "Soar above Phewa Lake",
    image: IMG.paragliding,
    featured: true,
  },
  {
    name: "Rafting",
    tagline: "White water on Himalayan rivers",
    image: IMG.rafting,
    featured: true,
  },
  {
    name: "Jeep Tours",
    tagline: "Overland trips to Mustang and beyond",
    image: IMG.desertRoad,
    featured: false,
  },
  {
    name: "Peak Climbing",
    tagline: "Your first Himalayan summit",
    image: IMG.iceClimb,
    featured: false,
  },
  {
    name: "Horse Riding",
    tagline: "Ride through rice terraces",
    image: IMG.horse,
    featured: false,
  },
  {
    name: "Cultural Tours",
    tagline: "Multi-country heritage journeys",
    image: IMG.tajArch,
    featured: false,
  },
];

const regionsData = [
  {
    name: "Everest Region",
    tagline: "Sherpa villages and the Khumbu glacier",
    image: IMG.amaDablam,
  },
  {
    name: "Annapurna Region",
    tagline: "From rhododendron forests to high passes",
    image: IMG.machhapuchhre,
  },
  {
    name: "Langtang Region",
    tagline: "The valley of glaciers, close to Kathmandu",
    image: IMG.valley,
  },
  {
    name: "Manaslu Region",
    tagline: "Remote circuit around the eighth-highest peak",
    image: IMG.peakGlow,
  },
  {
    name: "Mustang Region",
    tagline: "Desert canyons of the former kingdom of Lo",
    image: IMG.desertRoad,
  },
];

const toursData: TourSeed[] = [
  {
    title: "Everest Base Camp Trek",
    summary:
      "The classic 12-day trek through Sherpa villages to the foot of Everest and the sunrise viewpoint of Kala Patthar.",
    destination: "Everest",
    activity: "Trekking",
    region: "Everest Region",
    days: 12,
    difficulty: "Moderately difficult",
    price: 1410,
    oldPrice: 1600,
    cover: IMG.amaDablam,
    gallery: [
      IMG.amaDablamPeak,
      IMG.everestStupa,
      IMG.trekkers,
      IMG.peakGlow,
      IMG.snowTrek,
    ],
    featured: true,
    facts: {
      maxElevation: "5,545 m (Kala Patthar)",
      bestSeason: "March–May, September–November",
      transportation: "Flight / private vehicle",
      tripType: "Teahouse trek",
      startEnd: "Kathmandu",
      accommodation: "Hotel & teahouses",
      meals: "Breakfast, lunch & dinner on trek",
      permits: "Sagarmatha NP, Khumbu Municipality",
      groupSize: "1–14",
    },
    highlights: [
      "Scenic mountain flight into Lukla",
      "Explore Namche Bazaar, the Sherpa capital",
      "Visit Tengboche Monastery with Ama Dablam views",
      "Stand at Everest Base Camp (5,364 m)",
      "Sunrise over Everest from Kala Patthar",
    ],
    itinerary: [
      {
        title: "Fly to Lukla, trek to Phakding",
        altitude: "2,610 m",
        duration: "3–4 hours",
        description:
          "An early flight lands you on one of the world's most dramatic airstrips. Walk along the Dudh Koshi river to Phakding for the night.",
      },
      {
        title: "Trek to Namche Bazaar",
        altitude: "3,440 m",
        duration: "6 hours",
        description:
          "Cross suspension bridges and enter Sagarmatha National Park. A steady climb brings first views of Everest before reaching Namche.",
      },
      {
        title: "Acclimatisation day in Namche",
        altitude: "3,440 m",
        duration: "3 hours hike",
        description:
          "Hike to the Everest View Hotel for panoramic views, then explore the markets and Sherpa museum.",
      },
      {
        title: "Trek to Tengboche",
        altitude: "3,860 m",
        duration: "5 hours",
        description:
          "A trail with constant Ama Dablam views leads to the famous monastery. Join the evening prayers if you like.",
      },
      {
        title: "Trek to Dingboche",
        altitude: "4,410 m",
        duration: "5 hours",
        description:
          "Leave the tree line behind and walk into the Imja valley, surrounded by stone-walled fields.",
      },
      {
        title: "Acclimatisation day in Dingboche",
        altitude: "4,410 m",
        duration: "3 hours hike",
        description:
          "Climb Nangkartshang hill for views of Makalu, Lhotse and Island Peak.",
      },
      {
        title: "Trek to Lobuche",
        altitude: "4,940 m",
        duration: "5 hours",
        description:
          "Pass the climbers' memorials at Thukla Pass before reaching Lobuche below the Khumbu glacier.",
      },
      {
        title: "Gorak Shep and Everest Base Camp",
        altitude: "5,364 m",
        duration: "7 hours",
        description:
          "Walk to Gorak Shep, drop your bags and continue across the glacier to Everest Base Camp.",
      },
      {
        title: "Kala Patthar sunrise, trek to Pheriche",
        altitude: "5,545 m",
        duration: "7 hours",
        description:
          "An early climb rewards you with the best close-up view of Everest at sunrise, then descend to Pheriche.",
      },
      {
        title: "Trek to Namche Bazaar",
        altitude: "3,440 m",
        duration: "7 hours",
        description:
          "A long but easier descent back through Tengboche to Namche.",
      },
      {
        title: "Trek to Lukla",
        altitude: "2,860 m",
        duration: "7 hours",
        description:
          "Final day on the trail. Celebrate with your crew in Lukla.",
      },
      {
        title: "Fly back to Kathmandu",
        description:
          "Morning flight to Kathmandu and transfer to your hotel. Farewell dinner in the evening.",
      },
    ],
    sections: [
      {
        title: "How difficult is the trek?",
        content:
          "Everest Base Camp is a **moderately difficult** trek. There are no technical sections, but you walk 5–7 hours a day at high altitude. Two acclimatisation days are built in to help your body adjust.\n\n- Train with long walks and stair climbs for 6–8 weeks beforehand\n- Walk slowly, drink 3–4 litres of water a day\n- Tell your guide immediately if you feel symptoms of altitude sickness",
      },
      {
        title: "Packing list",
        content:
          "**Clothing:** base layers, fleece, down jacket, waterproof shell, trekking trousers.\n\n**Footwear:** broken-in waterproof boots, camp shoes, wool socks.\n\n**Gear:** 30–40 L daypack, sleeping bag rated to −10 °C, trekking poles, headlamp, sunglasses.\n\n**Health:** personal medication, sunscreen, lip balm, water purification tablets.",
      },
      {
        title: "Best time to go",
        content:
          "**Spring (March–May)** brings clear mornings and blooming rhododendrons. **Autumn (September–November)** offers the most stable weather and crisp views. Winter is possible but cold; the monsoon (June–August) is not recommended.",
      },
    ],
  },
  {
    title: "Annapurna Base Camp Trek",
    summary:
      "Walk from terraced villages through bamboo forest into the Annapurna Sanctuary, ringed by 7,000 m peaks.",
    destination: "Annapurna",
    activity: "Trekking",
    region: "Annapurna Region",
    days: 10,
    difficulty: "Moderate",
    price: 890,
    cover: IMG.machhapuchhre,
    gallery: [IMG.rangeSunset, IMG.trekkers, IMG.hikerRidge, IMG.greenHills],
    featured: true,
    facts: {
      maxElevation: "4,130 m",
      bestSeason: "March–May, Sept–Nov",
      transportation: "Private vehicle",
      tripType: "Teahouse trek",
      startEnd: "Pokhara",
      accommodation: "Teahouses",
      meals: "All meals on trek",
      permits: "ACAP, TIMS",
      groupSize: "1–12",
    },
    highlights: [
      "Sunrise at Annapurna Base Camp",
      "Gurung culture in Ghandruk and Chhomrong",
      "Natural hot springs at Jhinu Danda",
      "Close views of Machhapuchhre (Fishtail)",
    ],
  },
  {
    title: "Mardi Himal Trek",
    summary:
      "A short, quiet ridge trek from Pokhara with front-row views of Machhapuchhre and the Annapurna range.",
    destination: "Pokhara",
    activity: "Trekking",
    region: "Annapurna Region",
    days: 6,
    difficulty: "Easy / Moderate",
    price: 600,
    cover: IMG.rangeSunset,
    gallery: [IMG.machhapuchhre, IMG.hikerRidge, IMG.sunriseView],
    featured: true,
    facts: {
      maxElevation: "4,500 m (Upper View Point)",
      bestSeason: "Year-round except monsoon",
      startEnd: "Pokhara",
      tripType: "Teahouse trek",
      accommodation: "Teahouses",
      permits: "ACAP, TIMS",
    },
    highlights: [
      "Rhododendron forests",
      "High Camp sunrise",
      "Quieter alternative to ABC",
      "Ideal for limited time",
    ],
  },
  {
    title: "Annapurna Circuit Trek",
    summary:
      "One of the world's great walks — circle the Annapurna massif and cross the 5,416 m Thorong La pass.",
    destination: "Annapurna",
    activity: "Trekking",
    region: "Annapurna Region",
    days: 16,
    difficulty: "Moderately difficult",
    cover: IMG.peakGlow,
    gallery: [IMG.desertRoad, IMG.valley, IMG.trekkers],
    facts: {
      maxElevation: "5,416 m (Thorong La)",
      startEnd: "Kathmandu",
      tripType: "Teahouse trek",
      permits: "ACAP, TIMS",
    },
  },
  {
    title: "Langtang Valley Trek",
    summary:
      "Close to Kathmandu but a world apart: glaciers, yak pastures and Tamang villages.",
    destination: "Kathmandu",
    activity: "Trekking",
    region: "Langtang Region",
    days: 10,
    difficulty: "Moderate",
    price: 780,
    cover: IMG.valley,
    gallery: [IMG.greenHills, IMG.hikerFjord],
  },
  {
    title: "Manaslu Circuit Trek",
    summary:
      "A remote restricted-area circuit around the world's eighth-highest mountain.",
    destination: "Annapurna",
    activity: "Trekking",
    region: "Manaslu Region",
    days: 14,
    difficulty: "Strenuous",
    price: 1780,
    cover: IMG.snowTrek,
    gallery: [IMG.peakGlow, IMG.tent],
    facts: {
      maxElevation: "5,106 m (Larkya La)",
      permits: "Manaslu RAP, MCAP, ACAP",
    },
  },
  {
    title: "Island Peak Climbing",
    summary:
      "A first 6,000 m summit with full climbing support, combined with the Everest Base Camp trail.",
    destination: "Everest",
    activity: "Peak Climbing",
    region: "Everest Region",
    days: 17,
    difficulty: "Strenuous",
    price: 2450,
    cover: IMG.iceClimb,
    gallery: [IMG.amaDablamPeak, IMG.snowTrek],
  },
  {
    title: "Full Day Pokhara City Tour",
    summary:
      "Phewa Lake, Peace Pagoda, Devi's Falls, caves and the Old Bazaar in one relaxed day.",
    destination: "Pokhara",
    activity: "Sightseeing Tours",
    days: 1,
    difficulty: "Easy",
    price: 70,
    cover: IMG.boatLake,
    gallery: [IMG.turquoiseLake, IMG.lakeSunset],
    featured: true,
  },
  {
    title: "Sarangkot Sunrise Tour",
    summary:
      "Watch the first light hit Annapurna and Machhapuchhre from Pokhara's favourite viewpoint.",
    destination: "Pokhara",
    activity: "Sightseeing Tours",
    days: 1,
    difficulty: "Easy",
    price: 35,
    cover: IMG.sunriseView,
    gallery: [IMG.machhapuchhre],
  },
  {
    title: "Kathmandu Heritage Day Tour",
    summary:
      "Swayambhunath, Boudhanath, Pashupatinath and Kathmandu Durbar Square with an expert guide.",
    destination: "Kathmandu",
    activity: "Sightseeing Tours",
    days: 1,
    difficulty: "Easy",
    price: 65,
    cover: IMG.boudhaAerial,
    gallery: [IMG.swayambhu, IMG.prayerWheels],
    featured: true,
  },
  {
    title: "Tandem Paragliding over Phewa Lake",
    summary:
      "Fly with a certified pilot from Sarangkot and glide over the lake with Himalayan views.",
    destination: "Pokhara",
    activity: "Paragliding",
    days: 1,
    difficulty: "Easy",
    price: 95,
    cover: IMG.paragliding,
    featured: true,
  },
  {
    title: "Seti River Rafting",
    summary:
      "A fun half-day of grade II–III rapids through gorges close to Pokhara.",
    destination: "Pokhara",
    activity: "Rafting",
    days: 1,
    difficulty: "Easy / Moderate",
    price: 55,
    cover: IMG.rafting,
  },
  {
    title: "Peace Pagoda Mountain Bike Tour",
    summary:
      "Ride lakeside trails and forest single-track up to the World Peace Pagoda.",
    destination: "Pokhara",
    activity: "Mountain Biking",
    days: 1,
    difficulty: "Moderate",
    price: 45,
    cover: IMG.cycling,
    gallery: [IMG.cycling2],
  },
  {
    title: "Begnas Lake Village Ride",
    summary:
      "Quiet roads and rice terraces on the way to Pokhara's second-largest lake.",
    destination: "Pokhara",
    activity: "Mountain Biking",
    days: 1,
    difficulty: "Moderate",
    priceOnRequest: true,
    cover: IMG.cycling2,
  },
  {
    title: "Annapurna Base Camp Helicopter Tour",
    summary:
      "Fly into the Annapurna Sanctuary for breakfast with 360° mountain views — back in Pokhara by lunch.",
    destination: "Annapurna",
    activity: "Helicopter Tours",
    region: "Annapurna Region",
    days: 1,
    difficulty: "Easy",
    price: 325,
    cover: IMG.seaOfClouds,
    gallery: [IMG.rangeSunset],
    featured: true,
  },
  {
    title: "Muktinath & Jomsom Jeep Tour",
    summary:
      "Drive the Kali Gandaki gorge to the sacred temple of Muktinath and the apple town of Marpha.",
    destination: "Muktinath",
    activity: "Jeep Tours",
    region: "Mustang Region",
    days: 3,
    difficulty: "Moderate",
    price: 150,
    cover: IMG.desertRoad,
  },
  {
    title: "Australian Camp & Dhampus Hike",
    summary:
      "An easy overnight hike to a ridge-top camp with sweeping views of the Annapurnas.",
    destination: "Pokhara",
    activity: "Hiking",
    region: "Annapurna Region",
    days: 2,
    difficulty: "Easy / Moderate",
    price: 120,
    cover: IMG.hikerRidge,
    featured: true,
  },
  {
    title: "Ghandruk Village Hike",
    summary:
      "Stay in a traditional Gurung village with stone houses and Annapurna South on the doorstep.",
    destination: "Pokhara",
    activity: "Hiking",
    region: "Annapurna Region",
    days: 2,
    difficulty: "Moderate",
    price: 210,
    cover: IMG.greenHills,
  },
  {
    title: "Pokhara Horse Riding Tour",
    summary:
      "Ride through farmland and forest trails around Phewa Lake on gentle local horses.",
    destination: "Pokhara",
    activity: "Horse Riding",
    days: 1,
    difficulty: "Easy",
    price: 60,
    cover: IMG.horse,
  },
  {
    title: "Bhutan Highlights Tour",
    summary:
      "Thimphu, Punakha and the hike to Tiger's Nest monastery in the Land of the Thunder Dragon.",
    destination: "Bhutan",
    activity: "Cultural Tours",
    days: 7,
    difficulty: "Easy / Moderate",
    price: 2100,
    cover: IMG.tigersNest,
    featured: true,
  },
  {
    title: "Lhasa & Everest North Face Tour",
    summary:
      "Monasteries of Lhasa, the Friendship Highway and Everest Base Camp from the Tibetan side.",
    destination: "Tibet",
    activity: "Cultural Tours",
    days: 9,
    difficulty: "Moderate",
    priceOnRequest: true,
    cover: IMG.prayerWheels,
  },
  {
    title: "Golden Triangle & Nepal Tour",
    summary:
      "Delhi, Agra and Jaipur combined with Kathmandu and Pokhara in one smooth journey.",
    destination: "India",
    activity: "Cultural Tours",
    days: 11,
    difficulty: "Easy",
    price: 1650,
    cover: IMG.tajMahal,
    gallery: [IMG.tajArch, IMG.boudhaAerial],
  },
];

const reviewsData = [
  {
    name: "Sarah M.",
    location: "London, UK",
    rating: 5,
    title: "Unforgettable EBC trek",
    content:
      "Our guide was patient, funny and incredibly knowledgeable. Every lodge, permit and flight was sorted before we even asked. Reaching base camp was the highlight of my life.",
    tour: "Everest Base Camp Trek",
  },
  {
    name: "Daniel K.",
    location: "Berlin, Germany",
    rating: 5,
    title: "Perfect short trek",
    content:
      "Mardi Himal was exactly what we wanted with only a week in Nepal. Quiet trails, great food and the sunrise at High Camp was unreal.",
    tour: "Mardi Himal Trek",
  },
  {
    name: "Priya S.",
    location: "Mumbai, India",
    rating: 5,
    title: "Smooth Muktinath trip",
    content:
      "Very well organised. The jeep was comfortable, the driver careful, and every stop on the itinerary was covered. Would travel with them again.",
    tour: "Muktinath & Jomsom Jeep Tour",
  },
  {
    name: "Liam O.",
    location: "Sydney, Australia",
    rating: 5,
    title: "Best day in Pokhara",
    content:
      "Paragliding over the lake was the highlight of our trip. Pickup was on time and the pilot made us feel totally safe.",
    tour: "Tandem Paragliding over Phewa Lake",
  },
  {
    name: "Emma R.",
    location: "Toronto, Canada",
    rating: 4,
    title: "Beautiful city tour",
    content:
      "A relaxed day seeing all of Pokhara's highlights. Our guide shared so many stories about local life.",
    tour: "Full Day Pokhara City Tour",
  },
];

const postsData = [
  {
    title: "A Complete Guide to Visiting Pokhara",
    category: "Pokhara",
    cover: IMG.boatLake,
    excerpt:
      "Lakes, viewpoints, adventure sports and where to eat — everything you need for your first visit to Pokhara.",
  },
  {
    title: "Trekking with Kids in Nepal: Safe and Easy Routes",
    category: "Trekking Tips",
    cover: IMG.greenHills,
    excerpt:
      "Short, low-altitude treks that families love, plus practical tips on pacing, food and safety.",
  },
  {
    title: "Annapurna Circuit vs Annapurna Base Camp",
    category: "Trekking Tips",
    cover: IMG.machhapuchhre,
    excerpt:
      "Two iconic treks, two very different experiences. Here's how to choose the right one for you.",
  },
  {
    title: "10 Places to See in Kathmandu Valley",
    category: "Places to See",
    cover: IMG.swayambhu,
    excerpt:
      "From hilltop stupas to medieval squares — the sights you shouldn't miss in and around Kathmandu.",
  },
];

const pagesData = [
  {
    title: "About Us",
    content:
      "## Who we are\n\nSummit Trails Nepal is a locally owned travel company based in Lakeside, Pokhara. Our team of licensed guides and travel planners has been leading treks and tours across the Himalayas for over a decade.\n\n## What we believe\n\n- **Local expertise** — every guide grew up in the mountains they lead you through.\n- **Responsible travel** — fair wages, porter insurance and support for village communities.\n- **Your trip, your way** — every itinerary can be tailored to your pace and interests.",
  },
  {
    title: "Why Choose Us",
    content:
      "- Licensed, experienced local guides\n- Transparent pricing with no hidden fees\n- Flexible, tailor-made itineraries\n- 24/7 support while you travel\n- Small groups and private departures",
  },
  {
    title: "How to Plan a Trip",
    content:
      "1. **Choose a trip** or tell us what you're dreaming of.\n2. **Send an inquiry** with your dates and group size.\n3. **We reply within 24 hours** with availability and a tailored itinerary.\n4. **Confirm by email** — our team guides you through the rest.",
  },
  {
    title: "Terms and Conditions",
    content:
      "These sample terms describe how trips are arranged, changed and cancelled. Replace this text with your agency's own terms from the admin portal.",
  },
  {
    title: "Work With Us",
    content:
      "We're always looking for passionate guides, porters and travel planners. Send your CV and a short introduction through our contact form.",
  },
];

const faqsData = [
  {
    q: "Do I need a visa for Nepal?",
    a: "Most nationalities can get a tourist visa on arrival at Kathmandu airport or apply online in advance.",
  },
  {
    q: "When is the best time to visit?",
    a: "Spring (March–May) and autumn (September–November) offer the best weather for trekking and sightseeing.",
  },
  {
    q: "Are your guides licensed?",
    a: "Yes. All our guides hold government trekking licences and first-aid training.",
  },
  {
    q: "Can I book a private trip?",
    a: "Every trip can run as a private departure on the dates you choose.",
  },
  {
    q: "How do I pay?",
    a: "We don't take payments on the website. After you send an inquiry, our team confirms details and payment options by email.",
  },
];

async function main() {
  const conn = await mysql.createConnection({
    uri: process.env.DATABASE_URL,
    multipleStatements: true,
  });
  const db = drizzle(conn, { schema: s, mode: "default" });

  console.log("Clearing content tables…");
  await conn.query("SET FOREIGN_KEY_CHECKS = 0");
  for (const t of [
    "home_section_tours",
    "home_sections",
    "tour_sections",
    "tour_faqs",
    "itinerary_days",
    "tour_images",
    "reviews",
    "tours",
    "destinations",
    "activities",
    "regions",
    "posts",
    "blog_categories",
    "pages",
    "faqs",
    "settings",
  ]) {
    await conn.query(`TRUNCATE TABLE \`${t}\``);
  }
  await conn.query("SET FOREIGN_KEY_CHECKS = 1");

  await db.insert(s.settings).values({ id: 1, data: settings });

  // Admin user (only created if missing)
  const email = process.env.ADMIN_EMAIL || "admin@himalayablisstravel.com";
  const existing = await db
    .select()
    .from(s.users)
    .where(eq(s.users.email, email));
  if (!existing.length) {
    await db.insert(s.users).values({
      name: "Administrator",
      email,
      passwordHash: await bcrypt.hash(
        process.env.ADMIN_PASSWORD || "Admin@Travel544#",
        10,
      ),
      role: "admin",
    });
    console.log(`Created admin user ${email}`);
  }

  const ids = {
    destination: new Map<string, number>(),
    activity: new Map<string, number>(),
    region: new Map<string, number>(),
  };
  for (const [i, d] of destinationsData.entries()) {
    const [r] = await db
      .insert(s.destinations)
      .values({
        ...d,
        slug: slug(d.name),
        sortOrder: i,
        description: `${d.tagline}. Explore our hand-picked trips in ${d.name}, each led by experienced local guides and fully customisable.`,
      })
      .$returningId();
    ids.destination.set(d.name, r.id);
  }
  for (const [i, d] of activitiesData.entries()) {
    const [r] = await db
      .insert(s.activities)
      .values({
        ...d,
        slug: slug(d.name),
        sortOrder: i,
        description: `${d.tagline}. Our ${d.name.toLowerCase()} trips suit a range of fitness levels and can be tailored to your dates.`,
      })
      .$returningId();
    ids.activity.set(d.name, r.id);
  }
  for (const [i, d] of regionsData.entries()) {
    const [r] = await db
      .insert(s.regions)
      .values({
        ...d,
        slug: slug(d.name),
        sortOrder: i,
        featured: true,
        description: `${d.tagline}. Discover the best treks in the ${d.name}.`,
      })
      .$returningId();
    ids.region.set(d.name, r.id);
  }

  const tourIds = new Map<string, number>();
  for (const t of toursData) {
    const pr = t.priceOnRequest ?? t.price == null;
    const [r] = await db
      .insert(s.tours)
      .values({
        title: t.title,
        slug: slug(t.title),
        summary: t.summary,
        overview: `${t.summary}\n\nThis ${t.days === 1 ? "day trip" : `${t.days}-day journey`} is led by one of our licensed local guides and can run as a private departure on the dates that suit you. We take care of permits, transport and accommodation so you can focus on the experience.\n\nEvery itinerary is flexible — tell us about your pace, interests and budget in an inquiry and we'll tailor it for you.`,
        destinationId: ids.destination.get(t.destination),
        activityId: ids.activity.get(t.activity),
        regionId: t.region ? ids.region.get(t.region) : null,
        durationDays: t.days,
        durationLabel: t.days === 1 ? "1 Day" : `${t.days} Days`,
        difficulty: t.difficulty,
        price: pr || t.price == null ? null : String(t.price),
        oldPrice: t.oldPrice ? String(t.oldPrice) : null,
        priceOnRequest: pr,
        coverImage: t.cover,
        mapImage: t.days > 3 ? IMG.map : null,
        highlights: t.highlights ?? [
          "Expert local guide throughout",
          "Stunning Himalayan scenery",
          "Authentic cultural encounters",
          "Flexible private departures",
        ],
        inclusions: defaultInclusions,
        exclusions: defaultExclusions,
        importantInfo:
          "Itineraries may change because of weather, flight delays or trail conditions. Your guide always puts safety first. Please carry a copy of your passport and travel insurance.",
        featured: t.featured ?? false,
        published: true,
        maxElevation: t.facts?.maxElevation ?? null,
        bestSeason: t.facts?.bestSeason ?? "Spring & Autumn",
        transportation: t.facts?.transportation ?? "Private vehicle",
        tripType:
          t.facts?.tripType ?? (t.days > 1 ? "Guided tour" : "Day trip"),
        startEnd: t.facts?.startEnd ?? t.destination,
        accommodation:
          t.facts?.accommodation ?? (t.days > 1 ? "Hotels & lodges" : null),
        meals: t.facts?.meals ?? (t.days > 1 ? "As per itinerary" : "Lunch"),
        permits: t.facts?.permits ?? null,
        groupSize: t.facts?.groupSize ?? "1–15",
      })
      .$returningId();
    tourIds.set(t.title, r.id);

    const imgs = [t.cover, ...(t.gallery ?? [])];
    await db.insert(s.tourImages).values(
      imgs.map((url, i) => ({
        tourId: r.id,
        url,
        alt: t.title,
        sortOrder: i,
      })),
    );
    await db
      .insert(s.itineraryDays)
      .values(
        genericItinerary(t).map((d, i) => ({ tourId: r.id, day: i + 1, ...d })),
      );
    const faqs =
      t.faqs ?? genericFaqs(t.title).map((f) => ({ q: f.q, a: f.a }));
    await db.insert(s.tourFaqs).values(
      faqs.map((f, i) => ({
        tourId: r.id,
        question: f.q,
        answer: f.a,
        sortOrder: i,
      })),
    );
    if (t.sections?.length)
      await db
        .insert(s.tourSections)
        .values(
          t.sections.map((x, i) => ({ tourId: r.id, ...x, sortOrder: i })),
        );
  }

  const homeSections = [
    {
      eyebrow: "Curated adventures",
      title: "Popular Trekking Packages",
      subtitle: "Unlock the adventure of a lifetime in the Himalayas.",
      linkUrl: "/activities/trekking",
      tours: [
        "Everest Base Camp Trek",
        "Annapurna Base Camp Trek",
        "Mardi Himal Trek",
        "Annapurna Circuit Trek",
        "Langtang Valley Trek",
        "Manaslu Circuit Trek",
      ],
    },
    {
      eyebrow: "Things to do in Pokhara",
      title: "Best Tours in Pokhara",
      subtitle: "Day trips and adventures from the lakeside.",
      linkUrl: "/destinations/pokhara",
      tours: [
        "Full Day Pokhara City Tour",
        "Tandem Paragliding over Phewa Lake",
        "Sarangkot Sunrise Tour",
        "Annapurna Base Camp Helicopter Tour",
        "Seti River Rafting",
        "Pokhara Horse Riding Tour",
      ],
    },
    {
      eyebrow: "On two wheels",
      title: "Mountain Biking Adventures",
      subtitle: null,
      linkUrl: "/activities/mountain-biking",
      tours: ["Peace Pagoda Mountain Bike Tour", "Begnas Lake Village Ride"],
    },
    {
      eyebrow: "Short & sweet",
      title: "Popular Hikes from Pokhara",
      subtitle:
        "Village walks and ridge-top viewpoints, perfect for a few spare days.",
      linkUrl: "/activities/hiking",
      tours: [
        "Australian Camp & Dhampus Hike",
        "Ghandruk Village Hike",
        "Mardi Himal Trek",
      ],
    },
    {
      eyebrow: "Beyond Nepal",
      title: "Bhutan, Tibet & India",
      subtitle: "Multi-country journeys across the Himalayan region.",
      linkUrl: "/activities/cultural-tours",
      tours: [
        "Bhutan Highlights Tour",
        "Lhasa & Everest North Face Tour",
        "Golden Triangle & Nepal Tour",
      ],
    },
  ];
  for (const [i, h] of homeSections.entries()) {
    const [r] = await db
      .insert(s.homeSections)
      .values({
        eyebrow: h.eyebrow,
        title: h.title,
        subtitle: h.subtitle,
        linkUrl: h.linkUrl,
        sortOrder: i,
      })
      .$returningId();
    await db.insert(s.homeSectionTours).values(
      h.tours.map((t, j) => ({
        sectionId: r.id,
        tourId: tourIds.get(t)!,
        sortOrder: j,
      })),
    );
  }

  for (const rv of reviewsData) {
    await db.insert(s.reviews).values({
      name: rv.name,
      location: rv.location,
      rating: rv.rating,
      title: rv.title,
      content: rv.content,
      tourId: tourIds.get(rv.tour),
      approved: true,
    });
  }

  const catIds = new Map<string, number>();
  for (const name of ["Pokhara", "Trekking Tips", "Places to See"]) {
    const [r] = await db
      .insert(s.blogCategories)
      .values({ name, slug: slug(name) })
      .$returningId();
    catIds.set(name, r.id);
  }
  for (const [i, p] of postsData.entries()) {
    await db.insert(s.posts).values({
      title: p.title,
      slug: slug(p.title),
      excerpt: p.excerpt,
      coverImage: p.cover,
      categoryId: catIds.get(p.category),
      author: "Summit Trails Team",
      publishedAt: new Date(Date.now() - i * 9 * 86400000),
      content: `${p.excerpt}\n\n## Getting started\n\nNepal rewards travellers who take their time. Plan for at least a couple of days to settle in, adjust to the pace of life and sample the local food.\n\n## Our top tips\n\n- Travel in spring or autumn for the clearest views\n- Pack layers — mornings are cool even in the lowlands\n- Hire a local guide for richer stories and safer trails\n- Leave room in your schedule for weather delays\n\n## Ready to go?\n\nBrowse our trips or send us an inquiry and we'll put together an itinerary around your interests.`,
    });
  }

  for (const p of pagesData)
    await db
      .insert(s.pages)
      .values({ title: p.title, slug: slug(p.title), content: p.content });
  for (const [i, f] of faqsData.entries())
    await db
      .insert(s.faqs)
      .values({ question: f.q, answer: f.a, sortOrder: i });

  const [{ n }] = await db.select({ n: sql<number>`count(*)` }).from(s.tours);
  console.log(`Seed complete: ${n} tours.`);
  await conn.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
