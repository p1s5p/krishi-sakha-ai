import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const cropsData = [
  {
    name: 'Rice (Paddy)',
    season: 'Kharif (June - October)',
    soil_type: 'Clayey loam, alluvial soil that retains water well',
    planting_guide: 'Prepare nursery beds. Transplant seedlings at 3-4 weeks old into puddled soil with 2-3 cm standing water. Maintain spacing of 15x20 cm. Keep weeded and well-watered.',
  },
  {
    name: 'Wheat',
    season: 'Rabi (October - March)',
    soil_type: 'Well-drained loamy to clayey loamy soils',
    planting_guide: 'Sow seeds in lines 20-22 cm apart at a depth of 4-5 cm. First irrigation at Crown Root Initiation stage (20-25 days after sowing). Apply nitrogen in split doses.',
  },
  {
    name: 'Sugarcane',
    season: 'Perennial / Spring (Jan - Mar)',
    soil_type: 'Deep, rich loamy soils with good drainage',
    planting_guide: 'Plant sugarcane setts (cuttings with 2-3 buds) in furrows 90 cm apart. Water regularly. Earth up crops at 4 months to prevent lodging.',
  },
  {
    name: 'Cotton',
    season: 'Kharif (May - October)',
    soil_type: 'Deep black cotton soil (regur) or alluvial soil',
    planting_guide: 'Sow seeds at 4-5 cm depth with 90x60 cm spacing. Maintain balanced nitrogen, phosphorus, and potassium application. Irrigate at flowering and boll formation stages.',
  },
  {
    name: 'Maize (Corn)',
    season: 'Kharif / Rabi',
    soil_type: 'Well-drained fertile loamy soils',
    planting_guide: 'Sow seeds 3-5 cm deep with a spacing of 60x20 cm. Requires moderate watering and high nitrogen fertilizer at knee-high and tasseling stages.',
  },
  {
    name: 'Potato',
    season: 'Rabi (Oct - Feb)',
    soil_type: 'Well-drained sandy loam or silt loam rich in organic matter',
    planting_guide: 'Plant seed tubers 5-10 cm deep with 60x20 cm spacing. Earth up soil around plants when they reach 15-20 cm height to cover growing tubers.',
  },
];

