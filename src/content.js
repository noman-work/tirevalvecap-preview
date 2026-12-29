/* All shop wording that is not a product name. Facts come from docs/research.md. */
exports.CATS = {
  'tire-valve-caps': { name: 'Tire valve caps', one: 'Valve caps', place: 'Wheels', intro: 'Aluminum caps with a rubber O-ring inside, in a universal size that fits all cars.' },
  'license-plate-frames': { name: 'License plate frames', one: 'Plate frame', place: 'Plate', intro: 'Glossy carbon fiber with a UV clear coat. They fit standard US and Canadian plates only.' },
  'license-plate-bolts': { name: 'License plate bolts', one: 'Plate bolts', place: 'Plate', intro: 'Aluminum bolts with a 20 mm logo on the head, in black or silver.' },
  'keychains': { name: 'Keychains', one: 'Keychain', place: 'Keys', intro: 'Carbon fiber, leather or plain metal, with your badge on the front.' },
  'led-ashtray': { name: 'LED ashtrays', one: 'LED ashtray', place: 'Cup holder', intro: 'Aluminum ashtrays that sit in a cup holder. A light turns on when you open the lid.' },
  'sunglasses-clip-holder': { name: 'Sunglasses clip holders', one: 'Glasses clip', place: 'Sun visor', intro: 'Alcantara leather clips for the sun visor, lined with sponge so your glasses do not scratch.' },
  'car-air-freshener': { name: 'Car air fresheners', one: 'Air freshener', place: 'Air vent', intro: 'Napa leather clips for an air vent, in 4 colors. Each one comes with 3 scented refills.' },
  'headrest-hooks': { name: 'Headrest hooks', one: 'Headrest hook', place: 'Headrest', intro: 'Hang bags and shopping behind the seat. They hook onto the headrest without tools.' }
};
// 3 x 3 board on the home page: the dial sits in the middle.
exports.BOARD = ['tire-valve-caps', 'license-plate-frames', 'keychains', 'license-plate-bolts', 'DIAL', 'led-ashtray', 'headrest-hooks', 'sunglasses-clip-holder', 'car-air-freshener'];
exports.STYLES = {
  'tire-valve-caps': {
    hex: ['Chrome hex', 'Six-sided chrome cap with a color badge', 'Standard logo'],
    ringed: ['Engraved with rings', 'Straight cap with silver rings and a laser engraved logo', 'Standard logo'],
    knurled: ['Black grip', 'Black cap with a diamond grip pattern', 'Logo 20% larger'],
    silver: ['Silver grip', 'Silver chrome cap with grooved sides', 'Logo 20% larger'],
    chrome: ['Smooth chrome', 'Polished chrome cap with plain sides', 'Logo 20% larger'],
    special: ['Other shapes']
  },
  'keychains': {
    'carbon-metal': ['Carbon and metal frame', '8.2 cm long, about 30\u00a0g'],
    carbon: ['Carbon on leather', '3.2 in long, 30 g'],
    braided: ['Braided leather', '5.3 in long with the ring'],
    strap: ['Leather strap', '3.4 in long with the ring'],
    loop: ['Leather loop', '11.5 cm long'],
    metal: ['All metal', 'Sizes vary by design']
  },
  'led-ashtray': { small: ['Small, engraved front', '68 × 70 mm'], large: ['Large, engraved front', '102 × 70 mm'], lid: ['Logo on the lid', '65 × 105 mm'] }
};
exports.COMBOS = {
  tvc2: ['2 sets of tire valve caps', 10, ['tire-valve-caps', 'tire-valve-caps'], 'bundle-2-tire-valve-cap-sets'],
  key2: ['2 sets of keychains', 10, ['keychains', 'keychains'], 'bundle-2-keychain-sets'],
  sun2: ['2 sunglasses holders', 10, ['sunglasses-clip-holder', 'sunglasses-clip-holder'], 'bundle-2-sunglasses-holders'],
  ash2: ['2 ashtrays', 10, ['led-ashtray', 'led-ashtray'], 'bundle-2-ashtrays'],
  air2: ['2 air fresheners', 10, ['car-air-freshener', 'car-air-freshener'], 'bundle-2-air-fresheners'],
  tvc_key: ['Valve caps + keychain', 10, ['tire-valve-caps', 'keychains'], 'bundle-valve-cap-keychain'],
  frm_blt: ['Plate frame + bolts', 15, ['license-plate-frames', 'license-plate-bolts'], 'bundle-license-plate-frame-bolts'],
  frm_tvc: ['Plate frame + valve caps', 15, ['license-plate-frames', 'tire-valve-caps'], 'bundle-license-plate-frame-valve-caps'],
  frm_key: ['Plate frame + keychain', 15, ['license-plate-frames', 'keychains'], 'bundle-license-plate-frame-keychain'],
  frm_tvc_key: ['Plate frame + valve caps + keychain', 15, ['license-plate-frames', 'tire-valve-caps', 'keychains'], 'bundle-frame-valve-caps-keychain'],
  frm_tvc_blt: ['Plate frame + valve caps + bolts', 15, ['license-plate-frames', 'tire-valve-caps', 'license-plate-bolts'], 'bundle-frame-valve-caps-bolts'],
  frm_key_blt: ['Plate frame + keychain + bolts', 15, ['license-plate-frames', 'keychains', 'license-plate-bolts'], 'bundle-frame-keychain-bolts']
};
exports.LINE = { // one plain sentence per item type, used on product pages
  'tire-valve-caps': 'Screw-on caps for your tire valves. The rubber ring inside helps stop air leaks.',
  'license-plate-frames': 'A glossy carbon fiber frame with a UV clear coat that protects it from the sun. Buy 1, or 2 for the front and back.',
  'license-plate-bolts': 'Bolts with a badge on the head, to hold your license plate or frame.',
  'keychains': 'A keychain with your badge on the front.',
  'led-ashtray': 'A closed ashtray for the cup holder. It lights up when you open it and is easy to clean.',
  'sunglasses-clip-holder': 'Clips to the sun visor and holds your glasses. You can open it with one hand.',
  'car-air-freshener': 'A leather disc that clips to an air vent and holds a scented refill.',
  'headrest-hooks': 'Hooks onto the headrest so bags stay off the seat and the floor. Pick 1 or 2 hooks, in black or grey.'
};
exports.EMAIL = 'support@tirevalvecap.com';
exports.ADDRESS = ['Flat A 29/F Tower 1A', 'Grand Montara', 'Lohas Park NT', 'Hong Kong'];
exports.HOURS = [['Monday to Friday', '9:00 to 20:00'], ['Saturday', '11:00 to 15:00']];
exports.FAQ = [
  ['What does shipping cost?', 'Shipping is free on all orders.'],
  ['Which carriers do you use?', 'YunExpress, DHL and UPS.'],
  ['How long until my order is sent?', 'We need 1 to 2 working days to prepare it. See the <a href="{r}shipping-policy/index.html">shipping policy</a> for delivery times.'],
  ['My tracking number shows nothing. Is it wrong?', 'It usually takes 3 to 4 working days before a new tracking number shows an update.'],
  ['How can I pay?', 'By credit card through PayPal checkout. We also accept international money orders. Email us first if you want to pay that way.'],
  ['Do the valve caps fit my car?', 'They are a universal size that fits all cars. You screw them on by hand.'],
  ['Do the plate frames fit my plate?', 'They fit standard plates in the United States and Canada. They do not fit plates from other countries.'],
  ['Can I return something?', 'Yes, there is a 30-day policy. Read the <a href="{r}refund-returns/index.html">refund and returns policy</a> before you send anything back.'],
  ['Can I call you?', 'We give support by email. We usually reply within 24 hours.']
];

