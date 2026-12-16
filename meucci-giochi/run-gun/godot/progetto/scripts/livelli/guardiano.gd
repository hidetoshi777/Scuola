# Il boss della giungla: IL GUARDIANO DELLE ROVINE, un colosso di pietra sepolto fino alla vita davanti alla porta
# del tempio. Quando l'eroina arriva, una lastra crolla alle sue spalle (l'arena si chiude), la camera si ferma e il
# colosso esce dal terreno.
# - fase 1, i PUGNI: due pugni di pietra sospesi (le rune li tengono legati alle spalle con una catena di sassi)
#   salgono sopra l'eroina, l'ombra a terra avvisa, poi schiacciano; restano a terra un attimo (il momento per
#   colpirli) e dal soffitto della giungla cadono sassi nei punti segnati dalla polvere;
# - fase 2, l'OCCHIO: senza pugni il colosso apre l'occhio (chiuso la pietra regge, i colpi fanno scintille),
#   si accende piano e spara tre colpi mirati alla testa (in ginocchio passano sopra); scuote la testa e fa cadere sassi;
# - fase 3 (occhio a meta'): si alza di piu', le rune diventano rosse e l'occhio spazza il terreno con un raggio
#   che corre verso l'eroina: si salta quando passa.
# Morte: scoppi a catena, si crepa e sprofonda nel terreno; la lastra si rialza e la porta del tempio e' libera.
# Le parti colpibili sono oggetti leggeri messi in main.extra (li vedono i colpi, il pilota e il contatore).
extends Node2D

const Atlas = preload("res://scripts/atlas.gd")
const NAME := "IL GUARDIANO DELLE ROVINE"
const TRIGGER := 1600.0
const ARENA0 := 1384.0       # la lastra che crolla
const CAM_X := 1616.0        # centro della camera ferma (il bordo destro del mondo)
const BX := 1772.0           # il colosso, davanti alla porta del tempio
const GY := 208.0
const HX := BX - 18.0         # la testa sporge in avanti, verso l'eroina (il colpo a 45 gradi arriva all'occhio sopra la spalla)


class Part:
	var g
	var label := ""
	var hp := 30
	var hp0 := 30
	var dead := false
	var position := Vector2.ZERO
	var size := Vector2(20, 18)
	var flash := 0.0

	func hurt_rect() -> Rect2:
		if dead or not g.part_open(self):
			return Rect2(position, Vector2.ZERO)
		return Rect2(position - size / 2.0, size)

	func hit(v: Vector2) -> void:
		g.part_hit(self, v)

	func step(_dt: float, _hero) -> void:
		pass


var main
var st := "wait"             # wait, enter, fight, dying, dead
var st_t := 0.0
var phase := 1
var rise := 0.0              # 0 sepolto, 1 fuori fino alla vita, 1.25 in piedi (fase 3)
var name_t := 0.0
var bar_k := 0.0
var t := 0.0
var fists: Array = []        # [{part, rest, pos, mode, mt, tx}]
var turn := 0
var eye: Part
var eye_mode := "closed"     # closed, charge, fire, open, sweep
var eye_t := 0.0
var eye_open := 0.0          # 0 chiuso, 1 aperto
var shots := 0
var atk_t := 2.0
var rock_t := 3.0
var rocks: Array = []        # [{x, y, vy, warn, live}]
var sweep := {}              # {x, v, t, warn}
var slab: StaticBody2D
var slab_y := -60.0
var boom_t := 0.0
var shake_head := 0.0
var glow: Node2D
var eye_light: PointLight2D
var cam_lock := Vector2(-1, -1)


func _ready() -> void:
	z_index = 6
	_atlas()
	glow = Node2D.new()
	glow.material = Atlas.emis_mat
	glow.z_index = 1
	add_child(glow)
	glow.draw.connect(_draw_glow)
	eye_light = main._point(Vector2(BX - 6, 106), Color(1.0, 0.35, 0.2), 0.5, 0.0, 30)
	for k in 2:
		var p := Part.new()
		p.g = self
		p.label = "PUGNO SINISTRO" if k == 0 else "PUGNO DESTRO"
		p.size = Vector2(22, 20)
		var rest := Vector2(BX - 52.0 + k * 100.0, GY - 54.0 - k * 10.0)
		p.position = rest + Vector2(0, 80)
		fists.append({"part": p, "rest": rest, "mode": "idle", "mt": 0.0, "tx": 0.0, "vy": 0.0})
	eye = Part.new()
	eye.g = self
	eye.label = "OCCHIO"
	eye.hp = 60
	eye.hp0 = 60
	eye.size = Vector2(14, 12)


