export const zones = ["South India", "North India", "East India", "West India", "International"];
const IMG = {
  tea: "/images/kerala-hills.jpg",
  coast: "/images/bali-coast.jpg",
  arch: "/images/broken-beach.jpg",
  mountain: "/images/indonesia-volcano.jpg",
  temple: "/images/thailand-temple.jpg"
};
const d = (zone, id, name, kicker, cardName, region, description, image) => ({ id, zone, name, kicker, cardName, region, description, image, imageAlt: `${cardName}, ${region}`, dots: 3 });
export const allDestinations = [
  // SOUTH INDIA
  d("South India", "munnar", "MUNNAR", "Kerala, India", "Tea country", "Kerala", "Rolling tea gardens dissolve into the mist of the Western Ghats. Kerala invites you to take the scenic, unhurried route.", IMG.tea),
  d("South India", "alleppey", "ALLEPPEY", "Kerala, India", "Backwaters", "Kerala", "Drift through palm-lined canals on a private houseboat. Mornings here begin with birdsong and end in lantern light.", IMG.coast),
  d("South India", "hampi", "HAMPI", "Karnataka, India", "Ruined empire", "Karnataka", "Boulder-strewn hills cradle the stone ruins of a lost empire. Hampi rewards slow walkers and sunset climbers.", IMG.temple),
  d("South India", "pondicherry", "PONDICHERRY", "Tamil Nadu, India", "French quarter", "Puducherry", "Yellow-walled lanes, seaside cafes and a calm that feels borrowed from another century.", IMG.arch),
  // NORTH INDIA
  d("North India", "ladakh", "LADAKH", "Ladakh, India", "High desert", "Leh-Ladakh", "Thin air, big sky and monasteries perched on ridgelines. A land of silence that stays with you.", IMG.mountain),
  d("North India", "manali", "MANALI", "Himachal Pradesh", "Snow valley", "Himachal", "Pine forests, apple orchards and snow-dusted passes frame the Beas valley year round.", IMG.mountain),
  d("North India", "rishikesh", "RISHIKESH", "Uttarakhand, India", "Ganga ghats", "Uttarakhand", "Yoga at dawn, river rafting by noon and evening aarti on the Ganga as the lamps float by.", IMG.temple),
  d("North India", "amritsar", "AMRITSAR", "Punjab, India", "Golden Temple", "Punjab", "A golden shrine glows over still water. Come for the music, stay for the warmest langar in the country.", IMG.temple),
  // EAST INDIA
  d("East India", "darjeeling", "DARJEELING", "West Bengal, India", "Tea hills", "West Bengal", "Toy trains climb through tea terraces while Kanchenjunga turns gold at sunrise.", IMG.tea),
  d("East India", "gangtok", "GANGTOK", "Sikkim, India", "Himalayan town", "Sikkim", "Prayer flags, mountain monasteries and some of the cleanest air in India.", IMG.mountain),
  d("East India", "puri-konark", "PURI & KONARK", "Odisha, India", "Sun temple", "Odisha", "A chariot-shaped temple of stone and a long golden beach, an easy pair for a quiet getaway.", IMG.temple),
  d("East India", "sundarbans", "SUNDARBANS", "West Bengal, India", "Mangrove delta", "West Bengal", "Glide through the world's largest mangrove forest in search of tigers, crocodiles and kingfishers.", IMG.coast),
  // WEST INDIA
  d("West India", "goa", "GOA", "Goa, India", "Beach coast", "Goa", "Palm-fringed beaches, Portuguese lanes and shacks that serve the sunset with every plate.", IMG.coast),
  d("West India", "udaipur", "UDAIPUR", "Rajasthan, India", "City of lakes", "Rajasthan", "Marble palaces float on glassy lakes. Udaipur is Rajasthan at its most romantic.", IMG.arch),
  d("West India", "jaisalmer", "JAISALMER", "Rajasthan, India", "Golden fort", "Rajasthan", "A living sandstone fort rises from the Thar desert. Spend one night under the dunes.", IMG.temple),
  d("West India", "kutch", "RANN OF KUTCH", "Gujarat, India", "White desert", "Gujarat", "A salt desert that glows under the full moon. Walk across a horizon with no end.", IMG.arch),
  // INTERNATIONAL
  d("International", "thailand", "THAILAND", "Thailand", "Buddha temple", "Thailand", "Ancient temple spires meet the warm light of the coast. Discover a Thailand shaped by quiet rituals, vivid color, and open horizons.", "/images/thailand-temple.jpg"),
  d("International", "bali", "BALI", "Bali, Indonesia", "Island escape", "Bali, Indonesia", "Follow the island edge where emerald cliffs meet water in a hundred shades of blue. Bali moves to the rhythm of the sea.", "/images/bali-coast.jpg"),
  d("International", "indonesia", "INDONESIA", "Indonesia", "Volcanic highlands", "Indonesia", "Above a sea of forest and mist, volcanic peaks trace the horizon. An island world made for slow mornings and long views.", "/images/indonesia-volcano.jpg"),
  d("International", "broken-beach", "BROKEN BEACH", "Nusa Penida, Bali", "Broken Beach", "Nusa Penida, Bali", "A natural arch frames a quiet turquoise cove on Nusa Penida. Here, the coastline makes its own way through the stone.", "/images/broken-beach.jpg")
];
