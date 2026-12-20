import {Config} from '@remotion/cli/config';
import path from 'path';
import webpack from 'webpack';
// Mac + Windows: use the GPU via ANGLE (Metal on Mac, Direct3D/NVIDIA on Windows).
// Without this, Windows Chromium falls back to CPU software rendering (very slow).
// Override with REMOTION_GL=angle|angle-egl|egl|vulkan|swiftshader if needed.
const gl = process.env.REMOTION_GL as 'angle' | 'angle-egl' | 'egl' | 'vulkan' | 'swiftshader' | undefined;
if (gl) Config.setChromiumOpenGlRenderer(gl);
else if (process.platform === 'darwin' || process.platform === 'win32') Config.setChromiumOpenGlRenderer('angle');
// @story = src/videos/<VIDEO> (render.command sets VIDEO).
// LIGHT: REMOTION_LOOK=lite (default) | full. "full" swaps engine/chars for engine/chars_full (face light + brush line weight).
Config.overrideWebpackConfig((c) => {
  const v = process.env.VIDEO || '01_example';
  const full = process.env.REMOTION_LOOK === 'full';
  const plugins = full ? [...(c.plugins ?? []), new webpack.NormalModuleReplacementPlugin(/(^|\/)chars\/(rig|charparts|faceLight)$/, (r: any) => { r.request = r.request.replace(/chars\/(rig|charparts|faceLight)$/, 'chars_full/$1'); })] : c.plugins;
  return {...c, plugins, resolve: {...c.resolve, alias: {...(c.resolve?.alias ?? {}), '@story': path.resolve(process.cwd(), 'src/videos', v)}}};
});
