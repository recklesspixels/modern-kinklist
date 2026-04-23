export const downloadImages = (canvases: HTMLCanvasElement[]): void => {
  const now = new Date();
  const ts = now.getFullYear().toString()
    + String(now.getMonth() + 1).padStart(2, '0')
    + String(now.getDate()).padStart(2, '0')
    + String(now.getHours()).padStart(2, '0')
    + String(now.getMinutes()).padStart(2, '0')
    + String(now.getSeconds()).padStart(2, '0');
  const total = canvases.length;

  canvases.forEach((canvas, index) => {
    const url = canvas.toDataURL();
    const linkEl = document.createElement('a');
    linkEl.setAttribute('href', url);
    linkEl.setAttribute('download', `kinklist-${ts}-${index + 1}-${total}.png`);
    document.body.appendChild(linkEl);
    linkEl.click();
    requestAnimationFrame(() => {
      document.body.removeChild(linkEl);
    });
  });
};