const diseasesData = [
  {
    cropName: 'Rice (Paddy)',
    name: 'Rice Blast',
    symptoms: 'Leaf lesions are typical spindle-shaped, wide in the center and pointed toward both ends, with gray or whitish centers and brown borders. Causes node rot and neck rot, preventing grain filling.',
    treatment: 'Use resistant varieties. Spray Tricyclazole 75 WP at 0.6 g/L or Carbendazim 50 WP at 1 g/L. Avoid excess nitrogenous fertilizer application.',
  },
  {
    cropName: 'Rice (Paddy)',
    name: 'Bacterial Leaf Blight',
    symptoms: 'Water-soaked stripes on leaf blades, which turn yellow to straw-colored with wavy margins progressing from the tip downwards. Milky droplets may ooze from leaves in early morning.',
    treatment: 'Avoid excess nitrogen. Secure clean seed source. Spray Copper Oxychloride (2 g/L) + Streptocycline (0.1 g/L) at the onset of disease.',
  },
  {
    cropName: 'Rice (Paddy)',
    name: 'Brown Leaf Spot',
    symptoms: 'Oval, dark brown lesions on leaves resembling sesame seeds, with light brown to gray centers and reddish-brown margins. Occurs mostly in nutrient-deficient soils.',
    treatment: 'Apply balanced NPK fertilizers with adequate potassium and silica. Spray Mancozeb 75 WP (2 g/L) or Hexaconazole 5 EC (2 ml/L).',
  },
  {
    cropName: 'Wheat',
    name: 'Leaf Rust / Brown Rust',
    symptoms: 'Small, round, orange-brown pustules (uredinia) scattered randomly on the upper leaf surface. Turns dark brown to black as the plant matures.',
    treatment: 'Plant rust-resistant varieties. Spray Propiconazole 25 EC at 1 ml/L or Tebuconazole 250 EC at 1 ml/L at first appearance of symptoms.',
  },
  {
    cropName: 'Wheat',
    name: 'Loose Smut',
    symptoms: 'Infected heads emerge earlier, and all spikelets are replaced by a black, powdery mass of smut spores enclosed in a delicate grayish membrane that ruptures easily, leaving a bare rachis.',
    treatment: 'Treat seeds with Carboxin (Vitavax) 75 WP at 2.5 g/kg seed or Carbendazim at 2 g/kg seed before sowing. Roguing out affected heads.',
  },
  {
    cropName: 'Sugarcane',
    name: 'Red Rot',
    symptoms: 'Third or fourth leaf shows yellowing and drying. Stems show longitudinal red patches in the pith with distinctive white transverse bands when split open. Sour, alcoholic smell when split.',
    treatment: 'Use healthy seed material. Practise crop rotation. Remove and burn infected clumps. Treat setts with Carbendazim (0.1%) or hot water before planting.',
  },
  {
    cropName: 'Cotton',
    name: 'Bollworm Complex',
    symptoms: 'Flares squares, bored holes in flower buds and bolls with fecal pellets. Bolls fail to open or open prematurely with stained lint.',
    treatment: 'Use Bt-Cotton varieties. Install pheromone traps (5/acre). Spray Emamectin Benzoate 5 SG (0.4 g/L) or Spinosad 45 SC (0.3 ml/L) for control.',
  },
  {
    cropName: 'Cotton',
    name: 'Cotton Leaf Curl Virus',
    symptoms: 'Upward or downward curling of leaf margins, thickening of veins on the lower leaf surface, and development of leaf-like enations (outgrowths) on the veins. Transmitted by Whitefly.',
    treatment: 'Grow resistant hybrids. Manage Whitefly vector using yellow sticky traps and spraying Acetamiprid 20 SP (0.2 g/L) or Diafenthiuron 50 WP (1.2 g/L).',
  },
  {
    cropName: 'Potato',
    name: 'Early Blight',
    symptoms: 'Small, brown, circular spots on older leaves displaying concentric rings ("target-board" effect). Spots enlarge and cause leaf yellowing and drop.',
    treatment: 'Practise crop rotation. Apply balanced potassium. Spray Mancozeb (2 g/L) or Chlorothalonil (2 g/L) at 10-14 day intervals.',
  },
  {
    cropName: 'Potato',
    name: 'Late Blight',
    symptoms: 'Water-soaked, irregular green-black lesions starting from leaf tips/margins, with white cottony fungal growth on the underside under humid conditions. Rapidly kills entire foliage and rots tubers.',
    treatment: 'Plant certified disease-free tubers. Spray systemic fungicides like Metalaxyl 8% + Mancozeb 64% (2.5 g/L) or Cymoxanil + Mancozeb (2 g/L) immediately when weather is cool and humid.',
  },
];

