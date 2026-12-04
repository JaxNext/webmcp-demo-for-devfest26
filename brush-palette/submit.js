import { setBrush } from '../state/index.js'

window.handlePaletteSubmit = (event) => {
  event.preventDefault();

  const data = new FormData(event.target);
  const brush = {
    color: data.get('color'),
    width: Number(data.get('width')),
    tool: data.get('tool'),
    fill: data.get('fill') === 'on',
  };
  setBrush(brush);

  if (event.agentInvoked) {
    event.respondWith(Promise.resolve(
      `已更新画笔：颜色 ${brush.color}，粗细 ${brush.width}px，工具 ${brush.tool}，填充${brush.fill ? '开启' : '关闭'}。`
    ));
  }

  return false;
};