// Only used to group the list of makes.
const MOTO = 'aprilia benelli buell ducati harley-davidson indian kawasaki ktm triumph vespa yamaha'.split(' ');
const WHEEL = 'abt ac-schnitzer advan anrky avid1 bbs bc-forged brabus breyton carlsson ccw continental dick-cepek enkei f1r forgestar forgiato goodyear hamann hankook hre konig lexani mayhem momo moto-metal mrr-design mugen novitec oz-racing pro-comp rays rbp rennen rohana rotiform ssr techart tis toyo trd ultra-motorsports vision volk-racing vorsteiner vossen voxx work'.split(' ');
exports.KINDS = [['Cars', m => !MOTO.includes(m) && !WHEEL.includes(m)], ['Motorcycles', m => MOTO.includes(m)], ['Wheels, tires and tuning', m => WHEEL.includes(m)]];
exports.OTHER = { 'tire-valve-caps': 'finish', keychains: 'material', 'led-ashtray': 'size' };
exports.FIT = {
  'tire-valve-caps': ['Unscrew the old cap from the tire valve.', 'Screw the new cap on by hand.', 'Do the same on all 4 tires.'],
  'license-plate-frames': ['Take out the bolts of your plate.', 'Put the frame over the plate and line up the holes.', 'Put the bolts back in.'],
  'license-plate-bolts': ['Take out the old plate bolts.', 'Put the new bolts through the plate.', 'Tighten them.'],
  'car-air-freshener': ['Open the clip and put in a refill.', 'Close it.', 'Push the clip onto an air vent.'],
  'headrest-hooks': ['Put the strap around a headrest post.', 'Let the hook hang behind the seat.', 'Hang your bag on it.'],
  'sunglasses-clip-holder': ['Slide the clip onto the sun visor.', 'Open it with one hand.', 'Put your glasses in.']
};
