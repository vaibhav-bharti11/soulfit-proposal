// Seed data for the journal. Used by prisma/seed.mjs only.

export const journal = [
  {
    slug: 'starting-with-millets',
    title: 'Starting with millets',
    dek: 'If you have never cooked one, start with little millet. Here is why, and what the first week looks like.',
    date: '2026-11-18',
    reading: '4 min read',
    image: '/assets/journal-1.jpg',
    imageAlt: 'A stone bowl of foxtail millet beside a grain head on a stone counter',
    body: [
      { type: 'p', text: 'The first millet you cook should not be the most interesting one. It should be the one that behaves closest to what is already in your kitchen, so the meal works and you cook it again next week.' },
      { type: 'p', text: 'For most households that is little millet. The grains are small and even, they cook in twelve minutes, and the finished bowl sits somewhere between a short-grain rice and a soft upma. Nothing about the first attempt is a leap.' },
      { type: 'h2', text: 'The first week' },
      { type: 'p', text: 'Cook one cup on the first day and eat it the way you would eat rice: with dal, with curd, with a little ghee and salt. Do not try to replace every rice meal at once. Replace one.' },
      { type: 'p', text: 'On the second or third day, cook the same cup and make it into a lemon millet or a khichdi. By then you know how much water your pan takes and how long your flame needs, which is the only thing that was ever uncertain.' },
      { type: 'p', text: 'Foxtail comes next. It is slightly firmer and takes a little more water, and it holds up better under a gravy. Barnyard is the quickest of the five and the mildest, which makes it the easiest to feed to children. Kodo has the strongest flavour and wants a plain plate beside it. Ragi is a flour, and it is a different kind of cooking altogether.' },
      { type: 'h2', text: 'What to buy first' },
      { type: 'p', text: 'One pouch, not five. A 500 g pouch is about five or six cooked cups, which is enough to learn the grain and decide whether you want it in the cupboard. Everything on the shelf keeps for months, so there is no advantage in stocking up before you know.' },
      { type: 'p', text: 'Rinse the grain twice before cooking. Millets are threshed in the open and a rinse takes the field dust off. It also gives you a look at the grain: even, unbroken and the colour of the millet it claims to be.' }
    ]
  },
  {
    slug: 'water-and-time',
    title: 'Water and time',
    dek: 'The two numbers that decide whether a millet comes out separate or soft, and how to hold them steady.',
    date: '2026-11-02',
    reading: '3 min read',
    image: '/assets/journal-2.jpg',
    imageAlt: 'A stone bowl filled with dark ragi grains on a stone counter',
    body: [
      { type: 'p', text: 'Every millet question we get comes back to two numbers: how much water, and how long. Get those right and the grain behaves. Get them wrong and it turns either to paste or to gravel, and neither is the grain\u2019s fault.' },
      { type: 'h2', text: 'The ratios we cook with' },
      { type: 'p', text: 'Foxtail: one cup to two cups of water, twelve to fourteen minutes, then five minutes off the heat with the lid on. Little: one to two, twelve minutes. Barnyard: one to one and three-quarters, ten minutes. Kodo: one to two and a half, fifteen to eighteen minutes. Ragi is a flour and is measured by feel, not by ratio.' },
      { type: 'p', text: 'Soak for ten to twenty minutes before cooking, except for barnyard, which does not need it. Soaking is not for softening, it is for even cooking: dry millet cooks from the outside in, and the centre stays hard while the outside goes soft.' },
      { type: 'h2', text: 'Why your first attempt went wrong' },
      { type: 'p', text: 'Two reasons, almost always. The first is a pan that is too wide: millet needs depth to cook evenly, so use the smallest pan that holds the grain in a layer about two fingers deep. The second is lifting the lid. Every time you lift it you lose the steam the grain is cooking in, and you add four minutes to the cook.' },
      { type: 'p', text: 'If it has gone soft, do not throw it out. Spread it on a plate for ten minutes and it firms up enough for a cutlet mixture. If it has stayed hard, add a quarter cup of hot water, cover, and give it five more minutes on the lowest flame you have.' }
    ]
  },
  {
    slug: 'ragi-mudde-at-home',
    title: 'Ragi mudde, at home',
    dek: 'A ball of ragi and water, cooked properly, is one of the simplest things in an Indian kitchen. It is also the easiest to get wrong.',
    date: '2026-10-20',
    reading: '4 min read',
    image: '/assets/journal-3.jpg',
    imageAlt: 'Folded linen and a stone bowl of kodo millet in window light',
    body: [
      { type: 'p', text: 'Mudde has a reputation for being difficult. It is not difficult, it is unforgiving: the water has to be boiling when the flour goes in, the stirring has to be constant, and the dough has to be shaped while it is hot enough to hurt.' },
      { type: 'h2', text: 'What you need' },
      { type: 'p', text: 'A heavy pan, a wooden handle or a strong spatula, and a bowl of hot water to shape with. One cup of ragi flour to one and a quarter cups of water, and salt to taste.' },
      { type: 'h2', text: 'The method' },
      { type: 'p', text: 'Bring the water and salt to a rolling boil. Add the flour in one go and do not stir yet: let it sit for thirty seconds so the outside of the flour sets. Then stir hard with the handle, pressing the flour into the water against the sides of the pan, for six to eight minutes. The dough is ready when it pulls away from the pan cleanly and smells of roasted grain.' },
      { type: 'p', text: 'Wet your hand, take a fistful, and shape it into a ball with a thumb-press in the middle. Drop it into a bowl of hot water if you are not eating it immediately, or into a little ghee if you are.' },
      { type: 'p', text: 'It is eaten with a thin dal or a saaru, and the ball is broken with the fingers and dipped rather than cut. Leftover mudde does not reheat well; make what you will eat.' },
      { type: 'p', text: 'One note on the flour: fresh ragi is dark, almost purple-brown, and smells sweet. If your flour is pale and smells of nothing, it has been sitting, and the mudde will taste flat however carefully you cook it.' }
    ]
  },
  {
    slug: 'why-one-weight-one-price',
    title: 'Why one weight, one price',
    dek: 'Every pouch on the shelf is 500 g except the flour, and there is a reason the shelf is priced the way it is.',
    date: '2026-10-04',
    reading: '3 min read',
    image: '/assets/journal-4.jpg',
    imageAlt: 'A bowl of pale barnyard millet on a stone slab with folded linen',
    body: [
      { type: 'p', text: 'Most millet shelves ask you to compare four sizes across five grains and work out, in the aisle, which one is actually cheaper. We did not want to build that. Every pouch here is 500 g, and the price you see is the price of that pouch.' },
      { type: 'p', text: 'The four whole grains sit within a narrow band: barnyard at 179, foxtail at 189, little at 195, kodo at 199. The differences are real and they come from the field, not from marketing: barnyard yields more per acre and needs less threshing, kodo is a small harvest from a hard crop that sells through every year.' },
      { type: 'h2', text: 'The flour is priced differently, on purpose' },
      { type: 'p', text: 'Ragi flour is 215 for 500 g. Milling costs money and loses weight, and stone grinding is slower than a roller mill. Priced per kilo, the flour is the most expensive thing on the shelf, which is the honest order: it takes more work to get a kilo of flour than a kilo of grain.' },
      { type: 'p', text: 'What we will not do is put a 1 kg pack of flour at a lower price than the grains to look like a bargain. That would make the shelf read wrong, and it would not be true.' },
      { type: 'h2', text: 'Delivery' },
      { type: 'p', text: 'Delivery is free over 799 and 60 below that, which is roughly what it costs us to send a parcel across the country. You pay on delivery, so nothing is charged before the pouches reach you.' }
    ]
  }
];
