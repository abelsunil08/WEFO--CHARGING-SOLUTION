import * as THREE from 'three';

/**
 * High-resolution procedural automotive & botanical PBR maps paired with
 * real Poly Haven CC0 photographic asphalt/terrain/concrete maps.
 */

export function createRoadMarkingsAlphaTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 512, 512);

  // Crisp continuous white edge lines
  ctx.fillStyle = 'rgba(242, 242, 240, 0.92)';
  ctx.fillRect(20, 0, 12, 512);
  ctx.fillRect(480, 0, 12, 512);

  // Realistic dashed white/amber center divider
  ctx.fillStyle = 'rgba(245, 212, 110, 0.92)';
  for (let y = 20; y < 512; y += 128) {
    ctx.fillRect(251, y, 10, 68);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 14);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSolarPanelTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0e1d29';
  ctx.fillRect(0, 0, 512, 512);

  const cols = 6;
  const rows = 10;
  const cw = 512 / cols;
  const ch = 512 / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * cw;
      const y = r * ch;
      ctx.fillStyle = (r + c) % 2 === 0 ? '#132838' : '#102230';
      ctx.fillRect(x + 2, y + 2, cw - 4, ch - 4);

      // Fine silver busbars
      ctx.fillStyle = 'rgba(210, 224, 232, 0.28)';
      ctx.fillRect(x + cw * 0.33, y + 2, 1.2, ch - 4);
      ctx.fillRect(x + cw * 0.66, y + 2, 1.2, ch - 4);
    }
  }

  ctx.strokeStyle = '#adb5b9';
  ctx.lineWidth = 8;
  ctx.strokeRect(0, 0, 512, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createCoachBrandingTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 1024, 256);

  // Subtle restrained Aurora Green accent stripe + metallic badge
  ctx.fillStyle = '#39C95A';
  ctx.fillRect(40, 174, 944, 10);

  ctx.fillStyle = '#1b1d1e';
  ctx.font = '700 44px Manrope, sans-serif';
  ctx.fillText('BOARDCHARGE', 290, 134);

  ctx.fillStyle = '#4e5552';
  ctx.font = '600 18px monospace';
  ctx.fillText('ELECTRIC HILL TRANSIT · KERALA', 292, 162);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createLedSignTexture(text = 'BOARDCHARGE  ·  HILL EV'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 96;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0a0d0b';
  ctx.fillRect(0, 0, 512, 96);

  ctx.fillStyle = '#39C95A';
  ctx.font = 'bold 30px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 48);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates an organic alpha-cutout coconut palm frond texture with central rachis
 * and tapered serrated leaflets (no low-poly cone geometry).
 */
export function createPalmFrondTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 512, 512);

  // Central arching woody stem (bottom-center to top-center)
  ctx.strokeStyle = '#4d6134';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(256, 510);
  ctx.quadraticCurveTo(256, 250, 256, 16);
  ctx.stroke();

  // Individual paired pinnate leaflets along stem
  const pairs = 22;
  for (let i = 1; i <= pairs; i++) {
    const t = i / (pairs + 1);
    const y = 490 - t * 465;
    const spread = Math.sin(t * Math.PI) * 225 + 24;
    const droop = 26 + t * 22;

    [-1, 1].forEach((dir) => {
      const grad = ctx.createLinearGradient(256, y, 256 + dir * spread, y + droop);
      grad.addColorStop(0, '#365229');
      grad.addColorStop(0.55, '#436431');
      grad.addColorStop(1, '#2f4723');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(256, y - 4);
      ctx.quadraticCurveTo(
        256 + dir * spread * 0.52,
        y - 14,
        256 + dir * spread,
        y + droop
      );
      ctx.quadraticCurveTo(
        256 + dir * spread * 0.45,
        y + 4,
        256,
        y + 5
      );
      ctx.closePath();
      ctx.fill();
    });
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createBarrierStripeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#dcdad4';
  ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = '#242625';
  ctx.fillRect(128, 0, 128, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(10, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
