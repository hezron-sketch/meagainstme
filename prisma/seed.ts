import { PrismaClient, PropertyType } from "@prisma/client";

const prisma = new PrismaClient();

// ponytail: picsum placeholders keyed by seed name so images stay stable across
// reseeds. Swap for real listing photography before launch.
const img = (seed: string) => `https://picsum.photos/seed/lolim-${seed}/900/700`;

const listings = [
  {
    title: "Bright 2BR apartment off Ngong Road",
    description:
      "Well-maintained 2-bedroom apartment in a gated compound off Ngong Road, close to matatu routes and shopping centres. Master ensuite, spacious lounge, and a balcony with a view.",
    propertyType: PropertyType.TWO_BEDROOM,
    bedrooms: 2,
    bathrooms: 2,
    rentPerMonth: 45000,
    depositAmount: 45000,
    area: "Ngong Road",
    address: "Off Ngong Road, near Adams Arcade",
    amenities: ["Parking", "Water 24/7", "Gated & secure", "Backup generator"],
    images: [img("ngong-1"), img("ngong-2")],
    landlordPhone: "254712345001",
  },
  {
    title: "Cozy bedsitter in Kasarani",
    description:
      "Affordable, secure bedsitter ideal for a single tenant or student. Walking distance to Thika Road, with reliable water and easy access to public transport.",
    propertyType: PropertyType.BEDSITTER,
    bedrooms: 0,
    bathrooms: 1,
    rentPerMonth: 9500,
    depositAmount: 9500,
    area: "Kasarani",
    address: null,
    amenities: ["Water 24/7", "Gated & secure"],
    images: [img("kasarani-1")],
    landlordPhone: "254712345002",
  },
  {
    title: "Modern studio in Kilimani",
    description:
      "Newly built studio apartment in the heart of Kilimani, walking distance to Yaya Centre. Furnished kitchen, fibre-ready, and a rooftop common area.",
    propertyType: PropertyType.STUDIO,
    bedrooms: 1,
    bathrooms: 1,
    rentPerMonth: 32000,
    depositAmount: 32000,
    area: "Kilimani",
    address: "Near Yaya Centre",
    amenities: ["Wifi ready", "Furnished", "Elevator", "Gated & secure"],
    images: [img("kilimani-1"), img("kilimani-2")],
    landlordPhone: "254712345003",
  },
  {
    title: "Spacious 3BR townhouse in Karen",
    description:
      "Family-friendly townhouse in a quiet Karen estate with a private garden, DSQ, and ample parking. Close to international schools.",
    propertyType: PropertyType.TOWNHOUSE,
    bedrooms: 3,
    bathrooms: 3,
    rentPerMonth: 120000,
    depositAmount: 240000,
    area: "Karen",
    address: null,
    amenities: ["Parking", "Backup generator", "Gated & secure", "Borehole water", "Pet friendly"],
    images: [img("karen-1"), img("karen-2")],
    landlordPhone: "254712345004",
  },
  {
    title: "1BR apartment near Westlands",
    description:
      "Well-lit 1-bedroom unit a short walk from Westlands' restaurants and offices. Great for young professionals.",
    propertyType: PropertyType.ONE_BEDROOM,
    bedrooms: 1,
    bathrooms: 1,
    rentPerMonth: 38000,
    depositAmount: 38000,
    area: "Westlands",
    address: null,
    amenities: ["Parking", "Wifi ready", "Elevator"],
    images: [img("westlands-1")],
    landlordPhone: "254712345005",
  },
  {
    title: "Budget single room in Rongai",
    description: "Simple single room close to Rongai town centre, ideal for students and workers on a budget.",
    propertyType: PropertyType.SINGLE_ROOM,
    bedrooms: 0,
    bathrooms: 1,
    rentPerMonth: 6000,
    depositAmount: null,
    area: "Rongai",
    address: null,
    amenities: ["Water 24/7"],
    images: [img("rongai-1")],
    landlordPhone: "254712345006",
  },
];

async function main() {
  const landlord = await prisma.user.upsert({
    where: { email: "demo-landlord@lolim.co.ke" },
    update: {},
    create: { email: "demo-landlord@lolim.co.ke", name: "Demo Landlord" },
  });

  for (const listing of listings) {
    const existing = await prisma.listing.findFirst({ where: { title: listing.title } });
    if (existing) {
      await prisma.listing.update({ where: { id: existing.id }, data: listing });
    } else {
      await prisma.listing.create({ data: { ...listing, landlordId: landlord.id, status: "APPROVED" } });
    }
  }
  console.log(`Seeded ${listings.length} listings.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
