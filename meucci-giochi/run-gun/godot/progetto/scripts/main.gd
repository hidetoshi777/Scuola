# RUN & GUN - livello 4, IL FARO (prova Godot). Tutta la scena si costruisce qui dal JSON del livello cotto da
# pixelcore (sprites_src/faro.mjs): gli strati con colore + normali, la griglia delle collisioni, i nemici.
# Cosa fa Godot che il prototipo JS non faceva: il fascio del faro che gira e proietta ombre vere (LightOccluder2D),
# le onde che scavalcano il tratto basso della diga e spingono via (in ginocchio si resiste), le casse con la fisica
# (RigidBody2D: si spostano a colpi, le onde le buttano in mare), glow HDR, Movie Maker per i video.
# Avvio con --demo dopo "--" (es. godot --path . -- --demo): gioca da solo.
extends Node2D

const Atlas = preload("res://scripts/atlas.gd")
const HeroScript = preload("res://scripts/hero.gd")
const TrooperScript = preload("res://scripts/trooper.gd")
const DroneScript = preload("res://scripts/drone.gd")
const HudScript = preload("res://scripts/hud.gd")
const GiunglaScript = preload("res://scripts/livelli/giungla.gd")

const W := 480
const H := 270
const WAVE_PERIOD := 7.5

var L: Dictionary
var grid: Array = []
var world_w := 1600.0
var world_h := 272.0
var cols := 200
var rows := 34
var radial_tex: Texture2D
var dot_tex: Texture2D
var streak_tex: Texture2D
var cone_tex: Texture2D

var cam: Camera2D
var hero
var hud
var canvas_mod: CanvasModulate
var base_ambient := Color(0.62, 0.64, 0.80)
var plx: Array = []          # [{node, p}]
var sky: Sprite2D
var rain: GPUParticles2D
var rain_far: GPUParticles2D
var rain_splash: GPUParticles2D
var shock_rect: ColorRect
var shock_mat: ShaderMaterial
var shocks: Array = []        # [{pos, t, big}]
var troopers: Array = []
var drones: Array = []
var crates: Array = []
var items: Array = []
var bullets: Array = []
var nav_lights: Array = []
var beam_pivot: Node2D
var beam_light: PointLight2D
var beam_vol: Sprite2D
var lantern_light: PointLight2D
var halo: Sprite2D
var wave_poly: Polygon2D
var wave_foam: Line2D
var spray: GPUParticles2D
var players: Array = []
var streams := {}

var demo := false
var boom := false
var paused := false
var won := false
var won_t := 0.0
var title_t := 4.0
var msg := ""
var msg_t := 0.0
var score := 0
var checkpoints: Array = []
var cp_x := 40.0
var shake := 0.0
var time := 0.0
var wave_t := 0.0
var wave_warn := false
var wave_hit_done := false
var wash := Vector2(584, 760)
var crest_wash := 224.0
var flash_t := 0.0
var next_flash := 6.0
var thunder_at := -1.0
var demo_jump_hold := 0.0
var stop_t := 0.0
# aperto dal menu del gioco web (tools/serve_rungun.mjs): a fine livello scrive il punteggio e si chiude
var from_menu := false
var scores_path := ""
var level_id := "faro"
var score_saved := false
# le parti proprie di un livello che non e' il Faro (livelli/giungla.gd), i nemici in piu' (torrette), i titoli
var lv = null
var extra: Array = []
var faro := true
var title_name := "LIVELLO 4 - IL FARO"
var title_hint := "IN GINOCCHIO L'ONDA NON TI PORTA VIA"
var last_inp := {}


func _ready() -> void:
	demo = "--demo" in OS.get_cmdline_user_args()
	boom = "--boom" in OS.get_cmdline_user_args()   # per le prove: un'esplosione davanti all'eroina ogni 1,2 s
	randomize()
	Atlas.setup()
	_make_textures()
	for arg in OS.get_cmdline_user_args():
		if arg.begins_with("--livello="):
			level_id = arg.substr(10)
	if not FileAccess.file_exists("res://assets/livello/%s.json" % level_id):
		level_id = "faro"
	faro = level_id == "faro"
	if not faro:
		title_name = "LIVELLO 6 - LA GIUNGLA"
		title_hint = "SALTA CONTRO LE LIANE - FRA DUE MURI SI SALE A CALCI"
		base_ambient = Color(0.6, 0.66, 0.6)
	var f := FileAccess.open("res://assets/livello/%s.json" % level_id, FileAccess.READ)
	L = JSON.parse_string(f.get_as_text())
	grid = L["grid"]
	world_w = float(L["worldW"])
	world_h = float(L["worldH"])
	rows = grid.size()
	cols = String(grid[0]).length()
	checkpoints = L["def"]["checkpoints"]
	if faro:
		wash = Vector2(float(L["def"]["wash"][0]) * 8.0, float(L["def"]["wash"][1]) * 8.0)
		crest_wash = top_y(wash.x + 8.0)
	for arg in OS.get_cmdline_user_args():
		if arg.begins_with("--x="):   # per le prove: parte da quella x
			cp_x = float(arg.substr(4))
		elif arg.begins_with("--punteggi="):
			scores_path = arg.substr(11)
	from_menu = "--menu" in OS.get_cmdline_user_args()
	if from_menu and not demo:
		DisplayServer.window_set_mode(DisplayServer.WINDOW_MODE_FULLSCREEN)
	_input_map()
	_environment()
	_sky()
	_layers()
	_collision()
	if faro:
		_reflections()
		_lights()
		_lighthouse()
		_rain()
		_waves()
	else:
		lv = GiunglaScript.new()
		lv.main = self
		add_child(lv)
		lv.build()
	_actors()
	_camera()
	_audio()
	_shock_layer()
	hud = Node2D.new()
	hud.set_script(HudScript)
	hud.main = self
	var cl := CanvasLayer.new()
	cl.layer = 10
	add_child(cl)
	cl.add_child(hud)


# ---------------------------------------------------------------------------------------------------- costruzione

func _make_textures() -> void:
	var g := Gradient.new()
	g.set_color(0, Color(1, 1, 1, 1))
	g.set_color(1, Color(1, 1, 1, 0))
	var rt := GradientTexture2D.new()
	rt.gradient = g
	rt.fill = GradientTexture2D.FILL_RADIAL
	rt.fill_from = Vector2(0.5, 0.5)
	rt.fill_to = Vector2(1.0, 0.5)
	rt.width = 256
	rt.height = 256
	radial_tex = rt
	var im := Image.create(2, 2, false, Image.FORMAT_RGBA8)
	im.fill(Color(1, 1, 1, 1))
	dot_tex = ImageTexture.create_from_image(im)
	var st := Image.create(1, 6, false, Image.FORMAT_RGBA8)
	for y in 6:
		st.set_pixel(0, y, Color(1, 1, 1, 0.25 + 0.15 * y))
	streak_tex = ImageTexture.create_from_image(st)
	# il cono del faro: stretto vicino alla lanterna, largo e sfumato in lontananza
	var cw := 512
	var ch := 160
	var ci := Image.create(cw, ch, false, Image.FORMAT_RGBA8)
	for x in cw:
		var u := float(x) / cw
		var hw := 3.0 + x * 0.14
		var along := pow(1.0 - u, 0.7) * smoothstep(0.0, 0.03, u)
		for y in ch:
			var dy := float(y) - ch / 2.0
			var a := exp(-pow(dy / hw, 2.0) * 1.6) * along
			ci.set_pixel(x, y, Color(1, 1, 1, clampf(a, 0.0, 1.0)))
	cone_tex = ImageTexture.create_from_image(ci)


