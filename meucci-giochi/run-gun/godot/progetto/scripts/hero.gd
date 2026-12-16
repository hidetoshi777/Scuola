# L'eroina. Il movimento usa i numeri del controller di pixelcore (phys/mover.js): corsa 120, salto 285, gravita' 900
# dimezzata all'apice col salto tenuto, taglio 0,45 al rilascio, coyote e buffer 0,1 s. Le pose vengono dall'atlante.
extends CharacterBody2D

const Atlas = preload("res://scripts/atlas.gd")
const ScarfScript = preload("res://scripts/scarf.gd")

const RUN_MAX := 120.0
const ACCEL := 1000.0
const DECEL := 1400.0
const TURN := 1800.0
const AIR := 0.65
const GRAV := 900.0
const HALF_T := 40.0
const MAX_FALL := 300.0
const JUMP := 285.0
const CUT := 0.45
const COYOTE := 0.1
const BUFFER := 0.1
# giro del 14/12 (skill platformer-jump-feel): caduta piu' pesante solo a salto LASCIATO (chi tiene premuto fa
# l'arco di prima), angolo del soffitto e bordo corretti fino a 4 px, salto dal muro, schiacciamento dello sprite
const FALL_MULT := 1.5
const MAX_FALL_HEAVY := 370.0
const CORNER := 4
const LEDGE := 4
const WALL_REACH := 3.0
const WALL_KICK_X := 160.0
const WALL_KICK_Y := 265.0
const WALL_LOCK := 0.14
const WALL_SLIDE := 85.0

var main
var vis: Node2D
var spr: Sprite2D
var col: CollisionShape2D
var shape_stand := RectangleShape2D.new()
var shape_low := RectangleShape2D.new()
var flash: PointLight2D
var occ: LightOccluder2D
var scarf: Node2D

var facing := 1
var hp := 5
var inv := 0.0
var cool := 0.0
var coyote := 0.0
var buffer := 0.0
var cut_used := false
var run_phase := 0.0
var land_t := 0.0
var hurt_t := 0.0
var slide_t := 0.0
var push_t := 0.0
var kneel := false
var dying := -1.0
var sunk := false
var was_air := false
var peak_vy := 0.0
var wall_dir := 0
var wall_lock := 0.0
var lock_dir := 0
var squash := Vector2.ONE
var aim := Vector2(1, 0)
var aim_code := "F"
var frame_name := "hero_idle_F_0"
var t := 0.0
# aggrappata a una liana: la posizione la decide la liana (livelli/giungla.gd)
var hanging := false


func _ready() -> void:
	collision_layer = 4
	collision_mask = 1 | 2
	floor_snap_length = 4.0
	shape_stand.size = Vector2(10, 26)
	shape_low.size = Vector2(10, 14)
	col = CollisionShape2D.new()
	col.shape = shape_stand
	col.position = Vector2(0, -13)
	add_child(col)
	vis = Node2D.new()
	vis.z_index = 10
	add_child(vis)
	spr = Atlas.make_sprite(vis)
	flash = PointLight2D.new()
	flash.texture = main.radial_tex
	flash.texture_scale = 0.45
	flash.color = Color(0.55, 0.95, 1.0)
	flash.energy = 0.0
	flash.height = 20
	add_child(flash)
	# l'ombra dell'eroina nel fascio del faro
	occ = LightOccluder2D.new()
	var op := OccluderPolygon2D.new()
	op.polygon = PackedVector2Array([Vector2(-4, -28), Vector2(4, -28), Vector2(4, -2), Vector2(-4, -2)])
	occ.occluder = op
	add_child(occ)
	scarf = Node2D.new()
	scarf.set_script(ScarfScript)
	add_child(scarf)


func reset_at(p: Vector2) -> void:
	position = p
	velocity = Vector2.ZERO
	hp = 5
	inv = 1.5
	dying = -1.0
	sunk = false
	hanging = false
	visible = true
	kneel = false
	slide_t = 0.0
	push_t = 0.0
	hurt_t = 0.0
	facing = 1
	if scarf:
		scarf.placed = false