const fertilizersData = [
  {
    name: 'Urea',
    type: 'Nitrogenous (46% N)',
    suitable_for: 'All crops (Rice, Wheat, Sugarcane, Cotton, Maize, Vegetables) during vegetative growth stages',
    application_instructions: 'Apply in split doses (usually 2-3 splits: at sowing, active tillering, and panicle initiation) to reduce leaching losses. Incorporate into moist soil or irrigate lightly after application.',
  },
  {
    name: 'DAP (Di-Ammonium Phosphate)',
    type: 'Phosphatic (18% N, 46% P2O5)',
    suitable_for: 'Rice, Wheat, Sugarcane, Potato, Pulses, Oilseeds. Excellent for root development and early plant vigor.',
    application_instructions: 'Apply as a basal dose at the time of sowing/planting. Place it 2-3 inches below or next to the seed to avoid seedling injury.',
  },
  {
    name: 'MOP (Muriate of Potash / Potassium Chloride)',
    type: 'Potassic (60% K2O)',
    suitable_for: 'Potassium-loving crops like Sugarcane, Potato, Rice, Wheat, Cotton, Fruit crops. Enhances disease resistance and drought tolerance.',
    application_instructions: 'Apply as basal or in split doses depending on the soil type. Broadly broadcast and mix with soil during field preparation.',
  },
  {
    name: 'NPK 19-19-19',
    type: 'Balanced Complex (Water Soluble)',
    suitable_for: 'Vegetables, Fruits, Flowers, and all crops via foliar spray or fertigation (drip irrigation).',
    application_instructions: 'Dissolve 5-10g per liter of water. Spray on crop foliage during active vegetative growth or flowering stage. Repeat at 15-day intervals.',
  },
  {
    name: 'Single Super Phosphate (SSP)',
    type: 'Phosphatic & Sulphur rich (16% P2O5, 11% S, 19% Ca)',
    suitable_for: 'Oilseeds (Mustard, Groundnut), Pulses, Wheat, Sugarcane. The sulfur content is vital for oil synthesis.',
    application_instructions: 'Apply as basal fertilizer before sowing. Mixing with well-rotted organic manure (FYM) improves phosphorus availability.',
  },
  {
    name: 'Vermicompost',
    type: 'Organic / Bio-fertilizer',
    suitable_for: 'Organic farming, kitchen gardens, nurseries, and all agricultural fields to improve soil structure and microbial activity.',
    application_instructions: 'Apply 2-3 tons per hectare basal or incorporate 500g - 1kg per plant/tree basin. Mix thoroughly with topsoil and water immediately.',
  },
];

