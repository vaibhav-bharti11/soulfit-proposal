// Seed data for the catalogue. Used by prisma/seed.mjs only.

export const SEED_PRODUCTS = [
  {
    slug: 'foxtail-millet',
    name: 'Foxtail Millet',
    local: 'Kangni · Thinai',
    latin: 'Setaria italica',
    kind: 'Whole millet',
    weight: '500 g',
    price: 189,
    stock: 42,
    image: '/assets/pack-foxtail.jpg',
    imageAlt: 'Soulfit Foxtail Millet pouch on a stone counter with a bowl of golden millet and a grain head',
    tagline: 'The everyday swap for rice.',
    summary:
      'Small, golden grains that cook in fifteen minutes and take to dal, sambar or a plain bowl of curd without asking anything of the cook.',
    tabs: {
      origin: [
        'Foxtail millet is one of the oldest cultivated grains in the world, grown in India for more than four thousand years. It takes its English name from the shape of the seed head, which stands up like a fox\u2019s tail before harvest.',
        'Ours comes from rain-fed fields in the Deccan plateau, sown with the first monsoon and harvested in October. The grain is cleaned, sun-dried and packed without polishing, so the bran and the germ stay on the seed.'
      ],
      kitchen: [
        'Rinse a cup of foxtail millet twice, then soak it for fifteen minutes while you start the rest of the meal. Bring two cups of water to a boil, add the drained millet and a pinch of salt, and simmer covered for twelve to fourteen minutes.',
        'Take it off the heat and let it sit for five minutes before opening the lid. The grains stay separate, which is why it works under a curry as readily as it does in a pulao or a curd bowl.',
        'It also makes a good breakfast: toast the dry grains in a pan for two minutes before adding water, and the finished bowl comes out nutty and warm.'
      ],
      storage: [
        'Keep the pouch sealed in a cool, dry cupboard, away from the stove. Once opened, decant into a glass jar with a tight lid.',
        'Foxtail millet keeps for nine months from packing. In humid months, a dried red chilli or a few curry leaves in the jar will keep weevils away.'
      ]
    },
    nutrition: [
      ['Energy', '351 kcal'],
      ['Protein', '11.2 g'],
      ['Carbohydrate', '60.9 g'],
      ['Fibre', '6.7 g'],
      ['Fat', '4.0 g']
    ]
  },
  {
    slug: 'kodo-millet',
    name: 'Kodo Millet',
    local: 'Kodon · Varagu',
    latin: 'Paspalum scrobiculatum',
    kind: 'Whole millet',
    weight: '500 g',
    price: 199,
    stock: 0,
    image: '/assets/pack-kodo.jpg',
    imageAlt: 'Soulfit Kodo Millet pouch beside a stone bowl of kodo grains on a linen cloth',
    tagline: 'The one for slow evenings.',
    summary:
      'Round, reddish-brown grains with a deep, almost malty flavour. Cook it like rice and it holds a shape; cook it a little longer and it turns soft and porridge-like.',
    tabs: {
      origin: [
        'Kodo millet has been grown in India for at least three thousand years, mostly on poor soils where rice will not stand. It is a hardy, slow crop, and the grain keeps its shape through a long cook.',
        'Our kodo comes from a single group of farms in the Vindhyan foothills, harvested once a year in November. Because the crop is small, the harvest sells through and the next lot arrives with the following season.'
      ],
      kitchen: [
        'Soak a cup of kodo millet for twenty minutes, then cook in two and a half cups of water for fifteen to eighteen minutes, covered.',
        'Its flavour is stronger than foxtail, so it suits a raita, a plain dal or a little ghee and jaggery more than it suits a delicate gravy.',
        'For a soft preparation, use three cups of water and cook for twenty-five minutes, stirring twice. It sets like a light porridge and takes well to buttermilk.'
      ],
      storage: [
        'Store sealed in a cool, dry place. Kodo keeps for nine months from packing.',
        'Because the grain is dense, it holds moisture at the centre. Dry it in a thin layer in morning sun for an hour before storing if your kitchen runs humid.'
      ]
    },
    nutrition: [
      ['Energy', '353 kcal'],
      ['Protein', '8.3 g'],
      ['Carbohydrate', '66.2 g'],
      ['Fibre', '9.0 g'],
      ['Fat', '1.4 g']
    ]
  },
  {
    slug: 'barnyard-millet',
    name: 'Barnyard Millet',
    local: 'Sanwa · Kuthiraivali',
    latin: 'Echinochloa frumentacea',
    kind: 'Whole millet',
    weight: '500 g',
    price: 179,
    stock: 58,
    image: '/assets/pack-barnyard.jpg',
    imageAlt: 'Soulfit Barnyard Millet pouch on a stone slab with a bowl of pale grains and folded linen',
    tagline: 'The lightest grain on the shelf.',
    summary:
      'Pale, quick and mild. The fastest of the five to cook, and the one to reach for when you want a grain that stays quiet under everything else on the plate.',
    tabs: {
      origin: [
        'Barnyard millet is a fast, forgiving crop: it comes up in sixty days and will grow on a hillside that holds little water. It is grown across the Himalayan foothills and in the dry districts of the south.',
        'The grain is small and pale, and it cooks faster than any other millet we sell. We buy it cleaned and unpolished, and pack it within a fortnight of milling.'
      ],
      kitchen: [
        'Rinse a cup of barnyard millet and cook it in one and three-quarter cups of water for ten minutes, covered, then rest for five.',
        'It is the easiest of the millets to introduce to a household that has not cooked one before: the flavour is mild, the texture is close to a soft rice, and it takes salt well.',
        'Use it for khichdi, for a light lemon rice, or cooked plain and eaten with rasam.'
      ],
      storage: [
        'Keep the pouch closed and dry. Barnyard millet keeps for eight months from packing.',
        'Because the grains are small, they settle and compact in the pouch. Shake it before you measure so a cup weighs what it should.'
      ]
    },
    nutrition: [
      ['Energy', '342 kcal'],
      ['Protein', '6.2 g'],
      ['Carbohydrate', '65.5 g'],
      ['Fibre', '9.8 g'],
      ['Fat', '2.2 g']
    ]
  },
  {
    slug: 'little-millet',
    name: 'Little Millet',
    local: 'Kutki · Samai',
    latin: 'Panicum sumatrense',
    kind: 'Whole millet',
    weight: '500 g',
    price: 195,
    stock: 31,
    image: '/assets/pack-little.jpg',
    imageAlt: 'Soulfit Little Millet pouch beside a stone bowl of small pale grains in window light',
    tagline: 'Small grains, quiet flavour.',
    summary:
      'Tiny, even grains that cook up soft and separate. The closest of the millets to a familiar rice, which makes it the one to start with.',
    tabs: {
      origin: [
        'Little millet is grown on the upland fields of Odisha, Chhattisgarh and the Eastern Ghats, usually by smallholders who sow it alongside a pulse.',
        'The grain is among the smallest of the millets, and it is threshed gently so the seed coat stays intact. It arrives to us cleaned and unpolished, and we pack it as it comes.'
      ],
      kitchen: [
        'Rinse a cup of little millet, soak for ten minutes, and cook in two cups of water for twelve minutes. Rest it off the heat for five.',
        'It behaves like a short-grain rice: soft enough for a curd bowl, separate enough for a pulao. Upma, pongal and a plain lemon preparation all work.',
        'If you are moving a household off rice, start here. The texture is the least unfamiliar of the five.'
      ],
      storage: [
        'Keep sealed in a cool cupboard and use within eight months of packing.',
        'Little millet absorbs cooking water quickly, so measure the water rather than judging by eye on a first attempt.'
      ]
    },
    nutrition: [
      ['Energy', '341 kcal'],
      ['Protein', '7.7 g'],
      ['Carbohydrate', '67.0 g'],
      ['Fibre', '7.6 g'],
      ['Fat', '1.7 g']
    ]
  },
  {
    slug: 'ragi-flour',
    name: 'Ragi Flour',
    local: 'Mandua · Keppai',
    latin: 'Eleusine coracana',
    kind: 'Flour',
    weight: '500 g',
    price: 215,
    stock: 26,
    image: '/assets/pack-ragi.jpg',
    imageAlt: 'Soulfit Ragi Flour pouch on a stone counter with a bowl of dark ragi grains and a grain head',
    tagline: 'Stone-ground, dark and malty.',
    summary:
      'Whole ragi, ground on a stone mill and packed within three days. Deep brown, faintly sweet, and the only flour on the shelf.',
    tabs: {
      origin: [
        'Ragi is the grain of the Deccan: it stores well, grows on hard ground and has fed the dry districts of Karnataka and Tamil Nadu for centuries.',
        'We grind ours on a stone mill, slowly enough that the flour stays cool. Stone grinding keeps the germ in the flour and leaves the colour dark, which is what you want to see in ragi.',
        'It is packed within three days of grinding, because ragi goes bitter once the oils in the bran turn.'
      ],
      kitchen: [
        'For ragi mudde, bring a cup of water to a boil, add salt, and stir in a cup of flour with a wooden handle. Cook for six to eight minutes, stirring hard, until the dough pulls away from the pan. Shape it while hot.',
        'For rotis, mix equal parts ragi flour and hot water into a soft dough, rest it for ten minutes, and pat the rotis out by hand rather than rolling them.',
        'For a batter, whisk two tablespoons of flour into a cup of buttermilk with a pinch of salt for a quick ragi drink, or use it in place of a quarter of the wheat flour in a cake.'
      ],
      storage: [
        'Ragi flour is the one thing on the shelf that should go in the fridge once opened. Keep the pouch sealed and use within six weeks.',
        'Smell it before you cook: fresh ragi smells sweet and earthy. If it smells sharp, it has turned.'
      ]
    },
    nutrition: [
      ['Energy', '328 kcal'],
      ['Protein', '7.3 g'],
      ['Carbohydrate', '66.0 g'],
      ['Fibre', '11.5 g'],
      ['Fat', '1.3 g'],
      ['Calcium', '344 mg']
    ]
  }
];