# ---------------------------------------------------------------------------------------------------- servizi

func active() -> bool:
	return st == "enter" or st == "fight" or st == "dying"


func goal_open() -> bool:
	return st == "dead"


## l'altezza dell'occhio e della testa: il colosso esce dal terreno con rise
func head_y() -> float:
	return GY - 86.0 * rise - 30.0


func eye_pos() -> Vector2:
	return Vector2(HX - 8.0, head_y() + 14.0)


func part_open(p: Part) -> bool:
	if st != "fight":
		return false
	if p == eye:
		return phase >= 2 and eye_open > 0.6
	return true


func part_hit(p: Part, _v: Vector2) -> void:
	if p.dead or st != "fight":
		return
	p.hp -= 1
	p.flash = 0.06
	main.play("hit_metal", p.position, -12.0)
	if p.hp > 0:
		return
	p.dead = true
	main.hitstop(0.08)
	main.explode(p.position, true)
	main.score += 1000
	main.msg = p.label + " DISTRUTTO  +1000"
	main.msg_t = 2.2
	for k in 5:
		main.smoke_puff(p.position + Vector2(randf_range(-10, 10), randf_range(-8, 8)))
	if p == eye:
		st = "dying"
		st_t = 0.0
		boom_t = 0.0
		sweep = {}
		main.msg = "IL GUARDIANO CROLLA"
		return
	if fists.all(func(f): return f["part"].dead):
		phase = 2
		atk_t = 1.6
		_roar()


## i colpi dell'eroina sulla pietra: la testa (a occhio chiuso), il busto, la lastra
func shield(p: Vector2) -> bool:
	if not active() or st == "dying":
		return false
	var hy := head_y()
	if Rect2(BX - 36, hy + 30, 72, GY - hy - 30).has_point(p):
		return true
	# la testa regge solo a occhio chiuso (aperto, il colpo che la sfiora va all'occhio)
	return eye_open <= 0.6 and Rect2(HX - 20, hy, 40, 32).has_point(p)


func _roar() -> void:
	main.shake = maxf(main.shake, 7.0)
	main.play("crash", Vector2(BX, GY), 2.0)
	main.rumble(0.8, 1.0, 500)
	for k in 6:
		main.dust(Vector2(BX + randf_range(-40, 40), GY - 1), 6)
	for k in 3:
		_drop_rock(randf_range(ARENA0 + 30, BX - 60))


func _drop_rock(x: float) -> void:
	rocks.append({"x": clampf(x, ARENA0 + 16, BX - 46), "y": 40.0, "vy": 0.0, "warn": 0.85, "live": true})


# ---------------------------------------------------------------------------------------------------- ciclo

