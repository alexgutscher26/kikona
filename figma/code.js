/* global figma, __html__ */
figma.showUI(__html__, { width: 440, height: 660, themeColors: true });

const loadFont = async () => {
  const fonts = await figma.listAvailableFontsAsync();
  const inter = fonts.find(font => font.fontName.family === 'Inter' && font.fontName.style === 'Regular');
  if (inter) {
    await figma.loadFontAsync(inter.fontName);
    return inter.fontName;
  }
  await figma.loadFontAsync({ family: 'Roboto', style: 'Regular' });
  return { family: 'Roboto', style: 'Regular' };
};

const insertComponent = async component => {
  const response = await fetch(`https://kinora.dev${component.poster}`);
  if (!response.ok) throw new Error(`Preview image returned ${response.status}`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  const image = figma.createImage(bytes);

  const frame = figma.createFrame();
  frame.name = `${component.name} — Kinora`;
  frame.resize(1200, 800);
  frame.fills = [{ type: 'IMAGE', imageHash: image.hash, scaleMode: 'FILL' }];
  frame.x = Math.round(figma.viewport.center.x - frame.width / 2);
  frame.y = Math.round(figma.viewport.center.y - frame.height / 2);
  figma.currentPage.appendChild(frame);

  const fontName = await loadFont();
  const label = figma.createText();
  label.fontName = fontName;
  label.fontSize = 14;
  label.characters = `${component.name} · ${component.category}\n${component.variants['TS-TW'].shadcn}`;
  label.fills = [{ type: 'SOLID', color: { r: 0.08, g: 0.08, b: 0.1 } }];
  label.x = frame.x;
  label.y = frame.y + frame.height + 12;
  figma.currentPage.appendChild(label);

  figma.viewport.scrollAndZoomIntoView([frame, label]);
  figma.currentPage.selection = [frame];
};

figma.ui.onmessage = async message => {
  if (message.type === 'close') {
    figma.closePlugin();
    return;
  }

  if (message.type === 'insert') {
    try {
      await insertComponent(message.component);
      figma.ui.postMessage({ type: 'inserted', name: message.component.name });
    } catch (error) {
      figma.ui.postMessage({ type: 'error', message: error.message });
    }
  }
};
