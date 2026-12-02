// data.js — one source of truth for the tab buttons and their panes: each
// style's name, slug, thumbnail, prompt template and fields.

export const STYLES = [
  {
    name: 'Sol LeWitt #1136',
    slug: 'sol-lewitt-1136',
    thumb: 'thumbs/lewitt-1136.png',
    title: 'Sol LeWitt #1136',
    template: 'Draw a Sol LeWitt wall drawing in the manner of Wall Drawing #1136: {bands} vertical bands of colour, roughly equal in width, undulating with {wave} and folding back on themselves in places, {palette}, covering the entire wall.',
    fields: [
      { label: 'Bands', field: 'bands', type: 'range', min: 12, max: 48, step: 4, value: 32 },
      { label: 'Wave', field: 'wave', options: [
        { value: 'gentle, regular waves', label: 'gentle', selected: true },
        { value: 'deep, rolling waves', label: 'deep' },
        { value: 'tight curls and U-turns', label: 'curls' },
      ] },
      { label: 'Palette', field: 'palette', options: [
        { value: 'in a full rainbow of red, orange, yellow, green, blue and violet, with some greys', label: 'rainbow', selected: true },
        { value: 'in warm reds, oranges and yellows', label: 'warm' },
        { value: 'in cool blues, greens and greys', label: 'cool' },
      ] },
    ],
  },
  {
    name: 'Sol LeWitt #175',
    slug: 'sol-lewitt-175',
    thumb: 'thumbs/lewitt-175.jpg',
    title: 'Sol LeWitt #175',
    template: 'Draw a Sol LeWitt wall drawing in the manner of Wall Drawing #175: {stars} nested six-pointed stars centred inside {rings} concentric rings, each built from continuous bands of colour broken into segments, {palette}, on a white ground.',
    fields: [
      { label: 'Stars', field: 'stars', type: 'range', min: 2, max: 6, step: 1, value: 3 },
      { label: 'Rings', field: 'rings', type: 'range', min: 6, max: 24, step: 2, value: 12 },
      { label: 'Palette', field: 'palette', options: [
        { value: 'in a full rainbow of red, orange, yellow, green, blue and violet, with greys', label: 'rainbow', selected: true },
        { value: 'in warm reds, oranges and yellows', label: 'warm' },
        { value: 'in cool blues, greens and greys', label: 'cool' },
      ] },
    ],
  },
  {
    name: 'Mondrian',
    slug: 'mondrian',
    thumb: 'thumbs/mondrian.png',
    title: 'Composition with Red, Blue and Yellow',
    template: 'Draw a Mondrian composition on a white ground: {structure}, with large rectangles filled in {palette}, and plenty of white left empty.',
    fields: [
      { label: 'Structure', field: 'structure', options: [
        { value: 'an asymmetric grid of thick black lines', label: 'asymmetric', selected: true },
        { value: 'a regular grid of evenly spaced black lines', label: 'regular' },
        { value: 'a few heavy black lines dividing large fields', label: 'sparse' },
      ] },
      { label: 'Palette', field: 'palette', options: [
        { value: 'red, blue and yellow', label: 'red / blue / yellow', selected: true },
        { value: 'red and blue only', label: 'red + blue' },
        { value: 'greys only', label: 'monochrome' },
      ] },
    ],
  },
  {
    name: 'Kandinsky',
    slug: 'kandinsky',
    thumb: 'thumbs/kandinsky.jpg',
    title: 'Circles in a Circle',
    template: 'Draw a Kandinsky composition in the manner of Circles in a Circle: a large black ring enclosing ~{count} overlapping, translucent circles in {palette}, crossed by thin straight lines and broad diagonal bands, over {ground} ground.',
    fields: [
      { label: 'Circles', field: 'count', type: 'range', min: 10, max: 60, step: 5, value: 25 },
      { label: 'Palette', field: 'palette', options: [
        { value: 'rose, vermilion, violet, teal and ochre', label: 'rose / teal', selected: true },
        { value: 'cool blues and greens', label: 'cool' },
        { value: 'warm reds and oranges', label: 'warm' },
      ] },
      { label: 'Ground', field: 'ground', options: [
        { value: 'a warm off-white', label: 'off-white', selected: true },
        { value: 'a pale grey', label: 'pale grey' },
        { value: 'a deep charcoal', label: 'charcoal' },
      ] },
    ],
  },
  {
    name: 'Picasso',
    slug: 'picasso',
    thumb: 'thumbs/picasso.png',
    title: 'Dove of Peace',
    template: 'Draw {subject} in one continuous line, black ink on a pale grey ground, {detail} — approximate curves with short straight segments.',
    fields: [
      { label: 'Subject', field: 'subject', options: [
        { value: 'a dove', label: 'dove', selected: true },
        { value: 'an owl', label: 'owl' },
        { value: 'a bull', label: 'bull' },
        { value: 'a camel', label: 'camel' },
      ] },
      { label: 'Detail', field: 'detail', options: [
        { value: 'flying with raised wings and an olive branch in its beak', label: 'olive branch', selected: true },
        { value: 'with no extra detail', label: 'plain' },
      ] },
    ],
  },
  {
    name: 'Riley Wave',
    slug: 'riley-wave',
    thumb: 'thumbs/riley-wave.png',
    title: 'Wave',
    template: 'Draw a Bridget Riley Op Art piece in the manner of Wave: {mode}, {palette}.',
    fields: [
      { label: 'Mode', field: 'mode', options: [
        { value: 'thin vertical waves whose spacing compresses and swells, approximated with many short segments', label: 'waves', selected: true },
        { value: 'twelve rows of alternating squares that compress toward a vertical line', label: 'squares' },
      ] },
      { label: 'Palette', field: 'palette', options: [
        { value: 'in alternating teal, rust red and warm grey bands on an off-white ground', label: 'teal / rust', selected: true },
        { value: 'in black and white', label: 'black / white' },
        { value: 'in greys', label: 'greys' },
      ] },
    ],
  },
  {
    name: 'Riley Shade',
    slug: 'riley-shade',
    thumb: 'thumbs/riley-shade.png',
    title: 'Shade',
    template: 'Draw a Bridget Riley Op Art piece in the manner of Shade: {cols} vertical columns of diagonal bands, each column offset so the stripes step like a chevron, {palette}.',
    fields: [
      { label: 'Columns', field: 'cols', type: 'range', min: 2, max: 8, step: 1, value: 4 },
      { label: 'Palette', field: 'palette', options: [
        { value: 'in pale blue, pink, navy, green, violet and coral', label: 'pastel / navy', selected: true },
        { value: 'in black and white', label: 'black / white' },
        { value: 'in greys', label: 'greys' },
      ] },
    ],
  },
  {
    name: 'Broadway',
    slug: 'broadway',
    thumb: 'thumbs/broadway.jpg',
    title: 'Broadway Boogie Woogie',
    template: "Draw Mondrian's Broadway Boogie Woogie: a {density} grid of small rectangles in {palette}, with no black lines.",
    fields: [
      { label: 'Density', field: 'density', options: [
        { value: 'fine 16×10', label: 'fine', selected: true },
        { value: 'coarse 10×6', label: 'coarse' },
      ] },
      { label: 'Palette', field: 'palette', options: [
        { value: 'yellow, red, blue and grey', label: 'full', selected: true },
        { value: 'yellow and grey', label: 'yellow' },
        { value: 'warm reds and ochres', label: 'warm' },
      ] },
    ],
  },
  {
    name: 'Pixel Cats',
    slug: 'pixel-cats',
    thumb: 'thumbs/pixel-cats.jpg',
    title: 'Pixel cats',
    template: 'Draw {cats} pixel-art cats as {size} sprites: each sitting with pink ears, a curled tail and a black outline, {palette}, on a beige ground.',
    fields: [
      { label: 'Cats', field: 'cats', type: 'range', min: 1, max: 4, step: 1, value: 4 },
      { label: 'Size', field: 'size', options: [
        { value: '16×16', label: '16×16', selected: true },
        { value: '8×8', label: '8×8' },
        { value: '32×32', label: '32×32' },
      ] },
      { label: 'Palette', field: 'palette', options: [
        { value: 'in distinct coats — black, white, grey tabby and orange tabby', label: 'four coats', selected: true },
        { value: 'in warm sunset colours', label: 'warm' },
        { value: 'in black and white', label: 'mono' },
      ] },
    ],
  },
];
