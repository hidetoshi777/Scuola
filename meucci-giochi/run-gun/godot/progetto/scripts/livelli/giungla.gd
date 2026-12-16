# Livello 6, LA GIUNGLA: le parti che solo questo livello ha, appese alla scena comune di main.gd.
# - il sole di tarda mattina (DirectionalLight2D con le ombre) che passa fra i ciuffi della chioma: i ciuffi
#   ondeggiano col vento e con loro le ombre sul sentiero e i raggi di luce;
# - le liane: catene di RigidBody2D legate da PinJoint2D; l'eroina ci si aggrappa saltandoci contro, il suo peso
#   tira la catena, destra/sinistra la spingono, salto = si lascia andare con lo slancio della liana;
# - le cascate (shader) con il vapore alla base, la foschia fra i piani;
# - la pioggia tropicale a tratti: si scurisce, il sole cala, poi torna il sereno;
# - le torrette nascoste nei muri (turret.gd).
extends Node2D

const TurretScript = preload("res://scripts/turret.gd")
const GuardianScript = preload("res://scripts/livelli/guardiano.gd")
const Atlas = preload("res://scripts/atlas.gd")
const HERO_LOAD := 2.4        # quanto pesa l'eroina appesa (in masse di un pezzo di liana)
const PUMP := 820.0           # spinta di destra/sinistra sulla liana (come su un'altalena: nel verso del moto)
const RAIN_DRY := 24.0
const RAIN_WET := 11.0

var main
var sun: DirectionalLight2D
var clumps: Array = []        # [{node, x, ph}]
var shafts: Array = []        # [{node, a}]
var vines: Array = []         # [{anchor: Vector2, segs: [RigidBody2D], line: Line2D}]
var hang_vine := -1
var hang_seg := -1
var regrab := 0.0
var t := 0.0
var wet := 0.0                # 0 sereno, 1 pioggia piena
var rain_clock := 0.0
var rain_snd: AudioStreamPlayer
var haze_far: ColorRect
var haze_mid: ColorRect
var fall_rect: Rect2
var mist: GPUParticles2D
var braziers: Array = []
var boss = null              # il guardiano delle rovine (guardiano.gd)
var amb_dry := Color(0.6, 0.66, 0.6)
var amb_wet := Color(0.42, 0.47, 0.5)


func build() -> void:
	main.base_ambient = amb_dry
	main.canvas_mod.color = amb_dry
	_sun()
	_haze()
	_canopy()
	_falls()
	_vines()
	_water()
	_turrets()
	_goal_lights()
	boss = GuardianScript.new()
	boss.main = main
	main.add_child(boss)
	main._rain()
	main.rain.emitting = false
	main.rain_far.emitting = false
	rain_snd = AudioStreamPlayer.new()
	rain_snd.stream = load("res://assets/audio/rain_roof.mp3")
	rain_snd.stream.loop = true
	rain_snd.volume_db = -60.0
	add_child(rain_snd)
	rain_snd.play()


func _sun() -> void:
	sun = DirectionalLight2D.new()
	sun.color = Color(1.0, 0.9, 0.7)
	sun.energy = 0.85
	sun.height = 0.6
	sun.rotation = deg_to_rad(-22)        # dall'alto a sinistra, un po' inclinato
	sun.shadow_enabled = true
	sun.shadow_filter = Light2D.SHADOW_FILTER_PCF5
	sun.shadow_filter_smooth = 2.0
	sun.shadow_color = Color(0, 0, 0, 0.72)
	sun.max_distance = 600.0
	sun.range_item_cull_mask = 1 | 2
	sun.shadow_item_cull_mask = 1
	main.add_child(sun)


## la foschia umida fra i piani: un velo chiaro davanti al piano lontano e uno piu' leggero davanti al medio
func _haze() -> void:
	var m := CanvasItemMaterial.new()
	m.light_mode = CanvasItemMaterial.LIGHT_MODE_UNSHADED
	haze_far = ColorRect.new()
	haze_far.color = Color(0.78, 0.9, 0.84, 0.38)
	haze_far.z_index = -50
	haze_mid = ColorRect.new()
	haze_mid.color = Color(0.7, 0.86, 0.78, 0.2)
	haze_mid.z_index = -30
	for r in [haze_far, haze_mid]:
		r.size = Vector2(496, 286)
		r.material = m
		r.mouse_filter = Control.MOUSE_FILTER_IGNORE
		main.add_child(r)