func step(dt: float) -> void:
	t += dt
	var hero = main.hero
	st_t += dt
	name_t = maxf(0.0, name_t - dt)
	for f in fists:
		f["part"].flash = maxf(0.0, f["part"].flash - dt)
	eye.flash = maxf(0.0, eye.flash - dt)
	shake_head = maxf(0.0, shake_head - dt)
	# la lastra che chiude l'arena: cade alla partenza, si rialza alla fine
	if slab:
		var ty := GY - 48.0 if st != "dead" else GY + 8.0
		var ny := move_toward(slab_y, ty, dt * (420.0 if st != "dead" else 40.0))
		if slab_y < ty and ny >= ty and st != "dead":
			main.play("crash", Vector2(ARENA0, GY), 0.0)
			main.shake = maxf(main.shake, 5.0)
			main.dust(Vector2(ARENA0 + 8, GY - 1), 10)
		slab_y = ny
		slab.position = Vector2(ARENA0 + 8.0, slab_y + 24.0)
		if st == "dead" and slab_y >= GY + 6.0:
			slab.queue_free()
			slab = null
	match st:
		"wait":
			if hero.position.x > TRIGGER and hero.dying < 0.0:
				_start()
		"enter":
			rise = minf(1.0, st_t / 2.6)
			bar_k = clampf(st_t / 2.8, 0.0, 1.0)
			if int(t * 60.0) % 5 == 0:
				main.dust(Vector2(BX + randf_range(-40, 40), GY - 1), 3)
				main.shake = maxf(main.shake, 2.0)
			for f in fists:
				f["part"].position = f["rest"] + Vector2(0, (1.0 - rise) * 80.0)
			if st_t > 1.4 and eye_light.energy < 0.1:
				main.play("alarm", eye_pos(), -6.0)
			eye_open = clampf((st_t - 1.4) / 0.4, 0.0, 1.0) if st_t < 2.4 else maxf(0.0, 1.0 - (st_t - 2.4) * 3.0)
			if st_t > 3.0:
				st = "fight"
				st_t = 0.0
				eye_open = 0.0
				for f in fists:
					main.extra.append(f["part"])
				main.extra.append(eye)
		"fight":
			if phase == 1:
				_fists(dt, hero)
			else:
				_eye(dt, hero)
			# i sassi dal soffitto: in fase 1 li fanno cadere i pugni, poi la testa che si scuote
			if phase >= 2:
				rock_t -= dt
				if rock_t <= 0.0:
					rock_t = 3.2 if phase == 2 else 2.4
					shake_head = 0.5
					main.play("crash", Vector2(BX, GY), -8.0)
					_drop_rock(hero.position.x)
					_drop_rock(hero.position.x + (60.0 if randf() < 0.5 else -60.0))
		"dying":
			eye_open = maxf(0.0, eye_open - dt * 2.0)
			boom_t -= dt
			if boom_t <= 0.0:
				boom_t = randf_range(0.16, 0.3)
				var big := randf() < 0.3
				main.explode(Vector2(BX + randf_range(-34, 34), head_y() + randf_range(0, 90)), big)
			if st_t > 1.8:
				rise = maxf(0.0, rise - dt * 0.35)
				if int(t * 60.0) % 4 == 0:
					main.dust(Vector2(BX + randf_range(-40, 40), GY - 1), 4)
					main.shake = maxf(main.shake, 3.0)
			if st_t > 4.8:
				st = "dead"
				st_t = 0.0
				rise = 0.0
				main.score += 3000
				main.msg = "LA PORTA DEL TEMPIO E' LIBERA  +3000"
				main.msg_t = 3.0
				for k in 3:
					main.explode(Vector2(BX + (k - 1) * 24.0, GY - 20.0), true)
				cam_lock = Vector2(-1, -1)
				rocks.clear()
	# i pugni senza vita cadono e restano a terra come macerie
	for f in fists:
		var p: Part = f["part"]
		if p.dead:
			f["vy"] = minf(f["vy"] + 700.0 * dt, 400.0)
			p.position.y = minf(p.position.y + f["vy"] * dt, GY - 8.0)
	_rocks(dt, hero)
	_sweep(dt, hero)
	eye.position = eye_pos()
	eye_light.position = eye.position
	eye_light.energy = eye_open * (2.6 if phase >= 3 else 1.6) * (1.0 if st != "dead" else 0.0)
	eye_light.color = Color(1.0, 0.25, 0.15) if phase >= 3 else Color(1.0, 0.55, 0.25)
	queue_redraw()
	glow.queue_redraw()


func _start() -> void:
	st = "enter"
	st_t = 0.0
	name_t = 3.2
	cam_lock = Vector2(CAM_X, CAM_X)
	main.cp_x = ARENA0 + 24.0
	main.play("crash", Vector2(BX, GY), 2.0)
	main.shake = maxf(main.shake, 6.0)
	# l'arena si sgombera: i nemici rimasti fra la lastra e il colosso scappano nel fumo
	for e in main.troopers + main.drones:
		if is_instance_valid(e) and not e.dead and e.position.x > ARENA0 - 20.0:
			main.smoke_puff(e.position + Vector2(0, -12))
			e.dead = true
			e.visible = false
	slab = StaticBody2D.new()
	slab.collision_layer = 1
	var cs := CollisionShape2D.new()
	var sh := RectangleShape2D.new()
	sh.size = Vector2(16, 48)
	cs.shape = sh
	slab.add_child(cs)
	main.add_child(slab)
	slab_y = -60.0
	slab.position = Vector2(ARENA0 + 8.0, slab_y + 24.0)