func _input_map() -> void:
	_action("left", [KEY_LEFT, KEY_A], [JOY_BUTTON_DPAD_LEFT], [[JOY_AXIS_LEFT_X, -1.0]])
	_action("right", [KEY_RIGHT, KEY_D], [JOY_BUTTON_DPAD_RIGHT], [[JOY_AXIS_LEFT_X, 1.0]])
	_action("up", [KEY_UP, KEY_W], [JOY_BUTTON_DPAD_UP], [[JOY_AXIS_LEFT_Y, -1.0]])
	_action("down", [KEY_DOWN, KEY_S], [JOY_BUTTON_DPAD_DOWN], [[JOY_AXIS_LEFT_Y, 1.0]])
	_action("jump", [KEY_Z, KEY_SPACE, KEY_K], [JOY_BUTTON_A], [])
	_action("fire", [KEY_X, KEY_J], [JOY_BUTTON_X, JOY_BUTTON_B, JOY_BUTTON_RIGHT_SHOULDER], [[JOY_AXIS_TRIGGER_RIGHT, 1.0]])
	_action("lock", [KEY_C, KEY_SHIFT], [JOY_BUTTON_LEFT_SHOULDER], [[JOY_AXIS_TRIGGER_LEFT, 1.0]])
	_action("pause", [KEY_P, KEY_ESCAPE], [JOY_BUTTON_START], [])
	_action("fullscreen", [KEY_F], [], [])


func _action(n: String, keys: Array, pads: Array, axes: Array) -> void:
	if not InputMap.has_action(n):
		InputMap.add_action(n, 0.35)
	for k in keys:
		var e := InputEventKey.new()
		e.physical_keycode = k
		InputMap.action_add_event(n, e)
	for b in pads:
		var j := InputEventJoypadButton.new()
		j.button_index = b
		InputMap.action_add_event(n, j)
	for a in axes:
		var m := InputEventJoypadMotion.new()
		m.axis = a[0]
		m.axis_value = a[1]
		InputMap.action_add_event(n, m)


func _environment() -> void:
	var env := Environment.new()
	env.background_mode = Environment.BG_CANVAS
	env.glow_enabled = true
	env.glow_intensity = 0.45
	env.glow_strength = 0.9
	env.glow_bloom = 0.0
	env.glow_hdr_threshold = 0.9 if faro else 1.35
	env.glow_blend_mode = Environment.GLOW_BLEND_MODE_ADDITIVE
	for i in 7:
		env.set_glow_level(i, i >= 1 and i <= 2)
	var we := WorldEnvironment.new()
	we.environment = env
	add_child(we)
	canvas_mod = CanvasModulate.new()
	canvas_mod.color = base_ambient
	add_child(canvas_mod)
	if not faro:
		return
	# la luna dietro le nuvole: una luce direzionale debole da sinistra in alto, per le normali delle superfici
	var moon := DirectionalLight2D.new()
	moon.color = Color(0.55, 0.65, 1.0)
	moon.energy = 0.8
	moon.height = 0.55
	moon.rotation = deg_to_rad(35)
	moon.range_item_cull_mask = 1 | 2
	add_child(moon)


func _sky() -> void:
	# il cielo segue la camera e non prende luce (resta il fondo dietro gli strati)
	var g := Gradient.new()
	g.set_color(0, Color(0.035, 0.04, 0.09) if faro else Color(0.5, 0.72, 0.76))
	g.set_color(1, Color(0.16, 0.17, 0.27) if faro else Color(0.86, 0.92, 0.8))
	var gt := GradientTexture2D.new()
	gt.gradient = g
	gt.fill_from = Vector2(0, 0)
	gt.fill_to = Vector2(0, 1)
	gt.width = 8
	gt.height = 64
	sky = Sprite2D.new()
	sky.texture = gt
	sky.centered = false
	sky.scale = Vector2(W / 8.0 + 2.0, H / 64.0 + 0.1)
	sky.z_index = -100
	var m := CanvasItemMaterial.new()
	m.light_mode = CanvasItemMaterial.LIGHT_MODE_UNSHADED
	sky.material = m
	add_child(sky)


func _layer_tex(n: String) -> CanvasTexture:
	var ct := CanvasTexture.new()
	ct.diffuse_texture = load("res://assets/livello/%s_%s_albedo.png" % [level_id, n])
	ct.normal_texture = load("res://assets/livello/%s_%s_normal.png" % [level_id, n])
	ct.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	return ct


func _layers() -> void:
	var z := {"far": -60, "mid": -40, "surface": 0, "fore": 50}
	for ly in L["layers"]:
		var n: String = ly["name"]
		var node := Node2D.new()
		node.z_index = z.get(n, 0)
		add_child(node)
		var s := Sprite2D.new()
		s.texture = _layer_tex(n)
		s.centered = false
		# gli sfondi prendono luce ma non ombre (il cono del faro non deve oscurare il cielo dietro un container)
		s.light_mask = 1 if n == "surface" else 2
		# la foschia dei piani lontani (pixelcore la aggiunge nel suo composito): piu' scuri e piu' blu
		if not faro:
			pass
		elif n == "far":
			s.self_modulate = Color(0.55, 0.6, 0.78)
		elif n == "mid":
			s.self_modulate = Color(0.62, 0.68, 0.84)
		node.add_child(s)
		var e := Sprite2D.new()
		e.texture = load("res://assets/livello/%s_%s_emissive.png" % [level_id, n])
		e.centered = false
		e.material = Atlas.emis_mat
		e.self_modulate = Color(2.4, 2.4, 2.4) if n == "surface" else Color(1.6, 1.6, 1.6)
		node.add_child(e)
		plx.append({"node": node, "p": float(ly["parallax"][0]), "q": float(ly["parallax"][1])})


func solid(x: float, y: float) -> bool:
	var c := int(floor(x / 8.0))
	var r := int(floor(y / 8.0))
	if c < 0 or c >= cols or r < 0:
		return false
	if r >= rows:
		return true
	return String(grid[r])[c] == "#"


## la superficie su cui si sta a quella x (prima cella piena dall'alto); -1 nel vuoto
func top_y(x: float) -> float:
	var c := int(floor(x / 8.0))
	if c < 0 or c >= cols:
		return -1.0
	for r in rows:
		if String(grid[r])[c] == "#":
			return r * 8.0
	return -1.0


