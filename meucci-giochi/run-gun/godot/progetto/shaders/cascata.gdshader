// La cascata: colonne di un pixel che scorrono in giu' a velocita' diverse, strisce chiare (schiuma) sul fondo di
// giada, gli orli piu' bianchi, la cima che si sfrangia dal labbro di roccia e il fondo che si perde nella spuma.
// Giro grafica 16/12: il velo ha CRESTE (fasce di colonne piu' spesse e piu' chiare che ondeggiano piano, come
// l'acqua che si gonfia sulle rocce), il labbro in alto prende la luce (l'acqua che si arriccia sul bordo), le
// strisce accelerano scendendo (la caduta) e al piede la spuma RIBOLLE (macchie che salgono e si rompono) invece di
// essere una sfumatura ferma. Tutto a pixel interi (size = la misura in pixel del rettangolo), cosi' resta pixel art.
shader_type canvas_item;
render_mode unshaded;

uniform vec2 size = vec2(22.0, 170.0);
uniform float speed = 150.0;
uniform vec4 deep : source_color = vec4(0.16, 0.48, 0.44, 0.85);
uniform vec4 foam : source_color = vec4(0.85, 1.0, 0.95, 0.95);
uniform float bright = 1.0;

float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

void fragment() {
	vec2 p = floor(UV * size);
	float fy = p.y / size.y;
	// le creste: un'onda lenta sulle colonne, a pixel interi
	float ridge = 0.5 + 0.5 * sin(p.x * 0.9 + sin(TIME * 0.6 + p.x * 0.3) * 1.5);
	ridge = floor(ridge * 3.0) / 3.0;
	// la caduta: le strisce corrono piu' veloci in basso (lo spazio percorso cresce col quadrato)
	float rate = 0.75 + 0.5 * h(vec2(p.x, 3.0));
	float y = p.y + fy * fy * size.y * 0.6 - TIME * speed * rate;
	float cell = floor(y / 5.0);
	float v = h(vec2(p.x, cell));
	float streak = step(0.62 - ridge * 0.12, v) * step(1.0, mod(y, 5.0));
	float edge = min(p.x, size.x - 1.0 - p.x);
	float e = edge < 1.0 ? 0.7 : (edge < 2.0 ? 0.3 : 0.0);
	vec4 c = mix(deep, foam, clamp(streak * 0.85 + e + ridge * 0.12, 0.0, 1.0));
	c.rgb *= 0.92 + 0.12 * ridge;
	// il labbro: le prime righe in luce, sfrangiate
	float lipY = 1.0 + floor(h(vec2(p.x, 21.0)) * 2.0);
	if (p.y <= lipY + 1.0) c = mix(c, foam * vec4(1.08, 1.08, 1.05, 1.0), 0.75);
	// la cima sfrangiata
	float top = step(h(vec2(p.x, 9.0)) * 3.0, p.y);
	// il piede: spuma che ribolle, macchie che salgono e si rompono
	float zone = smoothstep(size.y - 16.0, size.y - 2.0, p.y);
	float by = p.y + TIME * 22.0;
	float blob = step(0.45, h(vec2(floor(p.x / 2.0), floor(by / 3.0))));
	c = mix(c, foam, clamp(zone * (0.45 + 0.55 * blob), 0.0, 1.0));
	COLOR = vec4(c.rgb * bright, c.a * top);
}