## fase 1: un pugno alla volta sale sopra l'eroina, l'ombra avvisa, schiaccia, resta a terra, torna
func _fists(dt: float, hero) -> void:
	var alive := fists.filter(func(f): return not f["part"].dead)
	var angry := alive.size() == 1
	atk_t -= dt
	var busy := false
	for f in alive:
		if f["mode"] != "idle":
			busy = true
	if not busy and atk_t <= 0.0 and alive.size() > 0:
		turn = (turn + 1) % alive.size()
		var f: Dictionary = alive[turn]
		f["mode"] = "rise"
		f["mt"] = 0.0
		main.play("slide", f["part"].position, -4.0)
	for f in alive:
		var p: Part = f["part"]
		f["mt"] += dt
		match f["mode"]:
			"idle":
				p.position = p.position.lerp(f["rest"] + Vector2(0, sin(t * 2.0 + f["rest"].x) * 3.0), 1.0 - exp(-dt * 6.0))
			"rise":
				# insegue l'eroina dall'alto
				f["tx"] = clampf(hero.position.x, ARENA0 + 20.0, BX - 50.0)
				p.position = p.position.lerp(Vector2(f["tx"], GY - 112.0), 1.0 - exp(-dt * 7.0))
				if f["mt"] > (0.55 if angry else 0.75):
					f["mode"] = "hang"
					f["mt"] = 0.0
			"hang":
				p.position.x = f["tx"] + sin(t * 60.0) * 1.0
				if f["mt"] > (0.3 if angry else 0.42):
					f["mode"] = "slam"
					f["mt"] = 0.0
					f["vy"] = 120.0
			"slam":
				f["vy"] = minf(f["vy"] + 2600.0 * dt, 760.0)
				p.position.y += f["vy"] * dt
				var floor_y := GY - 10.0
				var ty: float = main.top_y(p.position.x)
				if ty > 0.0:
					floor_y = ty - 10.0
				if p.position.y >= floor_y:
					p.position.y = floor_y
					f["mode"] = "stuck"
					f["mt"] = 0.0
					main.shake = maxf(main.shake, 6.0)
					main.play("crash", p.position, 0.0)
					main.shockwave(p.position + Vector2(0, 8), false)
					main.dust(p.position + Vector2(-10, 9), 8)
					main.dust(p.position + Vector2(10, 9), 8)
					main.rumble(0.6, 0.9, 260)
					if hero.dying < 0.0 and absf(hero.position.x - p.position.x) < 17.0 and hero.position.y > p.position.y - 14.0:
						if main.demo: print("  colpo: pugno")
						hero.hit(p.position.x)
					_drop_rock(randf_range(ARENA0 + 30.0, BX - 60.0))
			"stuck":
				if f["mt"] > (0.8 if angry else 1.1):
					f["mode"] = "back"
					f["mt"] = 0.0
			"back":
				p.position = p.position.lerp(f["rest"], 1.0 - exp(-dt * 5.0))
				if f["mt"] > 0.6:
					f["mode"] = "idle"
					atk_t = 0.5 if angry else 0.9