func _collision() -> void:
	var body := StaticBody2D.new()
	body.collision_layer = 1
	body.collision_mask = 0
	add_child(body)
	# rettangoli: corse orizzontali di '#', poi fuse in verticale quando la corsa sotto e' identica
	var open := {}
	var rects: Array = []
	for r in rows:
		var row: String = grid[r]
		var runs := {}
		var c := 0
		while c < cols:
			if row[c] != "#":
				c += 1
				continue
			var e := c
			while e < cols and row[e] == "#":
				e += 1
			runs[Vector2i(c, e)] = true
			c = e
		var next_open := {}
		for k in runs:
			if open.has(k):
				var rc: Rect2i = open[k]
				rc.size.y += 1
				next_open[k] = rc
			else:
				next_open[k] = Rect2i(k.x, r, k.y - k.x, 1)
		for k in open:
			if not next_open.has(k):
				rects.append(open[k])
		open = next_open
	for k in open:
		rects.append(open[k])
	var occ_root := Node2D.new()
	add_child(occ_root)
	for rc: Rect2i in rects:
		var cs := CollisionShape2D.new()
		var sh := RectangleShape2D.new()
		sh.size = Vector2(rc.size.x * 8, rc.size.y * 8)
		cs.shape = sh
		cs.position = Vector2(rc.position.x * 8 + rc.size.x * 4, rc.position.y * 8 + rc.size.y * 4)
		body.add_child(cs)
		# l'ombra: la sagoma rientra di 3 px in cima, cosi' la cresta resta illuminata
		var o := LightOccluder2D.new()
		var op := OccluderPolygon2D.new()
		var x0: float = rc.position.x * 8.0
		var y0: float = rc.position.y * 8.0 + 3.0
		var x1: float = (rc.position.x + rc.size.x) * 8.0
		var y1: float = (rc.position.y + rc.size.y) * 8.0
		op.polygon = PackedVector2Array([Vector2(x0, y0), Vector2(x1, y0), Vector2(x1, y1), Vector2(x0, y1)])
		o.occluder = op
		o.sdf_collision = false
		occ_root.add_child(o)
		# la stessa sagoma piena, senza ombre: serve solo alla pioggia per sapere dove si infrange
		var so := LightOccluder2D.new()
		var sp := OccluderPolygon2D.new()
		sp.polygon = PackedVector2Array([Vector2(x0, y0 - 3.0), Vector2(x1, y0 - 3.0), Vector2(x1, y1), Vector2(x0, y1)])
		so.occluder = sp
		so.occluder_light_mask = 0
		occ_root.add_child(so)
	# le passerelle: si attraversano da sotto
	var cw := StaticBody2D.new()
	cw.collision_layer = 1
	add_child(cw)
	for wk in L["catwalks"]:
		var cs := CollisionShape2D.new()
		var sh := RectangleShape2D.new()
		sh.size = Vector2(float(wk[1]) * 8.0, 4.0)
		cs.shape = sh
		cs.one_way_collision = true
		cs.position = Vector2(float(wk[0]) * 8.0 + float(wk[1]) * 4.0, float(wk[2]) * 8.0 + 2.0)
		cw.add_child(cs)
	# i bordi del mondo
	var edge := StaticBody2D.new()
	add_child(edge)
	for x in [-4.0, world_w + 4.0]:
		var cs := CollisionShape2D.new()
		var sh := RectangleShape2D.new()
		sh.size = Vector2(8, world_h * 2)
		cs.shape = sh
		cs.position = Vector2(x, world_h / 2.0)
		edge.add_child(cs)


func _point(pos: Vector2, color: Color, scale_: float, energy: float, height := 24.0) -> PointLight2D:
	var l := PointLight2D.new()
	l.texture = radial_tex
	l.position = pos
	l.color = color
	l.texture_scale = scale_
	l.energy = energy
	l.height = height
	add_child(l)
	return l


func _lights() -> void:
	for nl in L["navLights"]:
		var c := Color(1.0, 0.25, 0.2) if nl[2] == "red" else Color(0.3, 1.0, 0.5)
		var l := _point(Vector2(nl[0], nl[1]), c, 0.35, 1.2, 18)
		nav_lights.append(l)
	# i lampioni al sodio: luce calda con ombre (l'eroina e i soldati ci proiettano la sagoma)
	for pp in L["posts"]:
		var l := _point(Vector2(pp[0], pp[1]), Color(1.0, 0.62, 0.3), 0.75, 1.5, 34)
		l.shadow_enabled = true
		l.shadow_filter = Light2D.SHADOW_FILTER_PCF5
		l.shadow_item_cull_mask = 1
		l.range_item_cull_mask = 1 | 2
	var tw: Dictionary = L["tower"]
	_point(Vector2(tw["cx"], tw["base"] - 12.0), Color(1.0, 0.75, 0.45), 0.45, 1.0, 18)   # la porta


func _lighthouse() -> void:
	var tw: Dictionary = L["tower"]
	var lp := Vector2(tw["lantern"][0], tw["lantern"][1])
	lantern_light = _point(lp, Color(1.0, 0.85, 0.55), 1.1, 1.1, 40)
	beam_pivot = Node2D.new()
	beam_pivot.position = lp
	beam_pivot.z_index = 30
	add_child(beam_pivot)
	beam_light = PointLight2D.new()
	beam_light.texture = cone_tex
	beam_light.offset = Vector2(256, 0)
	beam_light.texture_scale = 1.0
	beam_light.color = Color(1.0, 0.93, 0.78)
	beam_light.energy = 1.8
	beam_light.height = 60
	beam_light.shadow_enabled = true
	beam_light.shadow_filter = Light2D.SHADOW_FILTER_PCF5
	beam_light.shadow_filter_smooth = 1.5
	beam_light.shadow_color = Color(0, 0, 0, 0.85)
	beam_light.range_item_cull_mask = 1 | 2
	beam_light.shadow_item_cull_mask = 1
	beam_pivot.add_child(beam_light)
	# il fascio visibile nella pioggia: lo stesso cono, sommato, senza luce
	beam_vol = Sprite2D.new()
	beam_vol.texture = cone_tex
	beam_vol.centered = false
	beam_vol.offset = Vector2(0, -80)
	beam_vol.material = Atlas.emis_mat
	beam_vol.self_modulate = Color(1.0, 0.92, 0.75, 0.16)
	beam_pivot.add_child(beam_vol)
	# il bagliore quando il fascio punta verso di noi
	halo = Sprite2D.new()
	halo.texture = radial_tex
	halo.position = lp
	halo.material = Atlas.emis_mat
	halo.self_modulate = Color(1.0, 0.9, 0.7, 0.0)
	halo.z_index = 31
	add_child(halo)


## i riflessi: una striscia sulla cresta di ogni tratto di diga (non sui container) e una sull'acqua di ogni breccia
func _reflections() -> void:
	var sh: Shader = load("res://shaders/riflesso.gdshader")
	var nz := FastNoiseLite.new()
	nz.noise_type = FastNoiseLite.TYPE_SIMPLEX_SMOOTH
	nz.frequency = 0.018
	nz.seed = 7
	var nt := NoiseTexture2D.new()
	nt.width = 512
	nt.height = 96
	nt.seamless = true
	nt.noise = nz
	var dike := ShaderMaterial.new()
	dike.shader = sh
	dike.set_shader_parameter("puddles", nt)
	dike.set_shader_parameter("depth_px", 7.0)
	var sea := ShaderMaterial.new()
	sea.shader = sh
	sea.set_shader_parameter("puddles", nt)
	sea.set_shader_parameter("depth_px", 22.0)
	sea.set_shader_parameter("base", 0.32)
	sea.set_shader_parameter("pool", 0.45)
	sea.set_shader_parameter("ripple", 2.0)
	var seg_top := {}
	for sg in L["def"]["segs"]:
		for cc in range(int(sg[0]), int(sg[0]) + int(sg[1])):
			seg_top[cc] = float(sg[2]) * 8.0
	var c := 0
	while c < cols:
		var ty := top_y(c * 8.0 + 4.0)
		if not seg_top.has(c) or ty != seg_top[c]:
			c += 1
			continue
		var e := c
		while e < cols and seg_top.has(e) and top_y(e * 8.0 + 4.0) == ty:
			e += 1
		_refl_strip(Rect2(c * 8.0, ty, (e - c) * 8.0, 7.0), dike)
		c = e
	for gp in L["gaps"]:
		var x0 := float(gp["x0"]) * 8.0
		var wy := float(gp["rl"]) * 8.0 + float(L["waterD"])
		_refl_strip(Rect2(x0, wy + 1.0, float(gp["w"]) * 8.0, 22.0), sea)


