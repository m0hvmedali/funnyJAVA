/**
 * Detects the active GPU renderer string via WEBGL_debug_renderer_info.
 * Classifies discrete GPUs (NVIDIA/RTX/GeForce/Radeon RX) vs integrated/software.
 */
export function detectGpuInfo() {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) {
      return { renderer: 'WebGL Unavailable', isDiscrete: false, isWarning: true };
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = ext
      ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)
      : gl.getParameter(gl.RENDERER);

    const loseExt = gl.getExtension('WEBGL_lose_context');
    loseExt?.loseContext();

    const name = String(renderer || 'Unknown GPU');
    const isDiscrete = /\b(nvidia|rtx|gtx|geforce|radeon\s*rx|amd\s*radeon)\b/i.test(name);
    const isWarning =
      !isDiscrete && /\b(intel|uhd|iris|swiftshader|software|llvmpipe|microsoft basic)\b/i.test(name);

    return { renderer: name, isDiscrete, isWarning: isWarning || !isDiscrete };
  } catch {
    return { renderer: 'Unknown GPU', isDiscrete: false, isWarning: true };
  }
}
