// Starter catalogue: 54 products across 9 categories. Brands are fictional.
export const CATEGORIES = ['Water Purifiers','RO Systems','UV Purifiers','Water Dispensers','Water Pumps','Filters','Membranes','Spare Parts','Accessories'];
const DESC = {
  'Water Purifiers': 'Multi-stage purifier with high storage, removes dissolved impurities and gives great-tasting drinking water.',
  'RO Systems': 'Reverse osmosis system that reduces TDS, hardness, heavy metals and chemicals for safe household or commercial use.',
  'UV Purifiers': 'Ultraviolet purification that neutralises bacteria and viruses without changing the natural taste of water.',
  'Water Dispensers': 'Convenient dispenser with food-grade tank, child-safe taps and energy efficient cooling/heating.',
  'Water Pumps': 'Durable, energy-efficient pump built for steady pressure, low noise and long service life.',
  'Filters': 'Replacement filter cartridge that traps sediments, chlorine and odour before they reach the purifier.',
  'Membranes': 'High-rejection membrane that delivers consistent flow and long life across varying TDS levels.',
  'Spare Parts': 'Genuine-fit replacement part tested for compatibility with common domestic RO and UV purifiers.',
  'Accessories': 'Practical accessory that makes installation, monitoring or storage easier.'
};
const RAW = [
 ['Water Purifiers',['Pure 7L RO+UV Wall Mount',12999],['Smart 9L Alkaline Purifier',15999],['Compact 6L Purifier',9499],['Copper+ 8L Purifier',13999],['Gravity 12L Purifier',2999],['Tabletop 5L Purifier',8499]],
 ['RO Systems',['Domestic RO System 10L',10999],['Under-Sink RO System 12L',14499],['Commercial RO Plant 25 LPH',34999],['Commercial RO Plant 50 LPH',54999],['TDS Controller RO 8L',11999],['Hot & Cold RO Purifier',21999]],
 ['UV Purifiers',['UV Water Purifier 6L',6999],['UV+UF Purifier 8L',8999],['Inline UV Sterilizer 12W',4499],['UV Lamp Purifier 10L',7499],['UV Tank Purifier 15L',9999],['Smart UV Purifier with Display',11499]],
 ['Water Dispensers',['Hot & Normal Dispenser',7999],['Hot Cold & Normal Dispenser',11999],['Bottom Loading Dispenser',14999],['Table Top Dispenser',5499],['Floor Standing Dispenser',12999],['Touchless Dispenser',16999]],
 ['Water Pumps',['Self-Priming Pump 0.5 HP',4999],['Booster Pump 0.5 HP',5999],['RO Booster Pump 100 GPD',2799],['Submersible Pump 1 HP',8499],['Centrifugal Pump 1 HP',7299],['Jet Pump 0.75 HP',6499]],
 ['Filters',['Sediment Filter 10 inch',349],['Carbon Block Filter 10 inch',499],['Inline Carbon Filter',299],['Spun Filter Cartridge',249],['Pre-Filter Housing 10 inch',899],['Iron Removal Filter',2499]],
 ['Membranes',['RO Membrane 75 GPD',1299],['RO Membrane 100 GPD',1599],['RO Membrane 150 GPD',1999],['Commercial RO Membrane 4040',7999],['Commercial RO Membrane 4021',5999],['UF Membrane Cartridge',1199]],
 ['Spare Parts',['SMPS Adaptor 24V',449],['Solenoid Valve 24V',399],['Float Valve',199],['High Pressure Switch',299],['Pump Motor 24V',899],['Flow Restrictor',149]],
 ['Accessories',['Purifier Wall Stand',699],['TDS Meter Digital',499],['Storage Tank 20L',1299],['Installation Kit with Fittings',599],['Drain Saddle Kit',249],['Purifier Service Kit',1199]]
];
const BRANDS = ['AquaNova','PureFlow','HydroMax'];
export const PRODUCTS = [];
let n = 0;
for (const [category, ...items] of RAW) for (const [title, price] of items) {
  const name = `${BRANDS[n % 3]} ${title}`;
  PRODUCTS.push({
    id: 'P' + String(n + 1).padStart(3, '0'), name, category,
    description: `${name}. ${DESC[category]}`,
    price, wholesalePrice: Math.round(price * 0.78),
    stock: 10 + ((n * 7) % 40), imageUrl: ''
  });
  n++;
}
