// data.js — one source of truth for the tab buttons and their panes: each
// style's name, slug, thumbnail, prompt template and fields.

export const STYLES = [
  // {
  //   name: 'Sol LeWitt #1136',
  //   slug: 'sol-lewitt-1136',
  //   thumb: 'thumbs/lewitt-1136.png',
  //   title: '墙绘 #1136',
  //   template: '以 Sol LeWitt 的墙绘作品 #1136 的方式绘制：{bands} 条竖向色带，宽度大致相等，以{wave}的方式起伏，并在部分位置向外翻折，{palette}，铺满整面墙。',
  //   fields: [
  //     { label: '色带数量', field: 'bands', type: 'range', min: 12, max: 48, step: 4, value: 32 },
  //     { label: '起伏形态', field: 'wave', options: [
  //       { value: '轻柔而规则', label: '平缓', selected: true },
  //       { value: '深沉而翻滚', label: '起伏大' },
  //       { value: '紧绷卷曲、不断回折', label: '卷曲' },
  //     ] },
  //     { label: '配色', field: 'palette', options: [
  //       { value: '采用红、橙、黄、绿、蓝、紫的完整彩虹色，并加入一些灰', label: '彩虹', selected: true },
  //       { value: '以暖红、橙色和黄色为主', label: '暖色' },
  //       { value: '以冷蓝、绿色和灰色为主', label: '冷色' },
  //     ] },
  //   ],
  // },
  {
    name: 'Sol LeWitt #175',
    slug: 'sol-lewitt-175',
    thumb: 'thumbs/lewitt-175.jpg',
    title: '墙绘 #175',
    template: '以 Sol LeWitt 的墙绘作品 #175 的方式绘制：{stars} 层嵌套的六角星居中，外面环绕 {rings} 圈同心圆环，每层都由断续分段的连续色带构成，{palette}，白底。',
    fields: [
      { label: '星星层数', field: 'stars', type: 'range', min: 2, max: 6, step: 1, value: 3 },
      { label: '圆环数量', field: 'rings', type: 'range', min: 6, max: 24, step: 2, value: 12 },
      { label: '配色', field: 'palette', options: [
        { value: '采用红、橙、黄、绿、蓝、紫的完整彩虹色，并加入一些灰', label: '彩虹', selected: true },
        { value: '以暖红、橙色和黄色为主', label: '暖色' },
        { value: '以冷蓝、绿色和灰色为主', label: '冷色' },
      ] },
    ],
  },
  // {
  //   name: 'Mondrian',
  //   slug: 'mondrian',
  //   thumb: 'thumbs/mondrian.png',
  //   title: '红、蓝、黄构成',
  //   template: '绘制一幅 Mondrian 风格的构成：白色底面上，{structure}，大块矩形以{palette}填色，并留出大量空白。',
  //   fields: [
  //     { label: '结构', field: 'structure', options: [
  //       { value: '不对称的粗黑线网格', label: '非对称', selected: true },
  //       { value: '间距均匀的规则黑线网格', label: '规则' },
  //       { value: '几条粗重黑线划分出大块区域', label: '稀疏' },
  //     ] },
  //     { label: '配色', field: 'palette', options: [
  //       { value: '红、蓝、黄', label: '红 / 蓝 / 黄', selected: true },
  //       { value: '只用红和蓝', label: '红 + 蓝' },
  //       { value: '只用灰阶', label: '灰调' },
  //     ] },
  //   ],
  // },
  {
    name: 'Kandinsky',
    slug: 'kandinsky',
    thumb: 'thumbs/kandinsky.jpg',
    title: '圆中之圆',
    template: '以 Kandinsky 的《圆中之圆》风格绘制：一个大黑环包围约 {count} 个互相重叠的半透明圆，每个圆都有粗细不同的黑色描边，以{palette}上色，并穿插细直线和宽斜带，底色为{ground}。',
    fields: [
      { label: '圆的数量', field: 'count', type: 'range', min: 10, max: 60, step: 5, value: 25 },
      { label: '配色', field: 'palette', options: [
        { value: '玫瑰红、朱红、紫罗兰、青绿和赭石', label: '玫瑰 / 青绿', selected: true },
        { value: '冷调蓝绿', label: '冷色' },
        { value: '暖调红橙', label: '暖色' },
      ] },
      { label: '底色', field: 'ground', options: [
        { value: '温暖的米白', label: '米白', selected: true },
        { value: '浅灰', label: '浅灰' },
        { value: '深炭黑', label: '炭黑' },
      ] },
    ],
  },
  // {
  //   name: 'Picasso',
  //   slug: 'picasso',
  //   thumb: 'thumbs/picasso.png',
  //   title: '和平鸽',
  //   template: '用一笔连续线条绘制{subject}，黑色墨线，浅灰底色，{detail}——用短直线段近似曲线。',
  //   fields: [
  //     { label: '主体', field: 'subject', options: [
  //       { value: '一只鸽子', label: '鸽子', selected: true },
  //       { value: '一只猫头鹰', label: '猫头鹰' },
  //       { value: '一头公牛', label: '公牛' },
  //       { value: '一头骆驼', label: '骆驼' },
  //     ] },
  //     { label: '细节', field: 'detail', options: [
  //       { value: '展翅飞翔，喙中衔着橄榄枝', label: '衔橄榄枝', selected: true },
  //       { value: '不加任何额外细节', label: '简约' },
  //     ] },
  //   ],
  // },
  // {
  //   name: 'Riley 波浪',
  //   slug: 'riley-wave',
  //   thumb: 'thumbs/riley-wave.png',
  //   title: '波浪',
  //   template: '以 Bridget Riley 的欧普艺术风格绘制《波浪》：{mode}，{palette}。',
  //   fields: [
  //     { label: '形态', field: 'mode', options: [
  //       { value: '细密的垂直波浪，间距先压缩再扩张，用大量短线段近似表现', label: '波浪', selected: true },
  //       { value: '十二行交替的方块，向一条竖线逐渐压缩', label: '方块' },
  //     ] },
  //     { label: '配色', field: 'palette', options: [
  //       { value: '在米白底上以青绿、铁锈红和暖灰交替的条带', label: '青绿 / 铁锈红', selected: true },
  //       { value: '黑白相间', label: '黑白' },
  //       { value: '灰阶', label: '灰阶' },
  //     ] },
  //   ],
  // },
  // {
  //   name: 'Riley 阴影',
  //   slug: 'riley-shade',
  //   thumb: 'thumbs/riley-shade.png',
  //   title: '阴影',
  //   template: '以 Bridget Riley 的欧普艺术风格绘制《阴影》：{cols} 列竖向色柱，每列由斜向条带组成并相互错位，使条纹像人字形一样阶梯排列，{palette}。',
  //   fields: [
  //     { label: '列数', field: 'cols', type: 'range', min: 2, max: 8, step: 1, value: 4 },
  //     { label: '配色', field: 'palette', options: [
  //       { value: '浅蓝、粉色、藏青、绿色、紫罗兰和珊瑚色', label: '粉彩 / 藏青', selected: true },
  //       { value: '黑白相间', label: '黑白' },
  //       { value: '灰阶', label: '灰阶' },
  //     ] },
  //   ],
  // },
  {
    name: '像素猫',
    slug: 'pixel-cats',
    thumb: 'thumbs/pixel-cats.jpg',
    title: '像素猫',
    template: '绘制{cats}只像素风猫咪，做成{size}尺寸的精灵图：每只都呈坐姿，粉色耳朵、卷曲的尾巴、黑色描边，{palette}，米色底。',
    fields: [
      { label: '猫咪数量', field: 'cats', type: 'range', min: 1, max: 4, step: 1, value: 4 },
      { label: '尺寸', field: 'size', options: [
        { value: '16×16', label: '16×16', selected: true },
        { value: '8×8', label: '8×8' },
        { value: '32×32', label: '32×32' },
      ] },
      { label: '配色', field: 'palette', options: [
        { value: '毛色各不相同——黑、白、灰虎斑和橘虎斑', label: '四色', selected: true },
        { value: '温暖的日落色调', label: '暖色' },
        { value: '黑白', label: '单色' },
      ] },
    ],
  },
];
