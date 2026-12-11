import * as THREE from 'three';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

export function createSideBrandingTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(1024, 220);
  ctx.clearRect(0, 0, 1024, 220);

  ctx.fillStyle = '#39C95A';
  ctx.fillRect(56, 36, 136, 7);

  ctx.font = '800 110px "Manrope", "Plus Jakarta Sans", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#171717';
  const codeText = 'CODE ';
  ctx.fillText(codeText, 56, 118);

  const codeWidth = ctx.measureText(codeText).width;
  ctx.fillStyle = '#39C95A';
  ctx.fillText('GAVA', 56 + codeWidth, 118);

  ctx.font = '700 23px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#3c4043';
  ctx.fillText('BOARDCHARGE · ELECTRIC TRANSIT', 58, 184);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function createFrontBrandingTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 128);
  ctx.clearRect(0, 0, 512, 128);

  ctx.font = '800 64px "Manrope", "Plus Jakarta Sans", sans-serif';
  ctx.textBaseline = 'middle';

  const totalText = 'CODE GAVA';
  const fullW = ctx.measureText(totalText).width;
  const codeW = ctx.measureText('CODE ').width;
  const startX = 256 - fullW / 2;

  ctx.textAlign = 'left';
  ctx.fillStyle = '#171717';
  ctx.fillText('CODE ', startX, 64);
  ctx.fillStyle = '#39C95A';
  ctx.fillText('GAVA', startX + codeW, 64);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function createDestinationDisplayTexture(
  lineText = 'BOARDCHARGE  ·  CODE GAVA'
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(1024, 160);
  ctx.fillStyle = '#070908';
  ctx.fillRect(0, 0, 1024, 160);

  ctx.fillStyle = '#0f1411';
  for (let x = 8; x < 1024; x += 12) {
    for (let y = 8; y < 160; y += 12) {
      ctx.fillRect(x, y, 4, 4);
    }
  }

  ctx.font = '700 44px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#39C95A';
  ctx.fillText(lineText, 512, 82);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function createLicensePlateTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 128);
  ctx.fillStyle = '#259e48';
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = '#141715';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 504, 120);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.strokeRect(11, 11, 490, 106);

  ctx.font = '800 52px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('KL 01 EV 2026', 256, 66);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function createAccessibilityBadgeTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 128);
  ctx.fillStyle = '#155ec4';
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = '#e8eef5';
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 116, 116);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(64, 34, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(60, 48);
  ctx.lineTo(60, 78);
  ctx.lineTo(86, 78);
  ctx.lineTo(96, 102);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(54, 82, 22, 0.3, Math.PI * 1.45);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 512);
  ctx.clearRect(0, 0, 256, 512);

  const layers = [
    { rx: 120, ry: 245, alpha: 0.2 },
    { rx: 102, ry: 225, alpha: 0.34 },
    { rx: 84, ry: 205, alpha: 0.5 },
  ];
  for (const l of layers) {
    const grad = ctx.createRadialGradient(128, 256, l.rx * 0.25, 128, 256, l.ry);
    grad.addColorStop(0, `rgba(4, 6, 8, ${l.alpha})`);
    grad.addColorStop(0.65, `rgba(4, 6, 8, ${l.alpha * 0.55})`);
    grad.addColorStop(1, 'rgba(4, 6, 8, 0)');
    ctx.save();
    ctx.translate(128, 256);
    ctx.scale(l.rx / l.ry, 1);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, l.ry, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function createRearGrilleTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 256);
  ctx.fillStyle = '#121417';
  ctx.fillRect(0, 0, 512, 256);

  for (let y = 26; y < 230; y += 16) {
    ctx.fillStyle = '#070809';
    ctx.fillRect(24, y, 464, 7);
    ctx.fillStyle = '#22262b';
    ctx.fillRect(24, y + 7, 464, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

// Commercial radial tyre tread & sidewall bump texture (Lathe U = circumference, V = cross-section)
export function createTyreBumpTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 512, 512);

  // Circumferential main drainage grooves across tread center (along U = horizontal X)
  const grooveYs = [204, 236, 276, 308];
  for (const gy of grooveYs) {
    ctx.fillStyle = '#1b1b1b';
    ctx.fillRect(0, gy, 512, 9);
  }

  // Angled shoulder tread sipes along circumference
  for (let x = 0; x < 512; x += 20) {
    ctx.fillStyle = '#252525';
    ctx.fillRect(x, 160, 7, 38);
    ctx.fillRect(x + 10, 314, 7, 38);
    ctx.fillRect(x + 4, 215, 5, 18);
    ctx.fillRect(x + 14, 280, 5, 18);
  }

  // Sidewall molding rib rings
  ctx.fillStyle = '#a4a4a4';
  ctx.fillRect(0, 96, 512, 5);
  ctx.fillRect(0, 412, 512, 5);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(3, 1);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

// Automotive ceramic black frit border texture for glass panels
export function createGlassFritAlphaTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  // Base glass opacity
  ctx.fillStyle = 'rgb(138, 138, 138)';
  ctx.fillRect(0, 0, 256, 256);

  // Solid opaque black ceramic frit perimeter border
  ctx.fillStyle = 'rgb(245, 245, 245)';
  ctx.fillRect(0, 0, 256, 18);
  ctx.fillRect(0, 238, 256, 18);
  ctx.fillRect(0, 0, 14, 256);
  ctx.fillRect(242, 0, 14, 256);

  // Top sun-shade tint fade
  const grad = ctx.createLinearGradient(0, 18, 0, 72);
  grad.addColorStop(0, 'rgb(220, 220, 220)');
  grad.addColorStop(1, 'rgb(138, 138, 138)');
  ctx.fillStyle = grad;
  ctx.fillRect(14, 18, 228, 54);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

// Smooth equirectangular outdoor sky / horizon / asphalt IBL map for photoreal automotive reflections
export function createAutomotiveEnvTexture(weather: 'sunny' | 'cloudy' | 'monsoon'): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 256);
  const skyTop =
    weather === 'sunny' ? '#2c68a8' : weather === 'cloudy' ? '#5e6d7a' : '#35424d';
  const skyMid =
    weather === 'sunny' ? '#8ab7db' : weather === 'cloudy' ? '#8d9aa4' : '#586873';
  const horizon =
    weather === 'sunny' ? '#e7f0f5' : weather === 'cloudy' ? '#b8c2c9' : '#7b8b96';
  const foliageBand = weather === 'sunny' ? '#2c4a2b' : '#253826';
  const roadBounce = weather === 'monsoon' ? '#272c30' : '#1b1d1f';

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0.0, skyTop);
  grad.addColorStop(0.32, skyMid);
  grad.addColorStop(0.49, horizon);
  grad.addColorStop(0.51, foliageBand);
  grad.addColorStop(0.62, roadBounce);
  grad.addColorStop(1.0, '#111315');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // Soft solar highlight reflection lobe in upper sky
  if (weather === 'sunny') {
    const sunGrad = ctx.createRadialGradient(340, 72, 6, 340, 72, 92);
    sunGrad.addColorStop(0, 'rgba(255, 250, 235, 0.95)');
    sunGrad.addColorStop(0.28, 'rgba(255, 244, 214, 0.45)');
    sunGrad.addColorStop(1, 'rgba(255, 244, 214, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 0, 512, 256);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