func _refl_strip(r: Rect2, mat: ShaderMaterial) -> void:
	var cr := ColorRect.new()
	cr.position = r.position
	cr.size = r.size
	cr.material = mat
	cr.mouse_filter = Control.MOUSE_FILTER_IGNORE
	cr.z_index = 35
	add_child(cr)


## l'onda d'urto: un ColorRect a tutto schermo sopra il mondo che legge lo schermo e lo deforma ad anello
func _shock_layer() -> void:
	var cl := CanvasLayer.new()
	cl.layer = 5
	add_child(cl)
	shock_mat = ShaderMaterial.new()
	shock_mat.shader = load("res://shaders/onda_urto.gdshader")
	shock_rect = ColorRect.new()
	shock_rect.size = Vector2(W, H)
	shock_rect.material = shock_mat
	shock_rect.mouse_filter = Control.MOUSE_FILTER_IGNORE
	shock_rect.visible = false
	cl.add_child(shock_rect)


func shockwave(pos: Vector2, big: bool) -> void:
	shocks.append({"pos": pos, "t": 0.0, "big": big})
	if shocks.size() > 6:
		shocks.pop_front()


func _shock_step(dt: float) -> void:
	var arr: Array = []
	var keep: Array = []
	var xf := get_viewport().get_canvas_transform()
	for s in shocks:
		s["t"] += dt
		var dur := 0.5 if s["big"] else 0.32
		var k: float = s["t"] / dur
		if k >= 1.0:
			continue
		keep.append(s)
		var sp: Vector2 = xf * (s["pos"] as Vector2)
		var rad := (70.0 if s["big"] else 32.0) * (1.0 - pow(1.0 - k, 2.2))
		var strength := (9.0 if s["big"] else 4.0) * pow(1.0 - k, 1.5)
		arr.append(Vector4(sp.x, sp.y, rad, strength))
	shocks = keep
	shock_rect.visible = arr.size() > 0
	while arr.size() < 6:
		arr.append(Vector4.ZERO)
	shock_mat.set_shader_parameter("waves", arr)
	shock_mat.set_shader_parameter("count", keep.size())


func _particles(amount: int, lifetime: float, tex: Texture2D) -> GPUParticles2D:
	var p := GPUParticles2D.new()
	p.amount = amount
	p.lifetime = lifetime
	p.texture = tex
	p.local_coords = false
	var m := ParticleProcessMaterial.new()
	p.process_material = m
	add_child(p)
	return p


func _rain() -> void:
	rain = _particles(480, 0.8, streak_tex)
	var m: ParticleProcessMaterial = rain.process_material
	m.emission_shape = ParticleProcessMaterial.EMISSION_SHAPE_BOX
	m.emission_box_extents = Vector3(330, 4, 0)
	m.direction = Vector3(-0.22, 1, 0)
	m.spread = 2.0
	m.initial_velocity_min = 380.0
	m.initial_velocity_max = 460.0
	m.gravity = Vector3(0, 0, 0)
	m.color = Color(0.75, 0.85, 1.0, 0.3)
	rain.z_index = 40
	rain.preprocess = 1.0
	rain.visibility_rect = Rect2(-400, -50, 800, 400)
	# le gocce si infrangono dove c'e' qualcosa (diga, container, casse, l'eroina, i soldati): Godot ricava la distanza
	# dai bordi (SDF) dalle stesse sagome che fanno ombra, e a ogni contatto lancia due schizzi
	m.collision_mode = ParticleProcessMaterial.COLLISION_HIDE_ON_CONTACT
	m.sub_emitter_mode = ParticleProcessMaterial.SUB_EMITTER_AT_COLLISION
	m.sub_emitter_amount_at_collision = 2
	rain.collision_base_size = 1.0
	rain_splash = _particles(900, 0.26, dot_tex)
	var sm: ParticleProcessMaterial = rain_splash.process_material
	sm.direction = Vector3(0.15, -1, 0)
	sm.spread = 55.0
	sm.initial_velocity_min = 35.0
	sm.initial_velocity_max = 85.0
	sm.gravity = Vector3(0, 420, 0)
	sm.scale_min = 0.5
	sm.scale_max = 0.5
	sm.color = Color(0.85, 0.92, 1.0, 0.6)
	# gli schizzi ricadono sulla stessa superficie (senza, scenderebbero dentro la pietra)
	sm.collision_mode = ParticleProcessMaterial.COLLISION_RIGID
	sm.collision_bounce = 0.15
	sm.collision_friction = 0.8
	rain_splash.collision_base_size = 0.5
	rain_splash.emitting = false
	rain_splash.z_index = 40
	rain_splash.visibility_rect = Rect2(-2000, -400, 4000, 800)
	rain.sub_emitter = rain.get_path_to(rain_splash)
	# la pioggia lontana, dietro la diga: piu' fine e piu' lenta, non tocca niente
	rain_far = _particles(300, 1.0, streak_tex)
	var fm: ParticleProcessMaterial = rain_far.process_material
	fm.emission_shape = ParticleProcessMaterial.EMISSION_SHAPE_BOX
	fm.emission_box_extents = Vector3(330, 4, 0)
	fm.direction = Vector3(-0.22, 1, 0)
	fm.spread = 2.0
	fm.initial_velocity_min = 260.0
	fm.initial_velocity_max = 320.0
	fm.gravity = Vector3(0, 0, 0)
	fm.scale_min = 0.6
	fm.scale_max = 0.6
	fm.color = Color(0.7, 0.8, 1.0, 0.16)
	rain_far.z_index = -30
	rain_far.preprocess = 1.0
	rain_far.visibility_rect = Rect2(-400, -50, 800, 400)


func _waves() -> void:
	# lo spruzzo dietro la cresta che annuncia l'onda, e l'acqua che scavalca il tratto basso
	spray = _particles(220, 1.1, dot_tex)
	var m: ParticleProcessMaterial = spray.process_material
	m.emission_shape = ParticleProcessMaterial.EMISSION_SHAPE_BOX
	m.emission_box_extents = Vector3((wash.y - wash.x) / 2.0, 2, 0)
	m.direction = Vector3(-0.3, -1, 0)
	m.spread = 25.0
	m.initial_velocity_min = 60.0
	m.initial_velocity_max = 170.0
	m.gravity = Vector3(0, 320, 0)
	m.scale_min = 0.5
	m.scale_max = 1.5
	m.color = Color(0.8, 0.92, 1.0, 0.85)
	spray.position = Vector2((wash.x + wash.y) / 2.0, crest_wash + 2.0)
	spray.emitting = false
	spray.z_index = 20
	wave_poly = Polygon2D.new()
	wave_poly.color = Color(0.35, 0.6, 0.66, 0.72)
	wave_poly.z_index = 21
	add_child(wave_poly)
	wave_foam = Line2D.new()
	wave_foam.width = 2.0
	wave_foam.default_color = Color(2.0, 2.2, 2.3, 0.95)
	wave_foam.material = Atlas.emis_mat
	wave_foam.z_index = 22
	add_child(wave_foam)


