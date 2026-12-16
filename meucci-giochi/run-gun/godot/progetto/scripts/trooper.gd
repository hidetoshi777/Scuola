# Il soldato: pattuglia un tratto di diga; se vede l'eroina si ferma, si gira e spara colpi orizzontali all'altezza
# del petto (in ginocchio passano sopra). Tre colpi lo abbattono: sussulto, in ginocchio, a faccia in giu'.
extends Node2D

const Atlas = preload("res://scripts/atlas.gd")

var main
var x0 := 0.0
var x1 := 0.0
var dir := 1
var hp := 3
var cd := 1.0
var shooting := 0.0
var stride := 0.0
var flinch := 0.0
var flash := 0.0
var dead := false
var die_t := 0.0
var spr: Sprite2D
var vis: Node2D
var occ: LightOccluder2D


func _ready() -> void:
	vis = Node2D.new()
	vis.z_index = 9
	add_child(vis)
	spr = Atlas.make_sprite(vis)
	occ = LightOccluder2D.new()
	var op := OccluderPolygon2D.new()
	op.polygon = PackedVector2Array([Vector2(-5, -27), Vector2(5, -27), Vector2(5, -2), Vector2(-5, -2)])
	occ.occluder = op
	add_child(occ)
	cd = randf_range(0.6, 1.4)


func hurt_rect() -> Rect2:
	return Rect2(position.x - 6, position.y - 30, 12, 30)


func hit(_dir: Vector2) -> void:
	if dead:
		return
	hp -= 1
	flinch = 0.12
	flash = 0.08
	position.x = clampf(position.x + signf(_dir.x) * 3.0, x0 - 6.0, x1 + 6.0)
	main.play("hit_metal", position, -8.0)
	main.shake = maxf(main.shake, 1.0)
	if hp <= 0:
		main.hitstop(0.05)
		main.shake = maxf(main.shake, 3.0)
		dead = true
		occ.visible = false
		main.score += 100
		main.play("body_fall", position)
		main.drop_maybe(position + Vector2(0, -10))


func step(dt: float, hero) -> void:
	flinch = maxf(0.0, flinch - dt)
	flash = maxf(0.0, flash - dt)
	vis.modulate = Color(2.6, 2.6, 2.6) if flash > 0.0 else Color.WHITE
	var n := "troop_stand_F_0"
	if dead:
		die_t += dt
		n = "troop_die_X_0" if die_t < 0.2 else ("troop_die_X_1" if die_t < 0.5 else "troop_die_X_2")
		if die_t < 0.3:
			position.x += -dir * 40.0 * dt
		visible = die_t < 1.8 or int(die_t * 10.0) % 2 == 0
		if die_t > 2.6:
			queue_free()
		Atlas.set_frame(spr, n)
		return
	var dx: float = hero.position.x - position.x
	var sees: bool = absf(dx) < 190.0 and absf(hero.position.y - position.y) < 40.0 and hero.dying < 0.0 and not main.won
	shooting = maxf(0.0, shooting - dt)
	if sees:
		dir = int(signf(dx)) if dx != 0.0 else dir
		cd -= dt
		if cd <= 0.0:
			var m := Atlas.muzzle("troop_stand_F_0")
			m.x *= dir
			main.spawn_bullet(position + m, Vector2(dir * 150.0, 0.0), false)
			main.play("enemy_shot", position, -6.0)
			shooting = 0.35
			cd = 1.5
	elif shooting <= 0.0:
		position.x += dir * 28.0 * dt
		if position.x < x0:
			position.x = x0
			dir = 1
		elif position.x > x1:
			position.x = x1
			dir = -1
		stride += 28.0 * dt / 24.0
	var gy: float = main.top_y(position.x)
	if gy > 0.0:
		position.y = gy
	if flinch > 0.0:
		n = "troop_hit_F_0"
	elif shooting > 0.0:
		n = "troop_shoot_F_0"
	elif sees:
		n = "troop_stand_F_0"
	else:
		n = "troop_walk_F_%d" % (int(stride * 8.0) % 8)
	Atlas.set_frame(spr, n)
	vis.scale.x = dir