## fasi 2 e 3: l'occhio si apre, si accende (avviso), spara tre colpi mirati; in fase 3 alterna il raggio radente
func _eye(dt: float, hero) -> void:
	if phase == 2 and eye.hp <= eye.hp0 / 2:
		phase = 3
		_roar()
		main.msg = "IL GUARDIANO SI ALZA!"
		main.msg_t = 2.0
		eye_mode = "closed"
		eye_t = 0.0
	if phase == 3 and rise < 1.25:
		rise = minf(1.25, rise + dt * 0.4)
	eye_t += dt
	var target_open := 0.0
	match eye_mode:
		"closed":
			if eye_t > (1.3 if phase == 2 else 0.9):
				eye_t = 0.0
				eye_mode = "sweepcharge" if (phase == 3 and randf() < 0.5) else "charge"
				main.play("alarm", eye_pos(), -10.0)
		"charge":
			target_open = 1.0
			if eye_t > 0.7:
				eye_mode = "fire"
				eye_t = 0.0
				shots = 0
		"fire":
			target_open = 1.0
			if shots < 3 and eye_t >= shots * 0.22:
				var from := eye_pos() + Vector2(-6, 0)
				var to: Vector2 = hero.position + Vector2(0, -29)   # alla testa: in ginocchio passa sopra
				main.spawn_bullet(from, (to - from).normalized() * 170.0, false)
				main.play("enemy_shot", from, -4.0)
				shots += 1
			if shots >= 3 and eye_t > 1.4:
				eye_mode = "closed"
				eye_t = 0.0
		"sweepcharge":
			target_open = 1.0
			if eye_t > 0.85:
				eye_mode = "sweep"
				eye_t = 0.0
				sweep = {"x": BX - 44.0, "t": 0.0}
				main.play("explosion", Vector2(BX - 44.0, GY), -6.0)
		"sweep":
			target_open = 1.0
			if sweep.is_empty():
				eye_mode = "closed"
				eye_t = 0.0
	eye_open = move_toward(eye_open, target_open, dt * 4.0)


## il raggio radente: un punto di fuoco che corre a terra verso sinistra, si salta quando passa
func _sweep(dt: float, hero) -> void:
	if sweep.is_empty():
		return
	sweep["t"] += dt
	sweep["x"] -= 230.0 * dt
	var sx: float = sweep["x"]
	var sy: float = main.top_y(sx)
	if sy < 0.0:
		sy = GY
	if int(t * 60.0) % 2 == 0:
		main.dust(Vector2(sx, sy - 1), 2)
	if hero.dying < 0.0 and absf(hero.position.x - sx) < 7.0 and hero.position.y > sy - 10.0:
		if main.demo: print("  colpo: raggio")
		hero.hit(sx + 20.0)
	if sx < ARENA0 + 16.0 or st != "fight":
		sweep = {}


func _rocks(dt: float, hero) -> void:
	for i in range(rocks.size() - 1, -1, -1):
		var r: Dictionary = rocks[i]
		if r["warn"] > 0.0:
			r["warn"] -= dt
			if int(t * 60.0) % 6 == 0:
				main.dust(Vector2(r["x"] + randf_range(-4, 4), 52.0), 1)
			continue
		r["vy"] = minf(r["vy"] + 900.0 * dt, 420.0)
		r["y"] += r["vy"] * dt
		var gy: float = main.top_y(r["x"])
		if gy < 0.0:
			gy = GY
		if hero.dying < 0.0 and absf(hero.position.x - r["x"]) < 10.0 and r["y"] > hero.position.y - 30.0 and r["y"] < hero.position.y + 2.0:
			if main.demo: print("  colpo: sasso")
			hero.hit(r["x"])
			r["y"] = gy
		if r["y"] >= gy - 4.0:
			main.dust(Vector2(r["x"], gy - 1), 8)
			main.play("crash", Vector2(r["x"], gy), -10.0)
			main.shake = maxf(main.shake, 2.0)
			rocks.remove_at(i)


# ---------------------------------------------------------------------------------------------------- disegno

## l'atlante cotto da sprites_src/guardiano.mjs: basalto con le normali, cosi' le luci 2D lo modellano
static var gtex: CanvasTexture
static var gparts: Dictionary = {}
const LID := Color(0.34, 0.4, 0.45)


func _atlas() -> void:
	if gtex != null:
		return
	var f := FileAccess.open("res://assets/sprites/guardiano.json", FileAccess.READ)
	gparts = JSON.parse_string(f.get_as_text())["parts"]
	gtex = CanvasTexture.new()
	gtex.diffuse_texture = load("res://assets/sprites/guardiano_albedo.png")
	gtex.normal_texture = load("res://assets/sprites/guardiano_normal.png")
	gtex.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST


## una parte dell'atlante nel rettangolo r (gia' arrotondato); h_src taglia la parte dall'alto (il busto sepolto)
func _part(n: String, r: Rect2, mod := Color.WHITE, h_src := -1.0) -> void:
	var a: Array = gparts[n]
	var h: float = a[3] if h_src < 0.0 else minf(h_src, a[3])
	if h <= 0.0:
		return
	r = Rect2(r.position.round(), Vector2(r.size.x, h).round())
	draw_texture_rect_region(gtex, r, Rect2(a[0], a[1], a[2], h), mod)


const STONE := Color(0.46, 0.44, 0.36)
const STONE_D := Color(0.3, 0.29, 0.24)
const STONE_L := Color(0.62, 0.6, 0.5)
const MOSS := Color(0.3, 0.42, 0.2)
const DARK := Color(0.08, 0.07, 0.06)


func _block(r: Rect2, c: Color) -> void:
	r = Rect2(r.position.round(), r.size.round())
	draw_rect(r, c)
	draw_rect(Rect2(r.position, Vector2(r.size.x, 1)), c.lightened(0.25))
	draw_rect(Rect2(r.position + Vector2(0, r.size.y - 1), Vector2(r.size.x, 1)), c.darkened(0.35))


func _draw() -> void:
	# la lastra che chiude l'arena
	if slab:
		_part("lastra", Rect2(ARENA0, slab_y, 16, 48))
	# le ombre dei sassi in arrivo e dei pugni sospesi
	for r in rocks:
		var gy: float = main.top_y(r["x"])
		if gy < 0.0:
			gy = GY
		var w := 10.0 if r["warn"] > 0.0 else 14.0
		draw_rect(Rect2(r["x"] - w / 2.0, gy - 2, w, 2), Color(0, 0, 0, 0.45))
		if r["warn"] <= 0.0:
			_part("sasso", Rect2(r["x"] - 6, r["y"] - 10, 12, 10))
	for f in fists:
		if f["mode"] == "rise" or f["mode"] == "hang" or f["mode"] == "slam":
			var p: Part = f["part"]
			var k := clampf((p.position.y - (GY - 120.0)) / 110.0, 0.0, 1.0)
			var w := 14.0 + 14.0 * k
			draw_rect(Rect2(p.position.x - w / 2.0, GY - 2, w, 2), Color(0, 0, 0, 0.35 + 0.3 * k))
	if st == "wait":
		return
	var hy := head_y()
	var nod := sin(t * 40.0) * 2.0 if shake_head > 0.0 else 0.0
	# il busto: blocchi squadrati con le crepe e il muschio, tagliato dal terreno
	var top := hy + 30.0
	if top < GY:
		var dim := Color.WHITE if st != "dying" else Color(0.62, 0.62, 0.66)
		_part("busto", Rect2(BX - 36, top, 72, 0), dim, GY - top)
		# le spalle
		_part("spalla_s", Rect2(BX - 47, top - 3, 18, 16), dim, GY - top + 3.0)
		_part("spalla_d", Rect2(BX + 29, top - 3, 18, 16), dim, GY - top + 3.0)
		# le crepe che crescono con le ferite
		var dmg := 0
		for f in fists:
			if f["part"].dead:
				dmg += 1
		if phase >= 3 or st == "dying":
			dmg += 2
		for k in dmg:
			var cx := BX - 20.0 + k * 13.0
			draw_line(Vector2(cx, top + 4), Vector2(cx + 5, top + 18), DARK, 1.0)
			draw_line(Vector2(cx + 5, top + 18), Vector2(cx + 1, top + 30), DARK, 1.0)
	# la testa: un blocco con le sopracciglia scolpite, l'occhio in mezzo con le palpebre di pietra
	if hy < GY:
		var hx := HX + nod
		var hd := Color.WHITE if st != "dying" else Color(0.62, 0.62, 0.66)
		# la mascella si abbassa quando scuote la testa (il ruggito), dietro la faccia
		_part("testa", Rect2(hx - 22, hy - 4, 44, 38), hd, GY - (hy - 4))
		_part("mascella", Rect2(hx - 14, hy + 29 + (3.0 if shake_head > 0.0 else 0.0), 28, 8), hd, GY - (hy + 29))
		var e := eye_pos() + Vector2(nod, 0)
		var lid := 5.0 * (1.0 - eye_open)
		draw_rect(Rect2(e.x - 7, e.y - 5, 14, lid), LID)
		draw_rect(Rect2(e.x - 7, e.y + 5 - lid, 14, lid), LID.darkened(0.3))
	# le catene di sassi e i pugni
	for f in fists:
		var p: Part = f["part"]
		var sh := Vector2(BX - 40.0 if f["rest"].x < BX else BX + 38.0, top + 5.0)
		if not p.dead:
			for k in range(1, 5):
				var q := sh.lerp(p.position, k / 5.0) + Vector2(0, sin(t * 3.0 + k) * 1.5)
				_part("anello", Rect2(q - Vector2(3.5, 3.5), Vector2(7, 7)))
		var c := Color(3, 3, 3) if p.flash > 0.0 else (Color(0.7, 0.7, 0.74) if p.dead else Color.WHITE)
		_part("pugno_rotto" if p.dead else "pugno", Rect2(p.position - Vector2(12, 11), Vector2(24, 22)), c)