func _crate(pos: Vector2) -> RigidBody2D:
	var b := RigidBody2D.new()
	b.collision_layer = 2
	b.collision_mask = 1 | 2
	b.mass = 1.6
	b.position = pos
	var ph := PhysicsMaterial.new()
	ph.friction = 0.9
	ph.bounce = 0.05
	b.physics_material_override = ph
	var cs := CollisionShape2D.new()
	var sh := RectangleShape2D.new()
	sh.size = Vector2(14, 14)
	cs.shape = sh
	b.add_child(cs)
	var s := Sprite2D.new()
	var ct := CanvasTexture.new()
	ct.diffuse_texture = load("res://assets/sprites/cassa_albedo.png")
	ct.normal_texture = load("res://assets/sprites/cassa_normal.png")
	s.texture = ct
	b.add_child(s)
	var o := LightOccluder2D.new()
	var op := OccluderPolygon2D.new()
	op.polygon = PackedVector2Array([Vector2(-6, -6), Vector2(6, -6), Vector2(6, 6), Vector2(-6, 6)])
	o.occluder = op
	b.add_child(o)
	b.z_index = 8
	add_child(b)
	crates.append(b)
	return b


func _actors() -> void:
	var d: Dictionary = L["def"]
	for tp in d["troopers"]:
		var t := Node2D.new()
		t.set_script(TrooperScript)
		t.main = self
		t.x0 = float(tp[0])
		t.x1 = float(tp[1])
		t.position = Vector2((t.x0 + t.x1) / 2.0, top_y((t.x0 + t.x1) / 2.0))
		add_child(t)
		troopers.append(t)
	for dp in d["drones"]:
		var dr := Node2D.new()
		dr.set_script(DroneScript)
		dr.main = self
		dr.base = Vector2(float(dp[0]), float(dp[1]))
		dr.position = dr.base
		add_child(dr)
		drones.append(dr)
	for cr in d["crates"]:
		var x := float(cr[0])
		var gy := top_y(x)
		for k in int(cr[1]):
			_crate(Vector2(x + (k % 2) * 3.0, gy - 7.0 - k * 14.0))
	for hp in d["hearts"]:
		_heart(Vector2(float(hp[0]) * 8.0 + 4.0, float(hp[1]) * 8.0 - 8.0), true)
	hero = CharacterBody2D.new()
	hero.set_script(HeroScript)
	hero.main = self
	add_child(hero)
	hero.reset_at(Vector2(cp_x, top_y(cp_x)))


func _heart(pos: Vector2, fixed: bool) -> void:
	var s := Sprite2D.new()
	s.texture = load("res://assets/sprites/cuore.png")
	s.material = Atlas.emis_mat
	s.self_modulate = Color(1.8, 1.8, 1.8)
	s.position = pos
	s.z_index = 12
	add_child(s)
	var l := PointLight2D.new()
	l.texture = radial_tex
	l.texture_scale = 0.18
	l.color = Color(1.0, 0.3, 0.25)
	l.energy = 0.9
	s.add_child(l)
	items.append({"node": s, "base": pos, "t": 0.0, "fixed": fixed, "vy": 0.0})


func _camera() -> void:
	cam = Camera2D.new()
	cam.limit_left = 0
	cam.limit_right = int(world_w)
	cam.limit_top = 0
	cam.limit_bottom = int(world_h)
	add_child(cam)
	cam.make_current()
	cam.position = Vector2(W / 2.0, world_h / 2.0)


func _audio() -> void:
	for i in 14:
		var p := AudioStreamPlayer.new()
		add_child(p)
		players.append(p)
	for a in ([["storm", -10.0], ["rain_harbor", -12.0], ["music", -16.0]] if faro else [["music", -16.0]]):
		var s: AudioStreamMP3 = load("res://assets/audio/%s.mp3" % a[0])
		s.loop = true
		var p := AudioStreamPlayer.new()
		p.stream = s
		p.volume_db = a[1]
		add_child(p)
		p.play()


# ---------------------------------------------------------------------------------------------------- servizi

func play(n: String, pos := Vector2.INF, db := 0.0) -> void:
	if not streams.has(n):
		var path := "res://assets/audio/%s_1.mp3" % n
		if not ResourceLoader.exists(path):
			path = "res://assets/audio/%s.mp3" % n
		if not ResourceLoader.exists(path):
			return
		streams[n] = load(path)
	var vol := db
	if pos != Vector2.INF and cam:
		var d := absf(pos.x - cam.get_screen_center_position().x)
		vol -= clampf((d - 160.0) / 20.0, 0.0, 30.0)
	for p in players:
		if not p.playing:
			p.stream = streams[n]
			p.volume_db = vol
			p.pitch_scale = randf_range(0.94, 1.06)
			p.play()
			return


func rumble(weak: float, strong: float, ms: int) -> void:
	for id in Input.get_connected_joypads():
		Input.start_joy_vibration(id, weak, strong, ms / 1000.0)


func spawn_bullet(pos: Vector2, vel: Vector2, mine: bool) -> void:
	var s := Sprite2D.new()
	s.texture = dot_tex
	s.material = Atlas.emis_mat
	s.position = pos
	s.rotation = vel.angle()
	s.z_index = 25
	if mine:
		s.scale = Vector2(3.0, 0.6)
		s.self_modulate = Color(0.9, 1.9, 2.1)
	else:
		s.scale = Vector2(1.6, 1.0)
		s.self_modulate = Color(2.0, 0.7, 0.5)
	add_child(s)
	var l := PointLight2D.new()
	l.texture = radial_tex
	l.texture_scale = 0.16 if mine else 0.12
	l.color = Color(0.45, 0.95, 1.0) if mine else Color(1.0, 0.35, 0.2)
	l.energy = 1.2
	l.height = 10
	s.add_child(l)
	bullets.append({"node": s, "vel": vel, "mine": mine, "t": 0.0})


func explode(pos: Vector2, big: bool) -> void:
	var p := _particles(40 if big else 16, 0.6, dot_tex)
	var m: ParticleProcessMaterial = p.process_material
	m.direction = Vector3(0, -1, 0)
	m.spread = 180.0
	m.initial_velocity_min = 40.0
	m.initial_velocity_max = 160.0 if big else 90.0
	m.gravity = Vector3(0, 260, 0)
	var cr := Gradient.new()
	cr.set_color(0, Color(4.0, 2.6, 1.0, 1.0))
	cr.set_color(1, Color(1.0, 0.2, 0.05, 0.0))
	var crt := GradientTexture1D.new()
	crt.gradient = cr
	m.color_ramp = crt
	p.material = Atlas.emis_mat
	p.one_shot = true
	p.explosiveness = 1.0
	p.position = pos
	p.z_index = 26
	p.emitting = true
	get_tree().create_timer(1.5).timeout.connect(p.queue_free)
	for k in (6 if big else 2):
		smoke_puff(pos + Vector2(randf_range(-6, 6), randf_range(-6, 6)))
	var l := _point(pos, Color(1.0, 0.65, 0.35), 0.9 if big else 0.5, 3.0, 30)
	var tw := create_tween()
	tw.tween_property(l, "energy", 0.0, 0.45)
	tw.tween_callback(l.queue_free)
	shake = maxf(shake, 5.0 if big else 2.0)
	if big:
		hitstop(0.06)
	shockwave(pos, big)
	play("explosion", pos)
	if big and hero and pos.distance_to(hero.position) < 120.0:
		rumble(0.6, 0.9, 260)
	for c in crates:
		if is_instance_valid(c) and c.position.distance_to(pos) < 50.0:
			c.apply_central_impulse((c.position - pos).normalized() * 90.0 + Vector2(0, -60))