func _canopy() -> void:
	var cl: Dictionary = main.L["clump"]
	var cw := float(cl["w"])
	var ch := float(cl["h"])
	var ct := CanvasTexture.new()
	ct.diffuse_texture = load("res://assets/livello/giungla_chioma_albedo.png")
	ct.normal_texture = load("res://assets/livello/giungla_chioma_normal.png")
	ct.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	# la sagoma che fa ombra: un'ellisse un po' piu' piccola del ciuffo (le foglie sui bordi lasciano passare luce)
	var poly := PackedVector2Array()
	for i in 14:
		var a := TAU * i / 14.0
		poly.append(Vector2(cos(a) * cw * 0.4, sin(a) * ch * 0.34))
	var shaft_tex := _shaft_tex()
	var prev_x := -1.0
	for c in main.L["canopy"]:
		var pivot := Node2D.new()
		pivot.position = Vector2(float(c[0]), float(c[1]))
		pivot.z_index = 45
		main.add_child(pivot)
		var s := Sprite2D.new()
		s.texture = ct
		s.region_enabled = true
		s.region_rect = Rect2(0, float(c[2]) * ch, cw, ch)
		s.light_mask = 2
		pivot.add_child(s)
		var o := LightOccluder2D.new()
		var op := OccluderPolygon2D.new()
		op.polygon = poly
		o.occluder = op
		o.sdf_collision = false
		pivot.add_child(o)
		clumps.append({"node": pivot, "x": float(c[0]), "y": float(c[1]), "ph": float(c[3])})
		# un raggio di luce nel buco fra questo ciuffo e il precedente
		if prev_x > 0.0 and float(c[0]) - prev_x > 70.0:
			var r := Sprite2D.new()
			r.texture = shaft_tex
			r.material = preload("res://scripts/atlas.gd").emis_mat
			r.centered = false
			r.offset = Vector2(-8, 0)
			r.position = Vector2((prev_x + float(c[0])) / 2.0, 20.0)
			r.rotation = sun.rotation
			r.z_index = 44
			r.self_modulate = Color(1.0, 0.92, 0.7, 0.0)
			main.add_child(r)
			# il pulviscolo che galleggia nel raggio: puntini che salgono e scendono piano, visibili solo nella luce
			var dust: GPUParticles2D = main._particles(10, 6.0, main.dot_tex)
			main.remove_child(dust)
			dust.local_coords = true
			dust.position = Vector2(0, 120)
			var dm: ParticleProcessMaterial = dust.process_material
			dm.emission_shape = ParticleProcessMaterial.EMISSION_SHAPE_BOX
			dm.emission_box_extents = Vector3(5, 90, 0)
			dm.direction = Vector3(0, 1, 0)
			dm.spread = 180.0
			dm.initial_velocity_min = 1.0
			dm.initial_velocity_max = 4.0
			dm.gravity = Vector3(0, 0.5, 0)
			dm.scale_min = 0.5
			dm.scale_max = 0.5
			var dg := Gradient.new()
			dg.set_color(0, Color(1, 0.95, 0.8, 0.0))
			dg.add_point(0.3, Color(1, 0.95, 0.8, 1.0))
			dg.add_point(0.7, Color(1, 0.95, 0.8, 1.0))
			dg.set_color(dg.get_point_count() - 1, Color(1, 0.95, 0.8, 0.0))
			var dgt := GradientTexture1D.new()
			dgt.gradient = dg
			dm.color_ramp = dgt
			dust.preprocess = 6.0
			dust.material = preload("res://scripts/atlas.gd").emis_mat
			r.add_child(dust)
			shafts.append({"node": r, "a": 0.0, "ph": float(c[3]), "dust": dust})
		prev_x = float(c[0])


## il raggio: non una barra liscia ma tre lame di luce di larghezza e forza diverse (le foglie lo tagliano a fette),
## piu' forte in alto e che si spegne prima di toccare terra
func _shaft_tex() -> Texture2D:
	var im := Image.create(16, 230, false, Image.FORMAT_RGBA8)
	var lame := [[4.0, 2.2, 0.8], [8.5, 3.0, 1.0], [12.5, 1.6, 0.55]]   # centro, mezza larghezza, forza
	for y in 230:
		var fy := pow(1.0 - y / 230.0, 1.3) * smoothstep(0.0, 20.0, y)
		for x in 16:
			var fx := 0.0
			for l in lame:
				var d: float = absf(x - float(l[0])) / float(l[1])
				fx = maxf(fx, float(l[2]) * clampf(1.0 - d * d, 0.0, 1.0))
			im.set_pixel(x, y, Color(1, 1, 1, clampf(fx * fy, 0.0, 1.0)))
	return ImageTexture.create_from_image(im)