async function main() {
  console.log('🌱 Seeding admin user...');
  const email = 'admin@krishisakha.ai';
  const password = 'Admin@2026';
  const hashedPassword = await bcrypt.hash(password, 10);

  const admin = await prisma.users.upsert({
    where: { email },
    update: {},
    create: {
      name: 'Krishi Admin',
      email,
      password: hashedPassword,
      role: 'admin',
      location: 'India',
    },
  });
  console.log(`✅ Admin user verified/created (ID: ${admin.id})`);

  console.log('🌱 Seeding Crops...');
  const cropMap: { [key: string]: number } = {};
  for (const crop of cropsData) {
    let dbCrop = await prisma.crops.findFirst({
      where: { name: crop.name }
    });
    if (!dbCrop) {
      dbCrop = await prisma.crops.create({
        data: crop
      });
      console.log(`   + Created crop: ${crop.name}`);
    } else {
      console.log(`   ~ Crop already exists: ${crop.name}`);
    }
    cropMap[crop.name] = dbCrop.id;
  }

  console.log('🌱 Seeding Diseases...');
  for (const disease of diseasesData) {
    const cropId = cropMap[disease.cropName];
    if (!cropId) {
      console.warn(`   ⚠️ Warning: Crop ${disease.cropName} not found in map. Skipping disease ${disease.name}`);
      continue;
    }

    const existingDisease = await prisma.diseases.findFirst({
      where: {
        name: disease.name,
        crop_id: cropId
      }
    });

    if (!existingDisease) {
      await prisma.diseases.create({
        data: {
          name: disease.name,
          symptoms: disease.symptoms,
          treatment: disease.treatment,
          crop_id: cropId
        }
      });
      console.log(`   + Created disease: ${disease.name} for ${disease.cropName}`);
    } else {
      console.log(`   ~ Disease already exists: ${disease.name} for ${disease.cropName}`);
    }
  }

  console.log('🌱 Seeding Fertilizers...');
  for (const fert of fertilizersData) {
    const existingFert = await prisma.fertilizers.findFirst({
      where: { name: fert.name }
    });

    if (!existingFert) {
      await prisma.fertilizers.create({
        data: fert
      });
      console.log(`   + Created fertilizer: ${fert.name}`);
    } else {
      console.log(`   ~ Fertilizer already exists: ${fert.name}`);
    }
  }

  console.log('🌱 Seeding Preconfigured Agricultural Hub Locations...');
  const hubs = [
    { name: 'kolhapur', lat: 16.7050, lng: 74.2433, district: 'Kolhapur', state: 'Maharashtra', village: 'Shirol', soilType: 'Black Cotton Soil', ph: 7.2, fertility: 'High', nutrient: 85, zone: 'Sub-Tropical Humid', rain: 1050, temp: 26.8, humidity: 78 },
    { name: 'sangli', lat: 16.8524, lng: 74.5815, district: 'Sangli', state: 'Maharashtra', village: 'Miraj', soilType: 'Medium Black Soil', ph: 7.8, fertility: 'Medium', nutrient: 72, zone: 'Tropical Semi-Arid', rain: 580, temp: 30.5, humidity: 54 },
    { name: 'pune', lat: 18.5204, lng: 73.8567, district: 'Pune', state: 'Maharashtra', village: 'Haveli', soilType: 'Reddish Brown Soil', ph: 6.8, fertility: 'Medium-High', nutrient: 78, zone: 'Tropical Wet & Dry', rain: 740, temp: 25.6, humidity: 62 },
    { name: 'nagpur', lat: 21.1458, lng: 79.0882, district: 'Nagpur', state: 'Maharashtra', village: 'Kamptee', soilType: 'Deep Black Clay Soil', ph: 7.5, fertility: 'High', nutrient: 90, zone: 'Dry Sub-Humid / Tropical', rain: 1120, temp: 32.8, humidity: 48 },
    { name: 'nashik', lat: 19.9975, lng: 73.7898, district: 'Nashik', state: 'Maharashtra', village: 'Niphad', soilType: 'Red Sandy Loam', ph: 6.5, fertility: 'High', nutrient: 80, zone: 'Semi-Arid Monsoon', rain: 680, temp: 24.5, humidity: 66 },
    { name: 'satara', lat: 17.6805, lng: 73.9918, district: 'Satara', state: 'Maharashtra', village: 'Karad', soilType: 'Red Clayey Soil', ph: 6.9, fertility: 'Medium', nutrient: 70, zone: 'Sub-Tropical Wet & Dry', rain: 820, temp: 26.2, humidity: 68 },
  ];

  for (const hub of hubs) {
    let loc = await prisma.geo_locations.findFirst({
      where: {
        district: { equals: hub.district, mode: 'insensitive' }
      }
    });

    if (!loc) {
      loc = await prisma.geo_locations.create({
        data: {
          latitude: hub.lat,
          longitude: hub.lng,
          district: hub.district,
          state: hub.state,
          village: hub.village,
        }
      });
      console.log(`   + Created Hub Location: ${hub.district}`);
    } else {
      console.log(`   ~ Hub Location already exists: ${hub.district}`);
    }

    // Seed Soil Profile
    const soil = await prisma.soil_profiles.findFirst({ where: { geo_id: loc.id } });
    if (!soil) {
      await prisma.soil_profiles.create({
        data: {
          geo_id: loc.id,
          soil_type: hub.soilType,
          ph_level: hub.ph,
          nutrient_score: hub.nutrient,
          fertility: hub.fertility,
        }
      });
      console.log(`     + Created Soil Profile for ${hub.district}`);
    }

    // Seed Climate Profile
    const climate = await prisma.climate_profiles.findFirst({ where: { geo_id: loc.id } });
    if (!climate) {
      await prisma.climate_profiles.create({
        data: {
          geo_id: loc.id,
          climate_zone: hub.zone,
          rainfall: hub.rain,
          avg_temperature: hub.temp,
          humidity: hub.humidity,
        }
      });
      console.log(`     + Created Climate Profile for ${hub.district}`);
    }
  }

  console.log('🎉 Seeding successfully completed!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