## il punteggio nella classifica del gioco web (punteggi.json), con le ultime iniziali usate nel menu
func save_score() -> void:
	if scores_path == "":
		return
	var j := {"livelli": {}, "ultimo_nome": "ROS"}
	if FileAccess.file_exists(scores_path):
		var f := FileAccess.open(scores_path, FileAccess.READ)
		var parsed = JSON.parse_string(f.get_as_text())
		f.close()
		if parsed is Dictionary:
			j = parsed
	if not j.has("livelli"):
		j["livelli"] = {}
	var nome := String(j.get("ultimo_nome", "ROS"))
	var list: Array = j["livelli"].get(level_id, [])
	list.append({"nome": nome, "punti": score, "data": Time.get_datetime_string_from_system().substr(0, 16)})
	list.sort_custom(func(a, b): return int(a["punti"]) > int(b["punti"]))
	if list.size() > 10:
		list.resize(10)
	j["livelli"][level_id] = list
	var w := FileAccess.open(scores_path, FileAccess.WRITE)
	w.store_string(JSON.stringify(j, " "))
	w.close()


## un attimo di fermo sul colpo che conta (uccisioni, esplosioni grosse)
func hitstop(sec: float) -> void:
	stop_t = maxf(stop_t, sec)


## polvere ai piedi: salti, atterraggi, calci dal muro
func dust(pos: Vector2, n: int) -> void:
	var p := _particles(n, 0.5, dot_tex)
	var m: ParticleProcessMaterial = p.process_material
	m.direction = Vector3(0, -1, 0)
	m.spread = 80.0
	m.initial_velocity_min = 15.0
	m.initial_velocity_max = 40.0
	m.gravity = Vector3(0, 60, 0)
	m.scale_min = 1.0
	m.scale_max = 2.0
	m.color = Color(0.55, 0.55, 0.6, 0.6)
	p.one_shot = true
	p.explosiveness = 1.0
	p.position = pos
	p.z_index = 24
	p.emitting = true
	get_tree().create_timer(0.8).timeout.connect(p.queue_free)


func smoke_puff(pos: Vector2) -> void:
	var p := _particles(3, 1.2, dot_tex)
	var m: ParticleProcessMaterial = p.process_material
	m.direction = Vector3(0, -1, 0)
	m.spread = 30.0
	m.initial_velocity_min = 8.0
	m.initial_velocity_max = 20.0
	m.gravity = Vector3(-10, -12, 0)
	m.scale_min = 2.0
	m.scale_max = 4.0
	m.color = Color(0.35, 0.36, 0.4, 0.7)
	p.one_shot = true
	p.explosiveness = 0.8
	p.position = pos
	p.z_index = 24
	p.emitting = true
	get_tree().create_timer(1.6).timeout.connect(p.queue_free)


func splash(pos: Vector2) -> void:
	var p := _particles(30, 0.8, dot_tex)
	var m: ParticleProcessMaterial = p.process_material
	m.direction = Vector3(0, -1, 0)
	m.spread = 35.0
	m.initial_velocity_min = 50.0
	m.initial_velocity_max = 150.0
	m.gravity = Vector3(0, 400, 0)
	m.color = Color(0.8, 0.95, 1.0, 0.9)
	p.one_shot = true
	p.explosiveness = 1.0
	p.position = pos
	p.z_index = 26
	p.emitting = true
	get_tree().create_timer(1.2).timeout.connect(p.queue_free)
	play("splash", pos)


func drop_maybe(pos: Vector2) -> void:
	if randf() < 0.3:
		_heart(pos, false)


func water_y(x: float) -> float:
	for gp in L["gaps"]:
		var x0 := float(gp["x0"]) * 8.0
		var x1 := x0 + float(gp["w"]) * 8.0
		if x >= x0 and x <= x1:
			return float(gp.get("wy", float(gp["rl"]) * 8.0 + float(L["waterD"])))
	return INF


func enemies_left() -> int:
	var n := 0
	for t in troopers:
		if is_instance_valid(t) and not t.dead:
			n += 1
	for d in drones:
		if is_instance_valid(d) and not d.dead:
			n += 1
	for e in extra:
		if is_instance_valid(e) and not e.dead:
			n += 1
	return n


func respawn() -> void:
	hero.reset_at(Vector2(cp_x, top_y(cp_x) - 1.0))


# ---------------------------------------------------------------------------------------------------- ciclo

func read_input() -> Dictionary:
	if demo:
		return _pilot()
	var ix := Input.get_axis("left", "right")
	var iy := Input.get_axis("up", "down")
	return {
		"x": float(signf(ix)) if absf(ix) > 0.35 else 0.0,
		"y": float(signf(iy)) if absf(iy) > 0.35 else 0.0,
		"jump_p": Input.is_action_just_pressed("jump"),
		"jump_h": Input.is_action_pressed("jump"),
		"fire": Input.is_action_pressed("fire"),
		"lock": Input.is_action_pressed("lock"),
	}


## il pilota della demo: avanti, salta i vuoti e gli ostacoli, spara a chi c'e', in ginocchio quando arriva l'onda
func _pilot() -> Dictionary:
	var r := {"x": 1.0, "y": 0.0, "jump_p": false, "jump_h": demo_jump_hold > 0.0, "fire": false, "lock": false}
	if won or hero.dying >= 0.0:
		r["x"] = 0.0
		return r
	var hx: float = hero.position.x
	var hy: float = hero.position.y
	var ground: bool = hero.is_on_floor()
	# nemici davanti: spara, e mira in alto ai droni
	var target = null
	var best := 230.0
	for e in troopers + drones + extra:
		if not is_instance_valid(e) or e.dead:
			continue
		var ep: Vector2 = e.position
		var dx := ep.x - hx
		if dx > -20.0 and dx < best:
			best = dx
			target = e
	if target != null:
		r["fire"] = true
		var is_drone: bool = target in drones
		if is_drone:
			var dxd: float = target.position.x - hx
			r["y"] = -1.0
			if absf(dxd) < 36.0:
				r["x"] = 0.0
		elif best < 140.0 and absf(target.position.y - hy) < 20.0 and _clear_line(hx, target.position.x, hy - 11.0):
			r["x"] = 0.0
			r["y"] = 1.0
	# i colpi dei soldati all'altezza del petto: in ginocchio
	for b in bullets:
		if b["mine"]:
			continue
		var bn: Sprite2D = b["node"]
		var bv: Vector2 = b["vel"]
		if absf(bv.y) < 1.0 and bn.position.y > hy - 30.0 and bn.position.y < hy - 12.0 and absf(bn.position.x - hx) < 60.0 and signf(hx - bn.position.x) == signf(bv.x):
			r["y"] = 1.0
			r["x"] = 0.0
	# l'onda: fermarsi in ginocchio nel tratto basso
	if faro and wave_warn and hx > wash.x - 20.0 and hx < wash.y + 10.0 and ground:
		r["x"] = 0.0
		r["y"] = 1.0
		r["fire"] = false
	# vuoti e gradini davanti: salta
	if ground and r["x"] > 0.0 and r["y"] == 0.0:
		var ahead := hx + 22.0
		var gy := top_y(ahead)
		if gy < 0.0 or gy < hy - 4.0 or water_y(hx + 30.0) < INF:
			r["jump_p"] = true
			demo_jump_hold = 0.35
		for c in crates:
			if is_instance_valid(c) and c.position.x - hx > 4.0 and c.position.x - hx < 24.0 and absf(c.position.y - (hy - 7.0)) < 10.0:
				r["jump_p"] = true
				demo_jump_hold = 0.3
	if lv:
		r = lv.pilot(r)
	if r["jump_p"]:
		r["jump_h"] = true
	return r