func _fall_mat(sz: Vector2, speed: float, bright: float) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = load("res://shaders/cascata.gdshader")
	m.set_shader_parameter("size", sz)
	m.set_shader_parameter("speed", speed)
	m.set_shader_parameter("bright", bright)
	return m


func _falls() -> void:
	# la cascata sul secondo fiume, davanti al sentiero
	var f: Dictionary = main.L["fall"]
	fall_rect = Rect2(float(f["x"]), float(f["y0"]), float(f["w"]), float(f["y1"]) - float(f["y0"]))
	var cr := ColorRect.new()
	cr.position = fall_rect.position
	cr.size = fall_rect.size
	cr.material = _fall_mat(fall_rect.size, 170.0, 1.15)
	cr.mouse_filter = Control.MOUSE_FILTER_IGNORE
	cr.z_index = 30
	main.add_child(cr)
	mist = main._particles(70, 2.2, main.dot_tex)
	var m: ParticleProcessMaterial = mist.process_material
	m.emission_shape = ParticleProcessMaterial.EMISSION_SHAPE_BOX
	m.emission_box_extents = Vector3(fall_rect.size.x / 2.0 + 4.0, 2, 0)
	m.direction = Vector3(0, -1, 0)
	m.spread = 70.0
	m.initial_velocity_min = 6.0
	m.initial_velocity_max = 22.0
	m.gravity = Vector3(4, -6, 0)
	m.scale_min = 3.0
	m.scale_max = 6.0
	var g := Gradient.new()
	g.set_color(0, Color(0.9, 1.0, 0.97, 0.35))
	g.set_color(1, Color(0.9, 1.0, 0.97, 0.0))
	var gt := GradientTexture1D.new()
	gt.gradient = g
	m.color_ramp = gt
	mist.position = Vector2(fall_rect.get_center().x, fall_rect.end.y - 2.0)
	mist.z_index = 31
	mist.preprocess = 2.0
	# gli spruzzi: gocce che saltano dal piede e ricadono nella pozza
	var spray: GPUParticles2D = main._particles(36, 0.7, main.dot_tex)
	var sm: ParticleProcessMaterial = spray.process_material
	sm.emission_shape = ParticleProcessMaterial.EMISSION_SHAPE_BOX
	sm.emission_box_extents = Vector3(fall_rect.size.x / 2.0, 1, 0)
	sm.direction = Vector3(0, -1, 0)
	sm.spread = 55.0
	sm.initial_velocity_min = 30.0
	sm.initial_velocity_max = 70.0
	sm.gravity = Vector3(0, 220, 0)
	sm.scale_min = 0.5
	sm.scale_max = 1.0
	var sg := Gradient.new()
	sg.set_color(0, Color(0.92, 1.0, 0.98, 0.9))
	sg.set_color(1, Color(0.92, 1.0, 0.98, 0.0))
	var sgt := GradientTexture1D.new()
	sgt.gradient = sg
	sm.color_ramp = sgt
	spray.position = Vector2(fall_rect.get_center().x, fall_rect.end.y - 3.0)
	spray.z_index = 31
	spray.preprocess = 1.0
	# la cascata grande lontana, dentro il piano lontano (si muove con lui)
	var ff: Dictionary = main.L["farFall"]
	for ly in main.plx:
		var node: Node2D = ly["node"]
		if node.z_index == -60:
			var fr := ColorRect.new()
			fr.position = Vector2(float(ff["x"]), float(ff["y"]))
			fr.size = Vector2(float(ff["w"]), float(ff["h"]))
			fr.material = _fall_mat(fr.size, 40.0, 0.95)
			fr.mouse_filter = Control.MOUSE_FILTER_IGNORE
			node.add_child(fr)
			var halo := Sprite2D.new()
			halo.texture = main.radial_tex
			halo.material = preload("res://scripts/atlas.gd").emis_mat
			halo.position = Vector2(float(ff["x"]) + float(ff["w"]) / 2.0, float(ff["y"]) + float(ff["h"]))
			halo.scale = Vector2(0.25, 0.1)
			halo.self_modulate = Color(0.6, 0.7, 0.68, 0.5)
			node.add_child(halo)


