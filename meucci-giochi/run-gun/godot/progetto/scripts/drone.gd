# Il drone: ondeggia sul suo posto, segue l'eroina per un tratto e le spara colpi mirati; l'occhio rosso fa luce.
# Abbattuto cade fumando ed esplode dove tocca.
extends Node2D

const Atlas = preload("res://scripts/atlas.gd")

var main
var base := Vector2.ZERO
var hp := 3
var cd := 1.5
var t := 0.0
var dead := false
var vy := 0.0
var flash := 0.0
var kb := Vector2.ZERO
var look := 1
var spr: Sprite2D
var vis: Node2D
var eye: PointLight2D


func _ready() -> void:
	vis = Node2D.new()
	vis.z_index = 9
	add_child(vis)
	spr = Atlas.make_sprite(vis)
	eye = PointLight2D.new()
	eye.texture = main.radial_tex
	eye.texture_scale = 0.32
	eye.color = Color(1.0, 0.25, 0.18)
	eye.energy = 1.1
	eye.height = 12
	eye.position = Vector2(3, -21)
	add_child(eye)
	t = randf() * 10.0


## il centro dello scafo (la posa ha i piedi 20 px sotto)
func center() -> Vector2:
	return position + Vector2(0, -20)


func hurt_rect() -> Rect2:
	return Rect2(position.x - 12, position.y - 28, 24, 16)


func hit(_dir: Vector2) -> void:
	if dead:
		return
	hp -= 1
	flash = 0.08
	kb += _dir.normalized() * 70.0
	main.shake = maxf(main.shake, 1.0)
	main.play("hit_metal", position, -8.0)
	if hp <= 0:
		dead = true
		main.score += 150
		vy = -40.0
		main.drop_maybe(center())


func step(dt: float, hero) -> void:
	t += dt
	flash = maxf(0.0, flash - dt)
	vis.modulate = Color(2.6, 2.6, 2.6) if flash > 0.0 else Color.WHITE
	if kb != Vector2.ZERO:
		position.x += kb.x * dt
		base.y += kb.y * dt
		kb *= exp(-dt * 14.0)
		if kb.length() < 1.0:
			kb = Vector2.ZERO
	if dead:
		vy += 520.0 * dt
		position.y += vy * dt
		position.x += look * 30.0 * dt
		vis.rotation += dt * 5.0 * look
		eye.energy = 0.4 + 0.4 * sin(t * 40.0)
		if int(t * 30.0) % 3 == 0:
			main.smoke_puff(center())
		var gy: float = main.top_y(position.x)
		if (gy > 0.0 and position.y - 14.0 > gy) or position.y > main.world_h + 20:
			main.explode(center(), true)
			queue_free()
		Atlas.set_frame(spr, "drone_fly_X_%d" % (int(t * 30.0) % 4))
		return
	var d: Vector2 = hero.position + Vector2(0, -16) - center()
	if absf(d.x) < 240.0 and hero.dying < 0.0:
		var tx := clampf(hero.position.x, base.x - 70.0, base.x + 70.0)
		position.x = move_toward(position.x, tx, 38.0 * dt)
		look = int(signf(d.x)) if d.x != 0.0 else look
		if d.length() < 220.0 and not main.won:
			cd -= dt
			if cd <= 0.0:
				main.spawn_bullet(center() + Vector2(look * 4, 6), d.normalized() * 115.0, false)
				main.play("enemy_shot", position, -8.0)
				cd = 1.8
	position.y = base.y + sin(t * 2.0) * 5.0
	Atlas.set_frame(spr, "drone_fly_X_%d" % (int(t * 30.0) % 4))
	vis.scale.x = look
	eye.position = Vector2(3 * look, -21)