## niente muri fra due x a quell'altezza (il pilota non spara contro un container)
func _clear_line(xa: float, xb: float, y: float) -> bool:
	var x := minf(xa, xb)
	while x < maxf(xa, xb):
		if solid(x, y):
			return false
		x += 4.0
	return true


func _physics_process(dt: float) -> void:
	if Input.is_action_just_pressed("fullscreen"):
		var full := DisplayServer.window_get_mode() == DisplayServer.WINDOW_MODE_FULLSCREEN
		DisplayServer.window_set_mode(DisplayServer.WINDOW_MODE_WINDOWED if full else DisplayServer.WINDOW_MODE_FULLSCREEN)
	if Input.is_action_just_pressed("pause"):
		paused = not paused
	if paused:
		if Input.is_action_just_pressed("jump"):
			paused = false
		elif from_menu and Input.is_action_just_pressed("fire"):
			get_tree().quit()
		return
	# fermo d'impatto: il mondo si ferma un attimo, solo la scossa continua (vedi _process)
	if stop_t > 0.0:
		stop_t -= dt
		return
	time += dt
	if boom and fmod(time, 1.2) < dt:
		explode(hero.position + Vector2(hero.facing * 70.0, -40.0), true)
	title_t -= dt
	msg_t -= dt
	demo_jump_hold = maxf(0.0, demo_jump_hold - dt)
	last_inp = read_input()
	hero.step(dt, last_inp)
	if lv:
		lv.physics(dt, last_inp)
	# caduta in mare
	if hero.dying < 0.0 and hero.position.y > water_y(hero.position.x) + 2.0:
		hero.sink()
	if hero.position.y > world_h + 30.0 and hero.dying < 0.0:
		hero.sink()
	# punti di ripartenza
	for c in checkpoints:
		if hero.position.x > float(c) + 10.0 and float(c) > cp_x and hero.is_on_floor():
			cp_x = float(c)
	for t in troopers:
		if is_instance_valid(t):
			t.step(dt, hero)
	for d in drones:
		if is_instance_valid(d):
			d.step(dt, hero)
	for e in extra:
		if is_instance_valid(e):
			e.step(dt, hero)
	_bullets(dt)
	_items(dt)
	_crates_step()
	if faro:
		_wave_step(dt)
	# traguardo: la porta del faro, o quella del tempio
	var goal_x: float = float(L["tower"]["cx"]) if faro else float(L["goal"]["x"])
	if not won and hero.position.x > goal_x - 8.0 and hero.dying < 0.0 and (lv == null or lv.boss == null or lv.boss.goal_open()):
		won = true
		play("win")
		msg = ""
	if won:
		won_t += dt
		var go := won_t > 4.0 if demo else (won_t > 3.0 and (Input.is_action_just_pressed("jump") or Input.is_action_just_pressed("fire") or Input.is_action_just_pressed("pause")))
		if from_menu and not score_saved and go:
			score_saved = true
			save_score()
			get_tree().quit()
	if demo and int(time * 60.0) % 60 == 0:
		var bs := ""
		if lv and lv.boss and lv.boss.st != "wait":
			var bb = lv.boss
			bs = " boss=%s:%d:%d/%d/%d:%s" % [bb.st, bb.phase, bb.fists[0]["part"].hp, bb.fists[1]["part"].hp, bb.eye.hp, bb.eye_mode]
		print("demo t=%d x=%d hp=%d cp=%d won=%s%s" % [int(time), int(hero.position.x), hero.hp, int(cp_x), str(won), bs])


func _bullets(dt: float) -> void:
	var space := get_world_2d().direct_space_state
	for i in range(bullets.size() - 1, -1, -1):
		var b: Dictionary = bullets[i]
		var n: Sprite2D = b["node"]
		var v: Vector2 = b["vel"]
		var from := n.position
		var to := from + v * dt
		# al primo passo un colpo dell'eroina guarda anche dietro la bocca: un nemico a bruciapelo sta fra lei e la canna
		var hit_from := from - v.normalized() * 20.0 if (b["mine"] and b["t"] == 0.0) else from
		b["t"] += dt
		var kill := false
		if b["t"] > 1.6 or to.x < 0.0 or to.x > world_w or to.y < -20.0 or to.y > world_h:
			kill = true
		elif solid(to.x, to.y):
			kill = true
			_sparks(to)
		else:
			# le casse: un colpo le spinge
			var q := PhysicsRayQueryParameters2D.create(from, to, 2)
			var hit := space.intersect_ray(q)
			if hit:
				var body = hit["collider"]
				if body is RigidBody2D:
					body.apply_impulse(v.normalized() * 28.0, hit["position"] - body.global_position)
				kill = true
				_sparks(hit["position"])
			elif b["mine"]:
				for e in troopers + drones + extra:
					if is_instance_valid(e) and not e.dead and _seg_rect(hit_from, to, e.hurt_rect()):
						e.hit(v)
						kill = true
						_sparks(to)
						break
				# la pietra del boss: il colpo si spegne in scintille
				if not kill and lv and lv.boss and lv.boss.shield(to):
					kill = true
					_sparks(to)
			elif hero.dying < 0.0 and _seg_rect(from, to, hero.hurt_rect()):
				if demo and hero.inv <= 0.0:
					print("  proiettile %s v=%s su %s kneel=%s" % [str(from), str(v), str(hero.hurt_rect()), str(hero.kneel)])
				hero.hit(from.x)
				kill = true
		n.position = to
		if kill:
			n.queue_free()
			bullets.remove_at(i)


func _seg_rect(a: Vector2, b: Vector2, r: Rect2) -> bool:
	for k in 4:
		if r.has_point(a.lerp(b, k / 3.0)):
			return true
	return false


func _sparks(pos: Vector2) -> void:
	var p := _particles(6, 0.3, dot_tex)
	var m: ParticleProcessMaterial = p.process_material
	m.spread = 180.0
	m.initial_velocity_min = 30.0
	m.initial_velocity_max = 90.0
	m.gravity = Vector3(0, 300, 0)
	m.scale_min = 0.5
	m.scale_max = 0.5
	m.color = Color(3.0, 2.4, 1.4)
	p.material = Atlas.emis_mat
	p.one_shot = true
	p.explosiveness = 1.0
	p.position = pos
	p.z_index = 26
	p.emitting = true
	get_tree().create_timer(0.6).timeout.connect(p.queue_free)