func hurt_rect() -> Rect2:
	var top := 30.0
	if kneel:
		top = 19.0
	elif slide_t > 0.0:
		top = 13.0
	return Rect2(position.x - 5, position.y - top, 10, top)


func hit(from_x: float) -> void:
	if inv > 0.0 or dying >= 0.0 or main.won:
		return
	if main.demo:
		print("  ferita a x=%d da x=%d" % [int(position.x), int(from_x)])
	hp -= 1
	inv = 1.2
	hurt_t = 0.22
	kneel = false
	slide_t = 0.0
	velocity = Vector2(signf(position.x - from_x) * 110.0, -110.0)
	main.play("hurt", position)
	scarf.whip(1.0)
	main.rumble(0.4, 0.8, 180)
	if hp <= 0:
		dying = 0.0
		velocity = Vector2(signf(position.x - from_x) * 90.0, -170.0)
		main.play("body_fall", position)


## spinta dell'onda: in ginocchio si resiste, in piedi si viene portati via
func wave_push(dir: float) -> void:
	if dying >= 0.0:
		return
	if kneel and is_on_floor():
		velocity.x += dir * 25.0
		main.rumble(0.3, 0.5, 200)
		scarf.whip(0.8)
		return
	velocity = Vector2(dir * 250.0, -150.0)
	push_t = 0.55
	slide_t = 0.0
	scarf.whip(1.6)
	main.rumble(0.8, 1.0, 350)


func sink() -> void:
	if sunk:
		return
	sunk = true
	dying = 0.6
	visible = false
	main.splash(position)


