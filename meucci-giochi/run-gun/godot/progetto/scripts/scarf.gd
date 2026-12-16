# La sciarpa dell'eroina: una catena verlet agganciata al nodo del collo (posizione per posa in sprites.json), spinta
# dall'aria che le corre contro, dal vento della tempesta, dalle raffiche e dall'onda. Numeri da pixelcore
# (anim/states.js, createClothTail) riportati al nostro fotogramma 480x270. Disegnata come un nastro che si torce: ogni
# tratto prende un tono dalla rampa secondo quanto e' girato verso di noi, e le luci di Godot la illuminano.
extends Node2D

const N := 8
const SEG := 2.2
const W0 := 5.0
const W1 := 3.0
const GRAVITY := 50.0
const DRAG := 2.5
const WIND := 4.0          # quanto in fretta prende la velocita' dell'aria
const BREEZE := 30.0       # aria contro la faccia da fermi
const CARRY := 0.9         # quota della velocita' dell'eroina che l'aria le rimanda contro
const RISE := 20.0
const FLUTTER := 11.0
const STORM := -26.0       # il vento della tempesta: da destra verso sinistra, come la pioggia

var ramp: Array[Color] = [Color("#16596b"), Color("#2b8fa8"), Color("#55c7df"), Color("#9ef4ff")]
var p := PackedVector2Array()
var q := PackedVector2Array()       # posizioni al passo prima
var placed := false
var t := 0.0
var kick := 0.0
var gust := 0.0
var gust_target := 0.0
var gust_t := 0.0


func _ready() -> void:
	top_level = true
	z_index = 9
	p.resize(N)
	q.resize(N)


func reset(anchor: Vector2, facing: int) -> void:
	for i in N:
		p[i] = anchor + Vector2(-facing * SEG * i * 0.9, SEG * i * 0.35)
		q[i] = p[i]
	placed = true


## una raffica (atterraggio, colpo, onda): per qualche istante l'aria spinge forte
func whip(strength := 1.0) -> void:
	kick = maxf(kick, 0.12 * strength)


func step(dt: float, anchor: Vector2, vel: Vector2, facing: int) -> void:
	if not placed:
		reset(anchor, facing)
	t += dt
	# raffiche della tempesta: un valore che cambia ogni 0,6-1,8 s e ci si avvicina piano
	gust_t -= dt
	if gust_t <= 0.0:
		gust_t = randf_range(0.6, 1.8)
		gust_target = randf_range(-25.0, 15.0)
	gust = lerpf(gust, gust_target, 1.0 - exp(-dt * 2.0))
	var air := Vector2(-facing * BREEZE - vel.x * CARRY + STORM + gust,
		-RISE - vel.y * 0.5 + sin(t * 12.6) * FLUTTER + sin(t * 7.3 + 1.0) * FLUTTER * 0.5)
	if kick > 0.0:
		air.y -= 180.0
		air.x -= facing * 60.0
		kick -= dt
	p[0] = anchor
	q[0] = anchor
	var k := minf(1.0, WIND * dt)
	var damp := maxf(0.0, 1.0 - DRAG * dt)
	for i in range(1, N):
		var v := (p[i] - q[i]) / dt
		v += (air - v) * k * (0.6 + 0.4 * float(i) / N)
		v.y += GRAVITY * dt
		v *= damp
		q[i] = p[i]
		p[i] += v * dt
	# lunghezze dei tratti: tre passate, il primo punto resta sul collo
	for _it in 3:
		for i in range(1, N):
			var d := p[i] - p[i - 1]
			var l := d.length()
			if l > 0.0001:
				var c := p[i - 1] + d / l * SEG
				p[i] = c
	queue_redraw()


func _draw() -> void:
	if not placed:
		return
	# il nastro: per ogni tratto un quadrilatero; la larghezza si stringe dove il nastro "gira" di taglio
	for i in range(N - 1):
		var a := p[i]
		var b := p[i + 1]
		var d := (b - a).normalized()
		var nrm := Vector2(-d.y, d.x)
		var u0 := float(i) / (N - 1)
		var u1 := float(i + 1) / (N - 1)
		var tw0 := sin(u0 * 5.0 + t * 6.0)
		var tw1 := sin(u1 * 5.0 + t * 6.0)
		var w0 := lerpf(W0, W1, u0) * (0.65 + 0.35 * absf(tw0)) * 0.5
		var w1 := lerpf(W0, W1, u1) * (0.65 + 0.35 * absf(tw1)) * 0.5
		var face := (tw0 + tw1) * 0.5     # -1 rovescio in ombra, +1 dritto verso la luce
		var ci := clampi(int(round((face * 0.5 + 0.5) * (ramp.size() - 1))), 0, ramp.size() - 1)
		var poly := PackedVector2Array([a + nrm * w0, b + nrm * w1, b - nrm * w1, a - nrm * w0])
		for j in poly.size():
			poly[j] = (poly[j] - position).round()
		draw_colored_polygon(poly, ramp[ci])
		# l'orlo chiaro sul bordo in alto, un pixel
		if ci >= 2:
			draw_line(((a + nrm * w0) - position).round(), ((b + nrm * w1) - position).round(), ramp[mini(ci + 1, ramp.size() - 1)], 1.0)