func _vines() -> void:
	for vd in main.L["def"]["vines"]:
		var anchor := Vector2(float(vd[0]), float(vd[1]))
		var length := float(vd[2])
		var n := 8
		var seg_len := length / n
		var top := StaticBody2D.new()
		top.position = anchor
		top.collision_layer = 0
		main.add_child(top)
		var prev: PhysicsBody2D = top
		var segs: Array = []
		for i in n:
			var b := RigidBody2D.new()
			b.collision_layer = 0
			b.collision_mask = 0
			b.mass = 0.5
			b.linear_damp = 0.15
			b.angular_damp = 1.0
			b.position = anchor + Vector2(0, seg_len * (i + 1))
			var cs := CollisionShape2D.new()
			var sh := CircleShape2D.new()
			sh.radius = 2.0
			cs.shape = sh
			b.add_child(cs)
			main.add_child(b)
			var j := PinJoint2D.new()
			j.position = anchor + Vector2(0, seg_len * i)
			main.add_child(j)
			j.node_a = j.get_path_to(prev)
			j.node_b = j.get_path_to(b)
			j.bias = 0.6
			segs.append(b)
			prev = b
		var line := Line2D.new()
		line.width = 2.0
		line.default_color = Color(0.36, 0.42, 0.2)
		line.z_index = 6
		line.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		main.add_child(line)
		var leaves := Line2D.new()
		leaves.width = 1.0
		leaves.default_color = Color(0.45, 0.7, 0.3)
		leaves.z_index = 6
		main.add_child(leaves)
		vines.append({"anchor": anchor, "segs": segs, "line": line, "leaves": leaves})


## i riflessi sull'acqua dei due fiumi (lo stesso shader del mare del Faro)
func _water() -> void:
	var sh: Shader = load("res://shaders/riflesso.gdshader")
	var nz := FastNoiseLite.new()
	nz.noise_type = FastNoiseLite.TYPE_SIMPLEX_SMOOTH
	nz.frequency = 0.018
	nz.seed = 11
	var nt := NoiseTexture2D.new()
	nt.width = 512
	nt.height = 96
	nt.seamless = true
	nt.noise = nz
	var mat := ShaderMaterial.new()
	mat.shader = sh
	mat.set_shader_parameter("puddles", nt)
	mat.set_shader_parameter("depth_px", 22.0)
	mat.set_shader_parameter("base", 0.3)
	mat.set_shader_parameter("pool", 0.4)
	mat.set_shader_parameter("ripple", 1.5)
	for gp in main.L["gaps"]:
		main._refl_strip(Rect2(float(gp["x0"]) * 8.0, float(gp["wy"]) + 1.0, float(gp["w"]) * 8.0, 22.0), mat)


func _turrets() -> void:
	for td in main.L["def"]["turrets"]:
		var tr := Node2D.new()
		tr.set_script(TurretScript)
		tr.main = main
		tr.dir = int(td[2])
		tr.position = Vector2(float(td[0]), float(td[1]))
		main.add_child(tr)
		main.extra.append(tr)


func _goal_lights() -> void:
	for b in main.L["goal"]["braziers"]:
		var l: PointLight2D = main._point(Vector2(float(b[0]), float(b[1])), Color(1.0, 0.6, 0.25), 0.5, 1.4, 20)
		braziers.append(l)


# ---------------------------------------------------------------------------------------------------- ciclo