func _items(dt: float) -> void:
	for i in range(items.size() - 1, -1, -1):
		var it: Dictionary = items[i]
		var n: Sprite2D = it["node"]
		it["t"] += dt
		if it["fixed"]:
			n.position = it["base"] + Vector2(0, sin(it["t"] * 3.0) * 1.5)
		else:
			it["vy"] = minf(260.0, it["vy"] + 520.0 * dt)
			var ny: float = n.position.y + it["vy"] * dt
			var gy := top_y(n.position.x)
			if gy > 0.0 and ny + 3.0 > gy:
				ny = gy - 3.0
				it["vy"] = 0.0
			n.position.y = ny
			if it["t"] > 10.0 and int(it["t"] * 10.0) % 2 == 0:
				n.visible = false
			else:
				n.visible = true
			if it["t"] > 12.0 or n.position.y > world_h:
				n.queue_free()
				items.remove_at(i)
				continue
		if hero.dying < 0.0 and n.position.distance_to(hero.position + Vector2(0, -14)) < 14.0:
			if hero.hp < 5:
				hero.hp += 1
				msg = "+1 VITA"
			else:
				score += 100
				msg = "+100"
			msg_t = 1.6
			play("pickup_heart", n.position)
			n.queue_free()
			items.remove_at(i)


func _crates_step() -> void:
	for i in range(crates.size() - 1, -1, -1):
		var c: RigidBody2D = crates[i]
		if not is_instance_valid(c):
			crates.remove_at(i)
			continue
		if c.position.y > water_y(c.position.x) + 4.0 or c.position.y > world_h + 20.0:
			splash(c.position)
			score += 10
			c.queue_free()
			crates.remove_at(i)


## l'onda: ogni 7,5 s; 1,2 s di spruzzo che la annuncia, poi l'acqua scavalca il tratto basso da destra a sinistra
func _wave_step(dt: float) -> void:
	wave_t += dt
	var ph := fmod(wave_t, WAVE_PERIOD)
	var warn_at := WAVE_PERIOD - 2.0
	var hit_at := WAVE_PERIOD - 0.8
	wave_warn = ph > warn_at and ph < hit_at + 0.3
	spray.emitting = ph > warn_at and ph < hit_at + 0.2
	if ph < dt:
		wave_hit_done = false
	if ph > warn_at and ph - dt <= warn_at:
		play("splash", spray.position, -6.0)
	# la sagoma dell'acqua: un fronte che corre da destra a sinistra, alto fino a 16 px sopra la cresta
	var pts := PackedVector2Array()
	var foam := PackedVector2Array()
	var k := clampf((ph - hit_at) / 0.8, 0.0, 1.0)
	var rise := sin(k * PI) * 16.0
	var front := lerpf(wash.y + 10.0, wash.x - 30.0, clampf(k * 1.6, 0.0, 1.0))
	if k > 0.0 and k < 1.0:
		var n := 40
		for i in n + 1:
			var x := lerpf(wash.x - 30.0, wash.y + 10.0, float(i) / n)
			var h := 0.0
			if x > front:
				h = rise * clampf((x - front) / 30.0, 0.0, 1.0) * (0.8 + 0.2 * sin(x * 0.2 + time * 9.0))
			var y := crest_wash - h
			pts.append(Vector2(x, y))
			if h > 0.8:
				foam.append(Vector2(x, y))
		pts.append(Vector2(wash.y + 10.0, crest_wash + 3.0))
		pts.append(Vector2(wash.x - 30.0, crest_wash + 3.0))
		if not wave_hit_done:
			wave_hit_done = true
			play("crash", Vector2((wash.x + wash.y) / 2.0, crest_wash))
			shake = maxf(shake, 4.0)
		# spinge chi sta sulla cresta quando il fronte gli passa sopra
		if hero.dying < 0.0 and absf(hero.position.x - front) < 10.0 and hero.position.y > crest_wash - 30.0 and hero.position.x > wash.x - 20.0 and hero.position.x < wash.y + 10.0:
			hero.wave_push(-1.0)
		for c in crates:
			if is_instance_valid(c) and absf(c.position.x - front) < 12.0 and c.position.y > crest_wash - 40.0:
				c.apply_central_impulse(Vector2(-55.0, -45.0))
	wave_poly.polygon = pts
	wave_foam.points = foam


func _process(dt: float) -> void:
	if paused:
		return
	# camera: davanti all'eroina, con lo scossone delle esplosioni e delle onde
	var tx: float = hero.position.x + hero.facing * 40.0
	if lv and lv.boss and lv.boss.cam_lock.x > 0.0:   # l'arena del boss: la camera si ferma
		tx = lv.boss.cam_lock.x
	var cx := lerpf(cam.position.x, tx, 1.0 - exp(-dt * 4.0))
	cx = clampf(cx, W / 2.0, world_w - W / 2.0)
	cam.position = Vector2(cx, world_h / 2.0)
	shake = maxf(0.0, shake - dt * 14.0)
	cam.offset = Vector2(randf_range(-shake, shake), randf_range(-shake, shake)).round()
	var c := cam.get_screen_center_position()
	for ly in plx:
		var p: float = ly["p"]
		var q: float = ly["q"]
		var node: Node2D = ly["node"]
		node.position = Vector2((c.x - W / 2.0) * (1.0 - p), (c.y - H / 2.0) * (1.0 - q)).round()
	sky.position = (c - Vector2(W / 2.0, H / 2.0)).round() - Vector2(4, 4)
	if rain:
		rain.position = Vector2(c.x + 40.0, c.y - H / 2.0 - 20.0)
		rain_far.position = rain.position
	_shock_step(dt)
	if not faro:
		lv.frame(dt)
		return
	# il faro: il fascio gira attorno alla torre; visto di lato si allunga verso sinistra o destra e quando punta
	# verso di noi accende il bagliore
	var th := time * 0.75
	var co := cos(th)
	var si := sin(th)
	var dir := Vector2(signf(co), 0.16).normalized()
	beam_pivot.rotation = dir.angle()
	beam_pivot.scale = Vector2(maxf(absf(co), 0.06) * 2.2, 1.0 + 0.4 * absf(co))
	beam_light.energy = 0.6 + 1.6 * absf(co)
	beam_vol.self_modulate.a = 0.05 + 0.13 * absf(co)
	var face := 0.0
	if si > 0.0:
		face = clampf(1.0 - absf(co) / 0.35, 0.0, 1.0)
	halo.self_modulate.a = face * 0.9
	halo.scale = Vector2.ONE * (0.25 + 0.5 * face)
	lantern_light.energy = 1.0 + 2.5 * face
	# luci di navigazione a lampi
	for i in nav_lights.size():
		var l: PointLight2D = nav_lights[i]
		l.energy = 1.4 if fmod(time + i * 0.37, 2.0) < 0.5 else 0.15
	# lampi del temporale
	next_flash -= dt
	if next_flash <= 0.0:
		next_flash = randf_range(8.0, 15.0)
		flash_t = 0.35
		thunder_at = time + randf_range(0.4, 1.4)
	if flash_t > 0.0:
		flash_t -= dt
		var on := (flash_t > 0.25) or (flash_t > 0.05 and flash_t < 0.15)
		canvas_mod.color = Color(0.85, 0.88, 1.05) if on else base_ambient
		sky.self_modulate = Color(2.2, 2.2, 2.6) if on else Color.WHITE
	else:
		canvas_mod.color = base_ambient
		sky.self_modulate = Color.WHITE
	if thunder_at > 0.0 and time >= thunder_at:
		thunder_at = -1.0
		play("thunder", Vector2.INF, -4.0)
