// L'onda d'urto delle esplosioni: un anello che si allarga e sposta verso l'esterno quello che c'e' sotto, con una
// lieve separazione dei colori sull'anello. Gira sopra il mondo (CanvasLayer) e sotto l'interfaccia.
shader_type canvas_item;

uniform sampler2D screen : hint_screen_texture, filter_nearest;
uniform vec4 waves[6];          // x, y in pixel dello schermo, raggio, forza
uniform int count = 0;

void fragment() {
	vec2 px = SCREEN_UV / SCREEN_PIXEL_SIZE;
	vec2 off = vec2(0.0);
	float ring = 0.0;
	for (int i = 0; i < 6; i++) {
		if (i >= count) { break; }
		vec4 w = waves[i];
		vec2 d = px - w.xy;
		float r = length(d);
		float band = 1.0 - smoothstep(0.0, 6.0, abs(r - w.z));
		band *= smoothstep(0.0, 4.0, r);
		off += (r > 0.001 ? d / r : vec2(0.0)) * band * w.w;
		ring += band * w.w;
	}
	vec2 uv = (floor(px - off) + 0.5) * SCREEN_PIXEL_SIZE;
	vec2 uvr = (floor(px - off * 1.35) + 0.5) * SCREEN_PIXEL_SIZE;
	vec3 c = textureLod(screen, uv, 0.0).rgb;
	c.r = textureLod(screen, uvr, 0.0).r;
	COLOR = vec4(c * (1.0 + ring * 0.06), 1.0);
}