## dopo il passo dell'eroina: le liane (aggrapparsi, peso, spinta, lasciarsi andare)
func physics(dt: float, inp: Dictionary) -> void:
	t += dt
	if boss:
		boss.step(dt)
	regrab = maxf(0.0, regrab - dt)
	var hero = main.hero
	if hang_vine >= 0:
		var v: Dictionary = vines[hang_vine]
		var seg: RigidBody2D = v["segs"][hang_seg]
		if hero.dying >= 0.0:
			_let_go(Vector2.ZERO)
			return
		seg.apply_central_force(Vector2(float(inp["x"]) * PUMP, 900.0 * HERO_LOAD * seg.mass))
		# sotto la cascata: spruzzi sull'eroina
		if fall_rect.has_point(seg.position + Vector2(0, 10)) and int(t * 60.0) % 8 == 0:
			main.dust(seg.position + Vector2(0, 14), 2)
		hero.position = seg.position + Vector2(0, 26)
		hero.velocity = seg.linear_velocity
		if inp["jump_p"]:
			_let_go(seg.linear_velocity * 1.1 + Vector2(0, -170))
			main.play("jump", hero.position)
		elif inp["y"] > 0.0:
			_let_go(seg.linear_velocity)
		return
	if regrab > 0.0 or hero.dying >= 0.0 or hero.is_on_floor():
		return
	var hand: Vector2 = hero.position + Vector2(0, -24)
	for vi in vines.size():
		var segs: Array = vines[vi]["segs"]
		for si in range(2, segs.size()):
			var sp: Vector2 = segs[si].position
			if hand.distance_to(sp) < 11.0:
				hang_vine = vi
				hang_seg = si
				hero.hanging = true
				# lo slancio dell'eroina passa alla liana
				for k in range(1, si + 1):
					var b: RigidBody2D = segs[k]
					b.linear_velocity = hero.velocity * (float(k) / si)
				main.play("land", hero.position, -8.0)
				hero.scarf.whip(0.8)
				return


func _let_go(vel: Vector2) -> void:
	var hero = main.hero
	hero.hanging = false
	hero.velocity = vel
	hang_vine = -1
	hang_seg = -1
	regrab = 0.35


## ogni fotogramma: vento nella chioma, raggi, liane disegnate, pioggia a tratti, foschia, bracieri
func frame(dt: float) -> void:
	var c: Vector2 = main.cam.get_screen_center_position()
	var tl := (c - Vector2(240.0, 135.0)).round() - Vector2(8, 8)
	haze_far.position = tl
	haze_mid.position = tl
	# il vento: un'onda lenta che passa lungo la foresta, piu' forte quando piove
	var gust := 1.0 + 1.5 * wet + 0.6 * maxf(0.0, sin(t * 0.37))
	for cd in clumps:
		var n: Node2D = cd["node"]
		var ph: float = cd["ph"] + cd["x"] * 0.01
		n.rotation = sin(t * 0.9 + ph) * 0.035 * gust
		n.position = Vector2(cd["x"] + sin(t * 0.7 + ph) * 2.5 * gust, cd["y"] + sin(t * 1.3 + ph) * 0.8).round()
	for sd in shafts:
		var r: Sprite2D = sd["node"]
		var a: float = (0.1 + 0.05 * sin(t * 0.8 + sd["ph"])) * (1.0 - wet)
		r.self_modulate.a = a
		(sd["dust"] as GPUParticles2D).modulate.a = clampf(a * 4.0, 0.0, 0.6)
	for v in vines:
		var pts := PackedVector2Array([v["anchor"]])
		for b in v["segs"]:
			pts.append((b as RigidBody2D).position.round())
		(v["line"] as Line2D).points = pts
		var lv := PackedVector2Array()
		for i in range(1, pts.size(), 2):
			lv.append(pts[i] + Vector2(-2, 0))
			lv.append(pts[i] + Vector2(2, 1))
		(v["leaves"] as Line2D).points = lv
	# la pioggia a tratti: 24 s di sole, 11 di acquazzone, con 3 s di passaggio
	rain_clock += dt
	var cyc := fmod(rain_clock, RAIN_DRY + RAIN_WET)
	var target := 1.0 if cyc > RAIN_DRY else 0.0
	wet = move_toward(wet, target, dt / 3.0)
	main.rain.emitting = wet > 0.4
	main.rain_far.emitting = wet > 0.2
	main.base_ambient = amb_dry.lerp(amb_wet, wet)
	main.canvas_mod.color = main.base_ambient
	sun.energy = lerpf(0.85, 0.2, wet)
	rain_snd.volume_db = lerpf(-60.0, -10.0, sqrt(wet))
	main.sky.self_modulate = Color.WHITE.lerp(Color(0.6, 0.66, 0.7), wet)
	for l in braziers:
		(l as PointLight2D).energy = 1.2 + 0.35 * sin(t * 17.0 + l.position.x) + 0.2 * sin(t * 7.3)