func step(dt: float, inp: Dictionary) -> void:
	t += dt
	inv = maxf(0.0, inv - dt)
	cool -= dt
	land_t = maxf(0.0, land_t - dt)
	hurt_t = maxf(0.0, hurt_t - dt)
	push_t = maxf(0.0, push_t - dt)
	flash.energy = maxf(0.0, flash.energy - dt * 18.0)
	if dying >= 0.0:
		dying += dt
		if not sunk:
			velocity.x = move_toward(velocity.x, 0.0, 200.0 * dt)
			velocity.y = minf(velocity.y + GRAV * dt, MAX_FALL)
			move_and_slide()
		_pose(inp)
		if dying > 1.6:
			main.respawn()
		return
	if hanging:
		if inp["x"] != 0.0:
			facing = int(signf(inp["x"]))
		aim = Vector2(facing, 0)
		aim_code = "F"
		was_air = true
		peak_vy = 0.0
		frame_name = "hero_apex_U_0"
		Atlas.set_frame(spr, frame_name)
		squash = squash.move_toward(Vector2.ONE, 1.75 * dt)
		vis.scale = Vector2(facing * squash.x, squash.y)
		vis.visible = inv <= 0.0 or int(inv * 20.0) % 2 == 0
		var nk := Atlas.neck(frame_name)
		nk.x *= facing
		scarf.step(dt, position + nk, velocity, facing)
		scarf.visible = vis.visible
		return
	var ix: float = inp["x"]
	var iy: float = inp["y"]
	var grounded := is_on_floor()
	coyote = COYOTE if grounded else maxf(0.0, coyote - dt)
	buffer = BUFFER if inp["jump_p"] else maxf(0.0, buffer - dt)
	var lock: bool = inp["lock"] and grounded
	# ginocchio e scivolata (giu' da fermi / giu' mentre si corre)
	if grounded and iy > 0.0 and slide_t <= 0.0 and push_t <= 0.0 and not kneel:
		if absf(velocity.x) > 70.0:
			slide_t = 0.4
			velocity.x = facing * 215.0
			main.play("slide", position)
		else:
			kneel = true
	if iy <= 0.0 or not grounded:
		kneel = false
	# orizzontale
	if slide_t > 0.0:
		slide_t -= dt
		velocity.x = move_toward(velocity.x, 0.0, 330.0 * dt)
		if slide_t <= 0.0 and iy > 0.0:
			kneel = true
	elif push_t > 0.0:
		velocity.x = move_toward(velocity.x, 0.0, 200.0 * dt)
	else:
		var target := 0.0 if (kneel or lock) else ix * RUN_MAX
		var rate := DECEL
		if target != 0.0:
			rate = ACCEL if (velocity.x == 0.0 or signf(target) == signf(velocity.x)) else TURN
		if not grounded:
			rate *= AIR
		velocity.x = move_toward(velocity.x, target, rate * dt)
		if ix != 0.0:
			facing = int(signf(ix))
	# muro vicino (in aria): per il salto dal muro e la scivolata
	wall_dir = 0
	if not grounded and push_t <= 0.0:
		if test_move(global_transform, Vector2(WALL_REACH, 0)):
			wall_dir = 1
		elif test_move(global_transform, Vector2(-WALL_REACH, 0)):
			wall_dir = -1
	wall_lock = maxf(0.0, wall_lock - dt)
	if wall_lock > 0.0 and signf(ix) == lock_dir:
		velocity.x = -lock_dir * WALL_KICK_X
	# salto
	if buffer > 0.0 and coyote <= 0.0 and wall_dir != 0 and push_t <= 0.0:
		velocity = Vector2(-wall_dir * WALL_KICK_X, -WALL_KICK_Y)
		facing = -wall_dir
		buffer = 0.0
		cut_used = false
		wall_lock = WALL_LOCK
		lock_dir = wall_dir
		squash = Vector2(0.7, 1.3)
		main.dust(position + Vector2(wall_dir * 5.0, -10.0), 5)
		main.play("jump", position)
		main.rumble(0.1, 0.3, 60)
	if buffer > 0.0 and coyote > 0.0 and push_t <= 0.0:
		velocity.y = -JUMP
		buffer = 0.0
		coyote = 0.0
		cut_used = false
		kneel = false
		slide_t = 0.0
		squash = Vector2(0.75, 1.3)
		main.dust(position, 3)
		main.play("jump", position)
	if not inp["jump_h"] and velocity.y < 0.0 and not cut_used:
		velocity.y *= CUT
		cut_used = true
	var g := GRAV
	var cap := MAX_FALL
	if inp["jump_h"] and absf(velocity.y) < HALF_T:
		g *= 0.5
	elif velocity.y > 0.0 and not grounded and not inp["jump_h"]:
		g *= FALL_MULT
		cap = MAX_FALL_HEAVY
	if iy > 0.0 and not grounded:
		cap = maxf(cap, 400.0)
	if wall_dir != 0 and signf(ix) == wall_dir and velocity.y > 0.0:
		cap = WALL_SLIDE
	velocity.y = minf(velocity.y + g * dt, cap) if velocity.y <= cap else maxf(cap, velocity.y - GRAV * 2.0 * dt)
	# corpo basso in ginocchio e in scivolata
	var low := kneel or slide_t > 0.0
	col.shape = shape_low if low else shape_stand
	col.position = Vector2(0, -7 if low else -13)
	if not grounded:
		peak_vy = maxf(peak_vy, velocity.y)
	_assists(dt, grounded)
	move_and_slide()
	for i in get_slide_collision_count():
		var c := get_slide_collision(i)
		var body := c.get_collider()
		if body is RigidBody2D:
			body.apply_central_impulse(-c.get_normal() * 6.0)
	var now_ground := is_on_floor()
	if now_ground and was_air:
		var k := clampf(peak_vy / 300.0, 0.0, 1.0)
		squash = Vector2(lerpf(1.0, 1.35, k), lerpf(1.0, 0.7, k))
		if peak_vy > 80.0:
			main.dust(position, 2 + int(k * 5.0))
		if peak_vy > 220.0:
			land_t = 0.1
			main.play("land", position)
			scarf.whip(0.6)
		peak_vy = 0.0
	was_air = not now_ground
	# mira
	var ax := 0
	var ay := 0
	if lock:
		ax = int(signf(ix))
		ay = int(signf(iy))
		if ay > 0:
			ay = 0
		if ax == 0 and ay == 0:
			ax = facing
		if ax != 0:
			facing = ax
	else:
		ax = facing
		if iy < 0.0:
			ay = -1
			ax = facing if ix != 0.0 else 0
		elif iy > 0.0 and not now_ground:
			ay = 1
			ax = facing if ix != 0.0 else 0
	if slide_t > 0.0 or kneel or push_t > 0.0:
		ax = facing
		ay = 0
	aim = Vector2(ax, ay).normalized()
	if ay == 0:
		aim_code = "F"
	elif ay < 0:
		aim_code = "UF" if ax != 0 else "U"
	else:
		aim_code = "DF" if ax != 0 else "D"
	_pose(inp)
	# sparo
	if inp["fire"] and cool <= 0.0 and not main.won and push_t <= 0.0:
		var m := Atlas.muzzle(frame_name)
		m.x *= facing
		main.spawn_bullet(position + m, aim * 340.0, true)
		cool = 0.12
		flash.position = m
		flash.energy = 2.4
		main.play("shot", position, -6.0)