## le parti che fanno luce: le rune, l'occhio, il raggio radente
func _draw_glow() -> void:
	if st == "wait" or st == "dead":
		return
	var hot := phase >= 3
	var rc := Color(2.2, 0.4, 0.25) if hot else Color(0.4, 1.6, 1.2)
	var a := 0.5 + 0.3 * sin(t * 4.0)
	var hy := head_y()
	var top := hy + 30.0
	if st == "dying":
		a *= maxf(0.0, 1.0 - st_t / 3.0)
	# le rune sul busto
	for k in 3:
		var rx := BX - 18.0 + k * 14.0
		var ry := top + 16.0
		if ry < GY - 6.0:
			glow.draw_rect(Rect2(rx, ry, 1, 7), Color(rc, a))
			glow.draw_rect(Rect2(rx - 2, ry + 2, 5, 1), Color(rc, a))
	# le rune dei pugni: si accendono quando il pugno sta per schiacciare
	for f in fists:
		var p: Part = f["part"]
		if p.dead:
			continue
		var on := 1.0 if (f["mode"] == "hang" or f["mode"] == "slam") else 0.35
		glow.draw_rect(Rect2(p.position + Vector2(-2, 3), Vector2(4, 4)), Color(rc, on))
	# l'occhio
	if eye_open > 0.05 and st != "dead":
		var e := eye_pos() + Vector2(sin(t * 40.0) * 2.0 if shake_head > 0.0 else 0.0, 0)
		var charge := eye_mode == "charge" or eye_mode == "sweepcharge"
		var lit := Color(3, 3, 3) if eye.flash > 0.0 else (Color(2.6, 0.5, 0.3) if (hot or charge) else Color(2.2, 1.2, 0.4))
		var h := 10.0 * eye_open
		glow.draw_rect(Rect2(e.x - 5, e.y - h / 2.0, 10, h), Color(lit, eye_open))
		glow.draw_rect(Rect2(e.x - 2, e.y - h / 4.0, 3, h / 2.0), Color(4, 3, 2, eye_open))
		if eye_mode == "sweepcharge":
			# l'avviso: la riga dove partira' il raggio, che lampeggia
			if int(t * 12.0) % 2 == 0:
				var gx := BX - 44.0
				glow.draw_line(e, Vector2(gx, GY - 1), Color(2.0, 0.3, 0.2, 0.5), 1.0)
				glow.draw_rect(Rect2(gx - 4, GY - 2, 8, 2), Color(2.5, 0.5, 0.2, 0.8))
	if not sweep.is_empty():
		var sx: float = sweep["x"]
		var sy: float = main.top_y(sx)
		if sy < 0.0:
			sy = GY
		var e2 := eye_pos()
		glow.draw_line(e2, Vector2(sx, sy - 1), Color(3.0, 0.6, 0.3, 0.9), 2.0)
		glow.draw_line(e2, Vector2(sx, sy - 1), Color(4.0, 3.0, 2.0, 0.9), 1.0)
		glow.draw_rect(Rect2(sx - 5, sy - 4, 10, 4), Color(3.5, 1.2, 0.4, 0.9))
		glow.draw_rect(Rect2(sx + 5, sy - 2, 30, 2), Color(2.5, 0.6, 0.2, 0.35))