## lasciando la liana adesso si arriva sull'altra riva? (lo stesso volo dell'eroina: salto tenuto, avanti tenuto)
func _lands(p: Vector2, v: Vector2) -> bool:
	for i in 120:
		var g := 900.0 * (0.5 if absf(v.y) < 40.0 else 1.0)
		v.y = minf(v.y + g / 60.0, 300.0)
		v.x = move_toward(v.x, 120.0, 650.0 / 60.0)
		p += v / 60.0
		if main.solid(p.x + 5.0, p.y - 4.0):
			return false
		if v.y > 0.0:
			var gy: float = main.top_y(p.x)
			if gy > 0.0 and p.y >= gy and p.y - v.y / 60.0 <= gy + 1.0 and main.water_y(p.x) == INF:
				return main.top_y(p.x - 8.0) == gy
			if p.y > main.water_y(p.x):
				return false
	return false


## il pilota della demo, sopra le regole comuni: il camino fra architrave e terrazza, le liane
func pilot(r: Dictionary) -> Dictionary:
	var hero = main.hero
	var hx: float = hero.position.x
	var hy: float = hero.position.y
	var ground: bool = hero.is_on_floor()
	if boss and boss.active():
		return _boss_pilot(r)
	if hang_vine >= 0:
		var v: Dictionary = vines[hang_vine]
		var seg: RigidBody2D = v["segs"][hang_seg]
		r["x"] = 1.0 if seg.linear_velocity.x >= 0.0 else -1.0
		r["y"] = 0.0
		r["fire"] = false
		r["jump_p"] = seg.linear_velocity.x > 60.0 and _lands(hero.position, seg.linear_velocity * 1.1 + Vector2(0, -170))
		if r["jump_p"]:
			main.demo_jump_hold = 0.7
		r["jump_h"] = true
		return r
	# il camino: l'architrave e' alle colonne 84-85, il muro della terrazza alla 90
	for sl in main.L["def"]["slabs"]:
		var x0 := float(sl[0]) * 8.0 - 40.0
		var x1 := (float(sl[0]) + float(sl[1])) * 8.0 + 33.0
		var top: float = main.top_y(x1 + 8.0)
		if hx > x0 and hx < x1 and hy > top + 2.0:
			r["y"] = 0.0
			r["jump_h"] = true
			if ground:
				r["x"] = 1.0
				r["jump_p"] = hx > x1 - 10.0
			else:
				r["x"] = 1.0 if hero.velocity.x >= 0.0 else -1.0
				r["jump_p"] = hero.wall_dir != 0 and hero.velocity.y > -110.0
			return r
	# un soldato appena alle spalle: girarsi e sparargli in ginocchio
	for e in main.troopers:
		if is_instance_valid(e) and not e.dead and e.position.x - hx > -40.0 and e.position.x - hx < 0.0 and absf(e.position.y - hy) < 20.0:
			r["x"] = -1.0
			r["y"] = 1.0
			r["fire"] = true
			r["jump_p"] = false
			return r
	# un gradino gia' a contatto (il controllo comune guarda 22 px avanti e lo perde quando ci si e' sotto)
	if ground and r["x"] > 0.0 and r["y"] <= 0.0:
		var gy: float = main.top_y(hx + 10.0)
		var gy2: float = main.top_y(hx + 22.0)
		if (gy > 0.0 and gy < hy - 4.0) or (gy2 > 0.0 and gy2 < hy - 4.0):
			r["y"] = 0.0
			r["jump_p"] = true
			main.demo_jump_hold = 0.4
	# casse davanti a terra: saltarle (sparare a un soldato dietro le casse le spinge ma non passa)
	if ground and r["x"] >= 0.0:
		for c in main.crates:
			if is_instance_valid(c) and c.position.x - hx > 0.0 and c.position.x - hx < 30.0 and absf(c.position.y - (hy - 7.0)) < 12.0:
				r["x"] = 1.0
				r["y"] = 0.0
				r["jump_p"] = true
				main.demo_jump_hold = 0.4
	# prima di un fiume con la liana: salta un po' piu' tardi e tieni il salto (per arrivare alla liana)
	if ground and r["x"] > 0.0 and main.water_y(hx + 30.0) < INF:
		r["jump_p"] = main.water_y(hx + 14.0) < INF
		r["jump_h"] = true
		main.demo_jump_hold = 0.5
	return r


