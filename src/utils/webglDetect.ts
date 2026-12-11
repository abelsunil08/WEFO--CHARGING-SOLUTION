export interface WebGLCapabilities {
  available: boolean;
  isSoftwareGl: boolean;
  isMobile: boolean;
  recommendedDpr: number | [number, number];
}

let cachedCaps: WebGLCapabilities | null = null;

export function detectWebGLCapabilities(): WebGLCapabilities {
  if (cachedCaps) return cachedCaps;

  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return {
      available: true,
      isSoftwareGl: false,
      isMobile: false,
      recommendedDpr: [1, 2],
    };
  }

  const isMobile = window.innerWidth < 768 || /Mobi|Android/i.test(navigator.userAgent);

  try {
    const canvas = document.createElement('canvas');
    const gl = (canvas.getContext('webgl2') ||
      canvas.getContext('webgl')) as WebGLRenderingContext | null;

    if (!gl) {
      cachedCaps = {
        available: false,
        isSoftwareGl: true,
        isMobile,
        recommendedDpr: 1,
      };
      return cachedCaps;
    }

    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = ext
      ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))
      : String(gl.getParameter(gl.RENDERER));

    gl.getExtension('WEBGL_lose_context')?.loseContext();

    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(
      rendererStr
    );

    cachedCaps = {
      available: true,
      isSoftwareGl,
      isMobile,
      recommendedDpr: isSoftwareGl ? 1 : isMobile ? [1, 1.5] : [1, 2],
    };
    return cachedCaps;
  } catch {
    cachedCaps = {
      available: false,
      isSoftwareGl: true,
      isMobile,
      recommendedDpr: 1,
    };
    return cachedCaps;
  }
}
