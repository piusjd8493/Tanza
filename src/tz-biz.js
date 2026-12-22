/* What each kind of business usually sells, so the app can offer and recognise it by itself.
   One line per business type (the keys of BIZ in ShopPro.html): "Category>Product/unit,Product/unit;Category>…".
   The first category is the main one: a name the app does not know is put there, except in shops that sell a bit of everything (ANY). */
(function () {
  var ANY = { shop: 1, supermarket: 1, wholesale: 1, kiosk: 1, market: 1, online: 1, other: 1 };
  var KIT = {
    shop: "Groceries>Sugar 1kg/pkt,Rice 1kg/kg,Maize flour 2kg/pkt,Cooking oil 1L/btl,Salt 1kg/pkt;Drinks>Soda 500ml/btl,Water 1.5L/btl;Household>Bar soap/bar,Washing powder 500g/pkt,Matches/box;Dairy & eggs>Eggs (tray of 30)/tray;Bakery>Bread loaf/pc",
    supermarket: "Groceries>Rice 5kg/bag,Sugar 2kg/pkt,Spaghetti 500g/pkt,Cooking oil 3L/btl;Dairy & eggs>Fresh milk 500ml/pkt,Yoghurt 250ml/cup;Personal care>Toothpaste/pc,Body lotion/btl;Baby>Diapers/pkt;Cleaning supplies>Floor cleaner/btl;Frozen>Sausages/pkt;Snacks>Biscuits/pkt",
    wholesale: "Groceries>Sugar 50kg/bag,Rice 25kg/bag,Wheat flour 25kg/bag,Cooking oil 20L/bucket,Salt (carton)/carton;Drinks>Soda (crate)/crate,Water (carton)/carton;Household>Bar soap (carton)/carton,Washing powder (carton)/carton;Snacks>Biscuits (carton)/carton",
    kiosk: "Drinks>Soda 350ml/btl,Water 500ml/btl;Snacks>Biscuits/pkt,Sweets/pc,Chewing gum/pc;Phone & airtime>Airtime voucher/pc;Household>Matches/box,Candles/pkt;Bakery>Bread loaf/pc;Tobacco>Cigarettes/pkt",
    salon: "Beauty services>Braiding/pc,Hair wash and blow dry/pc,Hair relaxing/pc,Weave fixing/pc,Hair colouring/pc;Hair & wigs>Braids/pkt,Wig/pc,Weave/pkt,Hair relaxer/pc,Hair food/pc;Personal care>Shampoo/btl;Salon & barber tools>Hair dryer/pc",
    barber: "Beauty services>Haircut/pc,Kids haircut/pc,Beard shave/pc,Haircut and wash/pc,Hair dye service/pc,Facial/pc;Salon & barber tools>Hair clipper/pc,Shaving machine/pc;Personal care>After shave/btl,Hair oil/btl",
    beauty: "Beauty services>Manicure/pc,Pedicure/pc,Gel nails/pc,Massage/pc,Facial/pc,Makeup/pc,Eyelash fixing/pc,Waxing/pc;Nails>Gel polish/btl,Artificial nails/pkt;Skin care>Face cream/pc,Scrub/pc",
    tailor: "Sewing & tailoring>Dress sewing/pc,Suit sewing/pc,Shirt sewing/pc,School uniform sewing/pc,Clothes repair/pc,Zipper change/pc,Thread (uzi)/pc,Buttons/pkt,Zipper/pc;Fabrics & kitenge>Kitenge/pc,Fabric/m",
    restaurant: "Cooked food>Rice and beef/plate,Pilau/plate,Biryani/plate,Ugali and fish/plate,Chips and chicken/plate,Chapati and beans/plate;Hot drinks>Tea with milk/cup,Coffee/cup;Drinks>Soda 350ml/btl,Water 500ml/btl;Fresh juice & smoothies>Fresh juice/glass",
    fastfood: "Cooked food>Chips/plate,Chips mayai/plate,Chips and chicken/plate,Burger/pc,Mishkaki/pc,Samosa/pc,Kebab/pc,Pizza/pc,Hot dog/pc;Drinks>Soda 350ml/btl,Water 500ml/btl",
    cafe: "Hot drinks>Tea with milk/cup,Black tea/cup,Black coffee/cup,Cappuccino/cup,Latte/cup,Hot chocolate/cup;Bakery>Chapati/pc,Maandazi/pc,Cake slice/pc,Doughnut/pc;Cooked food>Sandwich/pc,Omelette/plate",
    bakery: "Bakery>Bread loaf/pc,Buns/pkt,Birthday cake/pc,Cup cakes/pc,Doughnut/pc,Maandazi/pc,Croissant/pc,Cookies/pkt,Pizza base/pc;Groceries>Wheat flour 25kg/bag,Yeast/pkt,Baking powder/pkt",
    juice: "Fresh juice & smoothies>Mango juice/cup,Passion juice/cup,Avocado juice/cup,Sugarcane juice/cup,Orange juice/cup,Mixed fruit juice/cup,Banana smoothie/cup,Watermelon juice/cup;Fruits & vegetables>Fruit salad/plate;Drinks>Water 500ml/btl",
    bar: "Alcohol & spirits>Beer 500ml/btl,Beer (can)/can,Wine 750ml/btl,Whisky (tot)/tot,Konyagi/btl,Gin/btl,Cider/btl;Drinks>Soda 350ml/btl,Water 500ml/btl,Energy drink/can;Cooked food>Nyama choma/kg",
    butchery: "Meat & fish>Beef/kg,Beef without bone/kg,Goat meat/kg,Minced meat/kg,Liver/kg,Beef ribs/kg,Tripe (utumbo)/kg,Whole chicken/pc,Pork/kg,Sausages/pkt,Soup bones/kg",
    fish: "Seafood>Prawns (kamba)/kg,Octopus (pweza)/kg,Squid (ngisi)/kg,Crab/kg,Lobster/kg;Meat & fish>Tilapia (sato)/kg,Nile perch (sangara)/kg,Tuna (jodari)/kg,Kingfish (nguru)/kg,Sardines (dagaa)/kg,Fried fish/pc,Dried fish/kg",
    greengrocer: "Fruits & vegetables>Tomatoes/kg,Onions/kg,Potatoes/kg,Bananas/bunch,Oranges/pc,Mangoes/pc,Cabbage/pc,Carrots/kg,Spinach/bunch,Watermelon/pc,Avocado/pc,Green pepper/kg,Garlic/kg",
    farm: "Grains & cereals>Maize/kg,Paddy (mpunga)/kg,Sorghum/kg;Beans & pulses>Beans/kg,Groundnuts/kg;Fruits & vegetables>Tomatoes/kg,Onions/kg,Cassava/kg,Sweet potatoes/kg;Cash crops>Cotton/kg,Coffee beans/kg,Sunflower seeds/kg",
    livestock: "Livestock & poultry>Cow/pc,Goat/pc,Sheep/pc,Layer chicken/pc,Broiler chicken/pc,Day-old chicks/pc,Pig/pc;Dairy & eggs>Fresh milk/L,Eggs (tray of 30)/tray,Yoghurt/L;Fertilizer>Manure/bag",
    agrovet: "Fertilizer>DAP fertilizer 50kg/bag,Urea fertilizer 50kg/bag,NPK fertilizer 50kg/bag;Seeds & seedlings>Maize seed 2kg/pkt,Tomato seeds/pkt,Onion seeds/pkt;Pesticides & sprays>Herbicide/btl,Insecticide (farm)/btl;Animal feed>Layers mash 70kg/bag;Animal medicines>Dewormer/btl,Poultry vaccine/pc;Farm tools>Knapsack sprayer/pc",
    pharmacy: "Pharmacy>Paracetamol/strip,Amoxicillin/strip,Malaria tablets/pkt,Cough syrup/btl,ORS sachet/pc,Antacid/strip,Eye drops/btl,Condoms/pkt;Medical supplies>Plasters/pkt,Gloves (box)/box,Pregnancy test/pc,Thermometer/pc;Vitamins & supplements>Vitamin C/btl;Baby>Diapers/pkt",
    clinic: "Health services>Consultation/pc,Malaria test/pc,Blood test/pc,Ultrasound/pc,Wound dressing/pc,Injection/pc,Vaccination/pc,Family planning/pc,Pregnancy check-up/pc;Pharmacy>Paracetamol/strip,Amoxicillin/strip;Medical supplies>Syringe/pc",
    cosmetics: "Cosmetics & makeup>Lipstick/pc,Foundation/pc,Mascara/pc,Face powder/pc;Perfume>Perfume/btl,Body spray/btl;Skin care>Face cream/pc,Sunscreen/btl;Personal care>Body lotion/btl,Deodorant/pc;Hair & wigs>Wig/pc;Nails>Nail polish/btl",
    fashion: "Women's clothes>Dress/pc,Blouse/pc,Skirt/pc,Hijab/pc;Men's clothes>Men's shirt/pc,T-shirt/pc,Trousers/pc,Jeans/pc,Suit/pc;Shoes>Men's shoes/pair,Women's shoes/pair,Sneakers/pair;Children's clothes>Kids dress/pc;Bags & wallets>Handbag/pc",
    mitumba: "Second-hand clothes>Second-hand shirt/pc,Second-hand dress/pc,Second-hand jeans/pc,Second-hand T-shirt/pc,Second-hand jacket/pc,Second-hand kids clothes/pc,Second-hand shoes/pair,Second-hand bedsheet/pc,Mitumba bale/bale",
    electronics: "Phones>Smartphone/pc,Button phone (kitochi)/pc;Phone accessories>Phone charger/pc,Earphones/pc,Phone cover/pc,Screen protector/pc,Power bank/pc,USB cable/pc;Tablets & smart watches>Tablet/pc,Smart watch/pc;TV & audio>Television 32 inch/pc,Bluetooth speaker/pc,Radio/pc;Computers & laptops>Laptop/pc",
    repairs: "Repairs>Screen replacement/pc,Battery replacement/pc,Charging port repair/pc,Software flashing/pc,Water damage repair/pc,TV repair/pc,Radio repair/pc,Laptop repair/pc;Phone accessories>Phone charger/pc,Screen protector/pc,Phone battery/pc",
    hardware: "Building materials>Cement 50kg/bag,Sand (trip)/trip,Building blocks/pc;Iron & steel>Iron bar (nondo) 12mm/pc,Binding wire/kg;Roofing>Iron sheet/pc,Roofing nails/kg;Hardware>Nails 1kg/kg,Padlock/pc;Paint>Paint 4L/tin;Plumbing>PVC pipe/pc,Water tap/pc;Tools>Hammer/pc;Tiles & flooring>Floor tiles/box",
    garage: "Repairs>Car service/pc,Oil change/pc,Brake repair/pc,Puncture repair/pc,Engine repair/pc,Wheel alignment/pc,Motorbike service/pc,Car diagnosis/pc;Oils & lubricants>Engine oil 4L/pc,Brake fluid/btl;Spare parts>Brake pads/set,Oil filter/pc,Spark plug/pc;Car batteries>Car battery/pc",
    spares: "Spare parts>Brake pads/set,Oil filter/pc,Air filter/pc,Spark plug/pc,Clutch plate/pc,Shock absorber/pc,Bearing/pc,Headlight/pc,Motorbike chain/pc;Tyres>Car tyre/pc,Motorbike tyre/pc,Inner tube/pc;Oils & lubricants>Engine oil 1L/btl;Car batteries>Car battery/pc",
    fuel: "Gas & fuel>Petrol/L,Diesel/L,Kerosene/L,Gas refill 6kg/pc,Gas refill 15kg/pc;Oils & lubricants>Engine oil 1L/btl,Engine oil 4L/pc,Brake fluid/btl,Coolant/btl;Tyres>Car tyre/pc;Drinks>Water 500ml/btl",
    stationery: "Stationery>Exercise book/pc,Pen/pc,Pencil/pc,Ruler/pc,Envelope/pc,Glue/pc,Calculator/pc;Printing & photocopy>Photocopy (page)/page,Printing (page)/page,Lamination/pc,Scanning (page)/page;Office supplies>Printer paper A4/ream,Receipt book/pc;Books>Textbook/pc",
    mobile: "Mobile money>M-Pesa float/pc,Airtel Money float/pc,Mixx by Yas float/pc,HaloPesa float/pc;Phone & airtime>Airtime voucher/pc,SIM card/pc,Data bundle/pc,SIM replacement/pc;Phone accessories>Phone charger/pc,Earphones/pc,Phone cover/pc",
    transport: "Transport & delivery>Boda trip/trip,Taxi trip/trip,Bajaji trip/trip,Airport transfer/trip,Parcel delivery/pc,House moving/trip,Lorry trip/trip,Trip to town/trip,Full day driver/day",
    carwash: "Laundry & cleaning services>Car wash/pc,Full car wash with engine/pc,Motorbike wash/pc,Bajaji wash/pc,Interior cleaning/pc,Carpet cleaning/pc,Laundry (kg)/kg;Car care & accessories>Car wax/pc,Car perfume/pc;Drinks>Soda 350ml/btl",
    school: "Courses & training>School fees (term)/term,Monthly fees/month,Registration fee/pc,Exam fee/pc,Tuition class/month,Computer class/month,Language class/month,School transport/month;Uniforms>School uniform/pc;Stationery>Exercise book/pc;Books>Textbook/pc",
    lodge: "Rooms & lodging>Single room (night)/night,Double room (night)/night,Family room (night)/night,Self-contained room (night)/night,Conference room/day,Extra bed/night;Cooked food>Breakfast/plate;Drinks>Water 500ml/btl,Soda 350ml/btl;Laundry & cleaning services>Laundry (kg)/kg",
    events: "Events & tickets>Wedding decoration/pc,Catering (per person)/person,MC service/pc,Event planning/pc,Event ticket/pc,Birthday party package/pc;Rentals>Tent hire/day,Chairs hire/day,Table hire/day,Sound system hire/day;Party supplies>Balloons/pkt",
    photo: "Photo & video>Passport photos/set,Photo shoot/pc,Wedding photos/pc,Video shooting/pc,Photo printing/pc,Photo editing/pc,Drone video/pc,Photo frame/pc,Photo album/pc;Printing & photocopy>Banner printing/pc,Card printing/pc",
    gym: "Gym & fitness>Monthly membership/month,Daily pass/day,Personal trainer/session,Aerobics class/session,Yoga class/session,Dumbbells/pair,Skipping rope/pc,Yoga mat/pc;Sportswear>Gym wear/pc;Vitamins & supplements>Protein powder/pc;Drinks>Water 500ml/btl",
    crafts: "Handmade & souvenirs>Woven basket (kikapu)/pc,Wood carving (kinyago)/pc,Beaded necklace/pc,Beaded sandals/pair,Clay pot (chungu)/pc,Tingatinga painting/pc,Batik/pc,Key holder/pc;Carpets & mats>Floor mat (mkeka)/pc;Art & crafts>Beads/pkt",
    furniture: "Furniture>Bed/pc,Sofa set/set,Dining table/pc,Wooden chair/pc,Wardrobe/pc,TV stand/pc,Office desk/pc,Coffee table/pc,Shoe rack/pc;Doors, windows & glass>Wooden door/pc;Bedding & curtains>Mattress/pc;Timber>Timber 2x4/pc",
    water: "Drinks>Water 500ml/btl,Water 1.5L/btl,Water 20L refill/pc,Water 20L with bottle/pc,Water (carton)/carton,Soda 350ml/btl,Soda (crate)/crate,Juice 500ml/btl,Energy drink/can;Frozen>Ice cubes/bag,Ice block/pc;Home appliances>Water dispenser/pc",
    gas: "Cooking gas>Gas refill 6kg/pc,Gas refill 13kg/pc,Gas refill 15kg/pc,Gas refill 38kg/pc,Gas cylinder 6kg with gas (new)/pc,Gas cylinder 15kg with gas (new)/pc;Gas accessories>Gas burner (top)/pc,Gas regulator/pc,Gas hose pipe/pc,Gas cooker 2 plates/pc",
    grains: "Grains & cereals>Maize/kg,Rice/kg,Paddy (mpunga)/kg,Wheat/kg,Sorghum/kg,Millet/kg;Beans & pulses>Beans/kg,Green grams (choroko)/kg,Cowpeas (kunde)/kg,Pigeon peas (mbaazi)/kg,Groundnuts/kg;Groceries>Maize flour/kg",
    mill: "Services>Maize milling/kg,Maize hulling/kg,Rice milling/kg,Wheat milling/kg,Porridge flour milling/kg,Animal feed milling/kg;Groceries>Maize flour (sembe)/kg,Maize flour (dona)/kg,Porridge flour/kg;Animal feed>Maize bran (pumba)/kg",
    charcoal: "Gas & fuel>Charcoal sack/bag,Charcoal (tin)/tin,Charcoal (bucket)/bucket,Firewood (bundle)/bundle,Charcoal briquettes/kg,Fire starter/pkt;Kitchenware>Charcoal stove (jiko)/pc",
    solar: "Solar & power>Solar panel 100W/pc,Solar panel 200W/pc,Solar battery/pc,Inverter/pc,Charge controller/pc,Generator/pc,Solar lamp/pc;Lights & electrical>LED bulb/pc,Extension cable/pc,Socket/pc,Switch/pc,Electric wire/m;Cameras & security>CCTV camera/pc",
    bookshop: "Books>Textbook/pc,Story book/pc,Dictionary/pc,Bible/pc,Quran/pc,Novel/pc,Magazine/pc;Stationery>Exercise book/pc,Pen/pc,Pencil/pc,School bag/pc;Art & crafts>Drawing colours/pkt",
    jewelry: "Jewellery & watches>Gold ring/pc,Silver ring/pc,Wedding ring/pair,Necklace/pc,Earrings/pair,Bracelet/pc,Men's watch/pc,Ladies watch/pc,Anklet/pc,Watch battery change/pc;Gifts>Gift box/pc",
    florist: "Flowers & plants>Rose bouquet/pc,Roses/bunch,Mixed bouquet/pc,Potted plant/pc,Funeral wreath/pc,Wedding bouquet/pc,Artificial flowers/bunch,Flower pot/pc;Gifts>Gift box/pc,Teddy bear/pc,Gift card/pc,Chocolate gift/pc",
    toys: "Toys & sports>Toy car/pc,Doll/pc,Puzzle/pc,Building blocks (toy)/set,Football/pc,Kids bicycle/pc;Baby>Diapers/pkt,Feeding bottle/pc,Baby walker/pc,Baby wipes/pkt;Children's clothes>Baby clothes set/set;Party supplies>Balloons/pkt",
    sports: "Toys & sports>Football/pc,Basketball/pc,Volleyball/pc,Netball/pc,Tennis racket/pc,Skipping rope/pc;Sportswear>Football jersey/pc,Football boots/pair,Tracksuit/pc,Shin guards/pair;Gym & fitness>Dumbbells/pair,Yoga mat/pc",
    petshop: "Pet & farm>Dog food 5kg/bag,Cat food 1kg/pkt,Bird food/pkt,Fish food/pkt,Dog collar/pc,Dog leash/pc,Pet cage/pc,Cat litter/bag,Pet shampoo/btl,Puppy/pc;Animal medicines>Pet dewormer/pc,Flea spray/btl",
    textile: "Fabrics & kitenge>Kitenge 6 yards/pc,Kanga (pair)/pair,Masai shuka/pc,Suit fabric/m,Lace fabric/m,Satin fabric/m,Cotton fabric/m,Curtain fabric/m;Sewing & tailoring>Thread (uzi)/pc,Buttons/pkt,Zipper/pc,Lining/m",
    shoes: "Repairs>Shoe polishing/pair,Shoe sole repair/pair,Shoe stitching/pair,Heel replacement/pair,Bag repair/pc,Zipper repair/pc;Shoes>Shoe polish/tin,Shoe laces/pair,Leather sandals/pair,Shoe brush/pc,Insoles/pair",
    bicycle: "Motorbikes & bicycles>Bicycle/pc,Kids bicycle/pc,Motorbike/pc,Motorbike helmet/pc;Spare parts>Bicycle chain/pc,Motorbike chain/pc,Bicycle pedal/pair,Brake pads/set;Tyres>Bicycle tyre/pc,Motorbike tyre/pc,Inner tube/pc;Repairs>Puncture repair/pc",
    mattress: "Bedding & curtains>Mattress/pc,Pillow/pc,Bedsheet/pc,Blanket/pc,Duvet/pc,Mosquito net/pc,Curtain/pc;Furniture>Bed/pc,Sofa set/set;Carpets & mats>Carpet/pc,Doormat/pc;Home decor>Wall clock/pc,Mirror/pc",
    liquor: "Alcohol & spirits>Red wine 750ml/btl,White wine 750ml/btl,Whisky 750ml/btl,Vodka 750ml/btl,Gin 750ml/btl,Konyagi/btl,Brandy/btl,Rum/btl,Champagne/btl,Beer (crate)/crate,Liqueur/btl;Drinks>Tonic water/btl",
    icecream: "Ice cream & desserts>Ice cream cone/pc,Ice cream cup/cup,Ice cream 1L/tub,Ice lolly/pc,Frozen yoghurt/cup,Fruit salad with ice cream/plate;Snacks>Popcorn/pkt,Crisps/pkt,Biscuits/pkt;Drinks>Soda 350ml/btl,Milkshake/cup",
    optician: "Eye & dental care>Eye test/pc,Reading glasses/pc,Prescription glasses/pc,Glasses frame/pc,Lenses/pair,Contact lenses/pair,Glasses case/pc,Lens cleaner/btl,Glasses repair/pc;Caps, belts & glasses>Sunglasses/pc;Pharmacy>Eye drops/btl",
    dental: "Health services>Dental check-up/pc,Tooth cleaning/pc,Tooth filling/pc,Tooth removal/pc,Root canal/pc,Teeth whitening/pc,Braces/pc,Dental X-ray/pc;Eye & dental care>Dentures/set,Mouthwash/btl,Dental floss/pc;Personal care>Toothbrush/pc,Toothpaste/pc",
    vet: "Health services>Animal treatment/pc,Animal vaccination/pc,Farm visit/pc,Artificial insemination/pc,Animal surgery/pc,Pregnancy check (animal)/pc;Animal medicines>Dewormer/btl,Poultry vaccine/pc,Acaricide (tick dip)/btl,Antibiotic injection/btl;Animal feed>Mineral lick/pc",
    laundry: "Laundry & cleaning services>Wash and iron (kg)/kg,Wash only (kg)/kg,Ironing (piece)/pc,Suit dry cleaning/pc,Dress dry cleaning/pc,Blanket washing/pc,Duvet washing/pc,Curtain washing/pc,Carpet washing/pc,Shoe washing/pair",
    cleaning: "Laundry & cleaning services>House cleaning/pc,Office cleaning/month,Sofa cleaning/pc,Carpet cleaning/pc,Window cleaning/pc,Water tank cleaning/pc,After building cleaning/pc,Garbage collection/month,Pest control/pc;Cleaning supplies>Floor cleaner/btl,Toilet cleaner/btl",
    security: "Services>Night guard (month)/month,Day guard (month)/month,Event security/day,Guard with dog/month,Cash escort/trip,Alarm response/month;Cameras & security>CCTV camera/pc,CCTV installation/pc,Alarm system/pc,Security light/pc",
    construction: "Services>House building/pc,Wall building/pc,Plastering/m²,Painting work/m²,Tiling work/m²,Roofing work/pc,Foundation work/pc,House plan drawing/pc,Labour (day)/day;Building materials>Cement 50kg/bag,Building blocks/pc,Sand (trip)/trip",
    fundi: "Repairs>House wiring/pc,Socket installation/pc,Light installation/pc,Pipe repair/pc,Tap fixing/pc,Toilet installation/pc,Water pump repair/pc,Drain unblocking/pc;Lights & electrical>LED bulb/pc,Socket/pc,Switch/pc;Plumbing>PVC pipe/pc,Water tap/pc",
    it: "Repairs>Computer repair/pc,Windows installation/pc,Virus removal/pc,Data recovery/pc,Network installation/pc;Digital products>Website design/pc,Antivirus/pc,Software installation/pc;Computers & laptops>Laptop/pc,Keyboard/pc,Computer mouse/pc;Printers & internet>Printer/pc,WiFi router/pc",
    printing: "Printing & photocopy>T-shirt printing/pc,Banner printing/pc,Business cards/pkt,Flyers/pkt,Stickers/pc,Mug printing/pc,Cap printing/pc,Poster printing/pc,Wedding cards/pc;Office supplies>Rubber stamp/pc,Receipt book/pc;Digital products>Logo design/pc",
    travel: "Events & tickets>Air ticket/pc,Bus ticket/pc,Train ticket/pc,Ferry ticket/pc,Safari package/person,City tour/person,Zanzibar package/person,Mountain climbing package/person;Services>Visa assistance/pc,Hotel booking/pc;Transport & delivery>Airport transfer/trip",
    carhire: "Transport & delivery>Small car for one day/day,Family car for one day/day,Safari car for one day/day,Minibus for one day/day,Wedding car/day,Pickup for one day/day,Car with driver/day,Airport transfer/trip,Extra hour/hour",
    driving: "Courses & training>Driving course (car)/pc,Driving course (motorbike)/pc,Driving course (lorry)/pc,Driving lesson (one)/pc,Road signs class/pc,Driving test fee/pc,Refresher course/pc;Services>Licence processing/pc;Books>Road signs book/pc",
    daycare: "Courses & training>Monthly fee/month,Daily care/day,Half day care/day,Registration fee/pc,Holiday care/week,School transport/month,Meals (month)/month;Uniforms>School uniform/pc;Baby>Diapers/pkt;Toys & sports>Toy blocks/set",
    realestate: "Land & houses>House for rent/month,Apartment for rent/month,Room for rent/month,House for sale/pc,Plot of land/pc,Farm land (acre)/acre,Shop for rent/month,Office for rent/month;Services>Rent commission/pc,House viewing fee/pc,Property valuation/pc",
    consult: "Services>Monthly bookkeeping/month,Tax return filing/pc,Business registration/pc,Audit/pc,Business plan writing/pc,Payroll (month)/month,TIN registration/pc,Consultation (hour)/hour,Contract writing/pc;Courses & training>Business training/pc",
    insurance: "Services>Motor insurance/year,Motorbike insurance/year,Health insurance/year,Life insurance/month,Home insurance/year,Business insurance/year,Travel insurance/pc,Funeral cover/month,Farm insurance/pc,Claim support/pc",
    games: "Gaming>PlayStation 1 hour/hour,PlayStation game/pc,Pool table game/pc,VR game/pc,Computer game 1 hour/hour,Game controller/pc;Events & tickets>Movie ticket/pc,Football match entry/pc;Drinks>Soda 350ml/btl;Snacks>Popcorn/pkt,Crisps/pkt",
    music: "Rentals>Sound system hire/day,Microphone hire/day,Stage lights hire/day,Projector hire/day,Generator hire/day;Events & tickets>DJ service/pc,MC service/pc,Live band/pc;Musical instruments>Guitar/pc,Piano keyboard/pc;Services>Song recording/pc",
    honey: "Beekeeping>Honey 500g/btl,Honey 1kg/btl,Honey 5L/bucket,Raw honey/kg,Honey comb/kg,Beeswax/kg,Bee pollen/pkt,Beehive/pc,Bee suit/pc,Bee smoker/pc;Skin care>Beeswax cream/pc",
    fishfarm: "Meat & fish>Tilapia/kg,Catfish (kambale)/kg,Dried fish/kg,Fried fish/pc,Smoked fish/kg;Livestock & poultry>Tilapia fingerlings/pc,Catfish fingerlings/pc;Animal feed>Fish feed/bag;Fishing gear>Fishing net/pc,Fish pond liner/pc",
    timber: "Timber>Timber 2x2/pc,Timber 2x4/pc,Timber 2x6/pc,Timber 1x8/pc,Hardwood (mninga)/pc,Plywood/pc,MDF board/pc,Poles (mirunda)/pc,Ceiling timber/pc,Sawdust/bag;Services>Wood cutting/pc;Doors, windows & glass>Wooden door/pc",
    quarry: "Building materials>Sand (trip)/trip,Ballast (trip)/trip,Building stones/trip,Gravel (trip)/trip,Building blocks/pc,Paving blocks/m²,Murram (trip)/trip,Hardcore stones/trip,Bricks/pc,Quarry dust/trip;Transport & delivery>Lorry trip/trip",
    market: "Fruits & vegetables>Tomatoes/kg,Onions/kg,Bananas/bunch,Oranges/pc,Cabbage/pc;Beans & pulses>Beans/kg;Grains & cereals>Rice/kg,Maize/kg;Spices & herbs>Spices mix/pkt;Meat & fish>Sardines (dagaa)/kg;Second-hand clothes>Second-hand shirt/pc",
    rental: "Wedding & formal wear>Wedding gown/day,Bridesmaid dress/day,Suit/day,Tuxedo/day,Graduation gown/day,Traditional outfit/day,Kids formal wear/day;Rentals>Decoration set/day,Chair covers/day,Backdrop/day;Jewellery & watches>Bridal jewellery set/day",
    hire: "Rentals>Concrete mixer/day,Generator/day,Excavator/day,Bulldozer/day,Tipper truck/day,Water pump/day,Scaffolding/day,Compactor/day,Welding machine/day,Drill machine/day;Farm machines>Tractor/day,Power tiller/day",
    online: "Women's clothes>Dress/pc,Handbag/pc;Shoes>Sneakers/pair;Phones>Smartphone/pc;Phone accessories>Earphones/pc,Phone cover/pc;Cosmetics & makeup>Lipstick/pc;Perfume>Perfume/btl;Jewellery & watches>Watch/pc;Home decor>Wall clock/pc;Hair & wigs>Wig/pc",
    other: "Groceries>Sugar 1kg/pkt,Rice 1kg/kg;Drinks>Soda 500ml/btl,Water 500ml/btl;Household>Bar soap/bar;Services>Service fee/pc,Consultation/pc;Stationery>Pen/pc;Phone & airtime>Airtime voucher/pc"
  };
  /* sizes people sell, by category */
  var CLOTH = "S,M,L,XL,XXL", SIZES = {
    "Men's clothes": CLOTH, "Women's clothes": CLOTH, "Sportswear": CLOTH, "Uniforms": CLOTH, "Underwear & socks": CLOTH, "Clothing & shoes": CLOTH, "Second-hand clothes": CLOTH, "Wedding & formal wear": CLOTH, "Religious wear": "52,54,56,58,60",
    "Children's clothes": "0-1 yr,2-3 yrs,4-5 yrs,6-8 yrs,9-12 yrs", "Shoes": "37,38,39,40,41,42,43,44", "Bedding & curtains": "3 × 6,4 × 6,5 × 6,6 × 6", "Furniture": "3 × 6,4 × 6,5 × 6,6 × 6",
    "Drinks": "350 ml,500 ml,1 L,1.5 L", "Fresh juice & smoothies": "300 ml,500 ml,1 L", "Hot drinks": "Small,Large", "Alcohol & spirits": "250 ml,350 ml,750 ml,1 L", "Dairy & eggs": "250 ml,500 ml,1 L", "Groceries": "500 g,1 kg,2 kg,5 kg,25 kg",
    "Grains & cereals": "1 kg,5 kg,25 kg,50 kg,100 kg", "Beans & pulses": "1 kg,5 kg,25 kg,100 kg", "Cooked food": "Half plate,Full plate", "Bakery": "Small,Medium,Large", "Ice cream & desserts": "Small,Medium,Large", "Spices & herbs": "50 g,100 g,250 g,500 g",
    "Paint": "1 L,4 L,20 L", "Fertilizer": "5 kg,10 kg,25 kg,50 kg", "Animal feed": "10 kg,25 kg,50 kg,70 kg", "Pet & farm": "1 kg,5 kg,10 kg", "Seeds & seedlings": "50 g,100 g,1 kg,2 kg", "Pesticides & sprays": "100 ml,250 ml,500 ml,1 L", "Cooking gas": "6 kg,13 kg,15 kg,38 kg", "Gas & fuel": "6 kg,15 kg,38 kg",
    "Perfume": "30 ml,50 ml,100 ml", "Personal care": "100 ml,200 ml,400 ml", "Skin care": "50 ml,100 ml,200 ml", "Baby": "S,M,L,XL", "Beekeeping": "250 g,500 g,1 kg,5 kg", "Oils & lubricants": "500 ml,1 L,4 L,20 L", "Car batteries": "N50,N70,N100", "Tyres": "13,14,15,16,17",
    "Iron & steel": "8 mm,10 mm,12 mm,16 mm", "Roofing": "Gauge 28,Gauge 30,Gauge 32", "Tiles & flooring": "30 × 30,40 × 40,60 × 60", "Plumbing": "1/2 inch,3/4 inch,1 inch,4 inch", "Timber": "2 × 2,2 × 4,2 × 6,1 × 8", "Solar & power": "50 W,100 W,200 W,300 W", "Lights & electrical": "5 W,9 W,15 W,20 W", "TV & audio": "24 inch,32 inch,43 inch,55 inch",
    "Irrigation & water": "500 L,1000 L,2000 L,5000 L", "Carpets & mats": "4 × 6,5 × 7,6 × 9", "Beauty services": "Short hair,Medium hair,Long hair", "Printing & photocopy": "A4,A3,A2,A1", "Phones": "64 GB,128 GB,256 GB", "Computers & laptops": "256 GB,512 GB,1 TB", "Transport & delivery": "Near,Far"
  };
  /* work, not goods: nothing is counted in stock */
  var WORK = { "Services": 1, "Repairs": 1, "Beauty services": 1, "Transport & delivery": 1, "Rooms & lodging": 1, "Health services": 1, "Laundry & cleaning services": 1, "Courses & training": 1, "Photo & video": 1, "Events & tickets": 1, "Printing & photocopy": 1 };
  var TIME = { hour: 1, day: 1, night: 1, week: 1, month: 1, term: 1, year: 1, session: 1, trip: 0, person: 1 };
  /* made by the business itself when it is a kitchen, bakery or workshop */
  var MADE = { "Cooked food": 1, "Bakery": 1, "Hot drinks": 1, "Fresh juice & smoothies": 1, "Ice cream & desserts": 1, "Furniture": 1, "Handmade & souvenirs": 1 };
  var memo = {};
  function kit(biz) {
    if (memo[biz]) return memo[biz];
    var k = { cats: [], items: [], main: "" };
    (Object.prototype.hasOwnProperty.call(KIT, biz) ? KIT[biz] : "").split(";").forEach(function (g) {
      var i = g.indexOf(">"); if (i < 0) return; var c = g.slice(0, i); k.cats.push(c);
      g.slice(i + 1).split(",").forEach(function (x) { var j = x.lastIndexOf("/"); k.items.push({ n: x.slice(0, j), c: c, u: x.slice(j + 1) }); });
    });
    k.main = ANY[biz] ? "" : k.cats[0] || ""; return (memo[biz] = k);
  }
  window.TzBiz = {
    /* {cats:[…], items:[{n:name, c:category, u:unit}], main:"category for unknown names"} */
    kit: kit,
    types: Object.keys(KIT),
    sizes: function (cat) { return Object.prototype.hasOwnProperty.call(SIZES, cat) ? SIZES[cat].split(",") : []; },
    /* how something is sold here: "stock", "service", "made" or "rent"; usual = the business's own way */
    kind: function (cat, usual, name, unit) {
      var n = String(name || "").toLowerCase();
      if (usual === "rent" || cat === "Rentals") return "rent";
      if (/(frame|album)s?$/.test(n)) return "stock";
      if (WORK[cat] || TIME[unit] || /\b(sewing|repair|change|service|installation|editing|design|eye test)$/.test(n) || (usual === "service" && /\b(game|entry)$/.test(n))) return "service";
      return usual === "made" && MADE[cat] ? "made" : "stock";
    }
  };
})();