## il pilota contro il guardiano: fase 1 spara in alto al pugno che sale, si sposta prima che schiacci e lo colpisce
## in ginocchio mentre e' a terra; fasi 2-3 sta nel punto da cui il colpo a 45 gradi arriva all'occhio, spara solo
## a occhio aperto, corre via quando l'occhio spara, salta il raggio radente, si sposta dai sassi
func _boss_pilot(r: Dictionary) -> Dictionary:
	var b = boss
	var hero = main.hero
	var hx: float = hero.position.x
	var ground: bool = hero.is_on_floor()
	r["x"] = 0.0
	r["y"] = 0.0
	r["fire"] = false
	r["lock"] = false
	r["jump_p"] = false
	r["jump_h"] = main.demo_jump_hold > 0.0
	var a0: float = b.ARENA0 + 22.0
	var a1: float = b.BX - 54.0
	var tx := 1560.0
	var shoot := ""
	var face := 1.0
	if b.st == "fight" and b.phase == 1:
		var threat = null
		var stuck = null
		for f in b.fists:
			if f["part"].dead:
				continue
			var fx: float = f["part"].position.x
			if (f["mode"] == "rise" or f["mode"] == "hang" or f["mode"] == "slam") and absf(fx - hx) < 44.0:
				threat = f
			if f["mode"] == "stuck":
				stuck = f
		if threat != null:
			var fx: float = threat["part"].position.x
			if threat["mode"] == "rise":   # sale e insegue: sparargli sopra la testa
				tx = hx
				shoot = "U"
			else:                           # si e' fermato: adesso scappare
				tx = fx - 44.0 if fx - 44.0 > a0 else fx + 44.0
		elif stuck != null:
			var fx: float = stuck["part"].position.x
			tx = fx - 46.0 if fx - 46.0 > a0 else fx + 46.0
			face = signf(fx - tx)
			if absf(tx - hx) < 6.0:
				shoot = "K"
	elif b.st == "fight":
		tx = _eye_spot()
		var incoming := false
		for bl in main.bullets:
			if not bl["mine"] and absf(bl["node"].position.x - hx) < 120.0:
				incoming = true
		if (b.eye_mode == "fire" or incoming) and ground:
			shoot = "K0"   # in ginocchio: i colpi alla testa passano sopra
		elif b.eye_open > 0.6 and absf(tx - hx) < 3.0 and ground:
			shoot = "UF"
		if not b.sweep.is_empty():
			var sx: float = b.sweep["x"]
			if sx - hx > -2.0 and sx - hx < 26.0 and ground:
				r["jump_p"] = true
				main.demo_jump_hold = 0.4
	# i sassi: via dall'ombra
	for rk in b.rocks:
		if absf(rk["x"] - hx) < 17.0:
			tx = rk["x"] + (-36.0 if hx < rk["x"] else 36.0)
			if tx < a0:
				tx = rk["x"] + 36.0
			shoot = ""
	tx = clampf(tx, a0, a1)
	# le casse spinte nell'arena: saltarle
	if ground and absf(tx - hx) > 3.0:
		for c in main.crates:
			if is_instance_valid(c) and (c.position.x - hx) * signf(tx - hx) > 2.0 and absf(c.position.x - hx) < 24.0 and absf(c.position.y - (hero.position.y - 7.0)) < 12.0:
				r["jump_p"] = true
				main.demo_jump_hold = 0.35
	if shoot == "U":
		r["y"] = -1.0
		r["fire"] = true
	elif shoot == "K":
		if float(hero.facing) != face:
			r["x"] = face
		else:
			r["y"] = 1.0
			r["fire"] = true
	elif shoot == "K0":
		r["y"] = 1.0
	elif shoot == "UF":
		r["x"] = 1.0
		r["y"] = -1.0
		r["lock"] = true
		r["fire"] = true
	elif absf(tx - hx) > 3.0:
		r["x"] = signf(tx - hx)
	elif hero.facing < 0 and ground:
		r["x"] = 1.0
		r["lock"] = true
	if r["jump_p"]:
		r["jump_h"] = true
	return r


## dove stare perche' il colpo a 45 gradi (in alto e avanti) arrivi all'occhio
func _eye_spot() -> float:
	var m := Atlas.muzzle("hero_idle_UF_0")
	var e: Vector2 = boss.eye_pos()
	var best := 1600.0
	var err := INF
	var x: float = boss.ARENA0 + 22.0
	while x < boss.BX - 54.0:
		var gy: float = main.top_y(x)
		if gy > 0.0 and absf(main.top_y(x - 6.0) - gy) < 1.0 and absf(main.top_y(x + 6.0) - gy) < 1.0:
			var d := x + m.x + (gy + m.y - e.y) - e.x
			if absf(d) < err:
				err = absf(d)
				best = x
		x += 1.0
	return best
