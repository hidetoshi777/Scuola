// Il riflesso sul bagnato: una striscia sotto la superficie che legge lo schermo gia' disegnato e lo specchia rispetto
// al suo bordo alto (un pixel sotto il bordo prende il pixel un pixel sopra). Le increspature spostano il campione
// di un pixel intero, cosi' resta pixel art; le pozze (rumore in coordinate del mondo) riflettono piu' del resto, e
// le luci forti (il faro, i lampioni, gli spari: valori HDR sopra 1) si riflettono anche dove la pietra e' solo umida.
shader_type canvas_item;
render_mode blend_add, unshaded;

uniform sampler2D screen : hint_screen_texture, filter_nearest;
uniform sampler2D puddles : filter_linear, repeat_enable;
uniform float depth_px = 7.0;
uniform float base = 0.13;      // riflesso della pietra solo umida
uniform float pool = 0.5;      // riflesso dentro le pozze
uniform float glint = 0.9;      // quanto pesano le luci forti
uniform float ripple = 1.0;     // pixel di increspatura

varying vec2 wpos;

void vertex() {
	wpos = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy;
}

void fragment() {
	float d = floor(UV.y * depth_px) + 0.5;
	vec2 wp = floor(wpos);
	float r = sin(wp.y * 1.7 + TIME * 7.0 + wp.x * 0.06) * 0.7 + sin(wp.x * 0.31 - TIME * 3.3) * 0.6;
	vec2 off = vec2(round(r * ripple), -2.0 * d);
	vec3 c = textureLod(screen, SCREEN_UV + off * SCREEN_PIXEL_SIZE, 0.0).rgb;
	float wet = smoothstep(0.42, 0.62, texture(puddles, wp / vec2(512.0, 96.0)).r);
	float lum = dot(c, vec3(0.3, 0.59, 0.11));
	float fade = pow(1.0 - UV.y, 1.4);
	vec3 o = c * mix(base, pool, wet) + c * smoothstep(0.55, 1.6, lum) * glint * (0.45 + 0.55 * wet);
	COLOR = vec4(o * fade, 1.0);
}