## correzioni prima del movimento: in salita si scivola oltre l'angolo di un soffitto (1-4 px di lato), in aria
## contro un bordo con i piedi entro 4 px dalla cima si viene alzati sul bordo (mai da terra: sarebbe una rampa)
func _assists(dt: float, grounded: bool) -> void:
	var tr := global_transform
	if velocity.y < 0.0:
		var dy := Vector2(0, velocity.y * dt)
		if test_move(tr, dy):
			var dirs: Array = [1] if velocity.x > 0.0 else ([-1] if velocity.x < 0.0 else [1, -1])
			for i in range(1, CORNER + 1):
				var done := false
				for d in dirs:
					var off := Vector2(d * i, 0)
					if not test_move(tr, off) and not test_move(tr.translated(off), dy):
						position.x += d * i
						done = true
						break
				if done:
					break
	if not grounded and velocity.x != 0.0 and velocity.y >= -40.0:
		var dx := Vector2(signf(velocity.x) * maxf(1.0, absf(velocity.x * dt)), 0)
		if test_move(tr, dx):
			for i in range(1, LEDGE + 1):
				var up := Vector2(0, -i)
				if not test_move(tr, up) and not test_move(tr.translated(up), dx):
					position.y -= i
					break


func _pose(inp: Dictionary) -> void:
	var n := "hero_idle_F_0"
	var grounded := is_on_floor()
	if dying >= 0.0:
		n = "hero_die_X_0" if dying < 0.3 else ("hero_die_X_1" if dying < 0.7 else "hero_die_X_2")
	elif hurt_t > 0.0 or push_t > 0.0:
		n = "hero_hurt_F_0"
	elif slide_t > 0.0:
		n = "hero_slide_F_0"
	elif kneel:
		n = "hero_kneel_F_0"
	elif not grounded:
		var st := "rise" if velocity.y < -60.0 else ("apex" if velocity.y < 60.0 else "fall")
		n = "hero_%s_%s_0" % [st, aim_code]
	elif land_t > 0.0 and aim_code == "F":
		n = "hero_land_F_0"
	elif absf(velocity.x) > 12.0:
		run_phase += absf(velocity.x) * get_physics_process_delta_time() / 44.0
		var code := "UF" if aim_code != "F" else "F"
		n = "hero_run_%s_%d" % [code, int(run_phase * 8.0) % 8]
	else:
		if aim_code == "F":
			n = "hero_idle_F_%d" % (int(t * 1.4) % 2)
		else:
			n = "hero_idle_%s_0" % ("U" if aim_code == "U" else "UF")
	frame_name = n
	Atlas.set_frame(spr, n)
	var dt_ := get_physics_process_delta_time()
	squash = squash.move_toward(Vector2.ONE, 1.75 * dt_)
	vis.scale = Vector2(facing * squash.x, squash.y)
	vis.visible = inv <= 0.0 or dying >= 0.0 or int(inv * 20.0) % 2 == 0
	var nk := Atlas.neck(n)
	nk.x *= facing
	scarf.step(get_physics_process_delta_time(), position + nk, velocity, facing)
	scarf.visible = vis.visible and not sunk
