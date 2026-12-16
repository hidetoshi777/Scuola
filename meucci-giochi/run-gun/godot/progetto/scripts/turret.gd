# La torretta nascosta nel muro delle rovine: da chiusa e' una lastra di pietra (i colpi rimbalzano). Quando l'eroina
# arriva davanti la lastra scivola su, l'occhio rosso si accende (avviso), poi tre colpi dritti all'altezza del petto
# (in ginocchio passano sopra) e resta aperta un attimo: solo allora si puo' colpire. Quattro colpi la fanno saltare.
extends Node2D

var main
var dir := -1            # verso in cui spara
var hp := 4
var dead := false
var state := 0            # 0 chiusa, 1 si apre, 2 avviso, 3 spara, 4 aperta, 5 si chiude
var st := 0.0
var cd := 0.6
var shots := 0
var open_k := 0.0         # 0 chiusa, 1 aperta
var flash := 0.0
var eye: PointLight2D
var eye_spr: Sprite2D


func _ready() -> void:
	z_index = 7
	eye = PointLight2D.new()
	eye.texture = main.radial_tex
	eye.texture_scale = 0.14
	eye.color = Color(1.0, 0.25, 0.15)
	eye.energy = 0.0
	eye.height = 8
	eye.position = Vector2(dir * -2.0, 0)
	add_child(eye)
	eye_spr = Sprite2D.new()
	eye_spr.texture = main.dot_tex
	eye_spr.material = preload("res://scripts/atlas.gd").emis_mat
	eye_spr.scale = Vector2(1.0, 1.0)
	eye_spr.position = Vector2(dir * -2.0 + 0.5, 0.5)
	eye_spr.self_modulate = Color(0, 0, 0, 0)
	add_child(eye_spr)


func hurt_rect() -> Rect2:
	if open_k < 0.6 or dead:
		return Rect2(position, Vector2.ZERO)
	return Rect2(position.x - 8.0, position.y - 10.0, 10.0, 20.0)


## colpita: aperta perde vita, chiusa fa solo scintille (la lastra regge)
func hit(_v: Vector2) -> void:
	if dead:
		return
	if open_k < 0.6:
		main.play("hit_metal", position, -10.0)
		return
	hp -= 1
	flash = 0.08
	main.play("hit_metal", position, -6.0)
	main.shake = maxf(main.shake, 1.0)
	if hp <= 0:
		dead = true
		main.score += 300
		main.hitstop(0.06)
		main.explode(position + Vector2(dir * 3.0, 0), true)
		main.drop_maybe(position + Vector2(dir * 10.0, 0))
		eye.energy = 0.0
		eye_spr.self_modulate = Color(0, 0, 0, 0)
		queue_redraw()


## la x della stessa riga: l'eroina e' davanti e abbastanza vicina?
func _sees(hero) -> bool:
	if hero.dying >= 0.0 or main.won:
		return false
	var dx: float = hero.position.x - position.x
	return signf(dx) == float(dir) and absf(dx) < 230.0 and absf(hero.position.y - 24.0 - position.y) < 60.0


func step(dt: float, hero) -> void:
	flash = maxf(0.0, flash - dt)
	if dead:
		return
	st += dt
	match state:
		0:
			open_k = maxf(0.0, open_k - dt * 4.0)
			cd -= dt
			if cd <= 0.0 and _sees(hero):
				state = 1
				st = 0.0
				main.play("hit_metal", position, -14.0)
		1:
			open_k = minf(1.0, st / 0.3)
			if st >= 0.3:
				state = 2
				st = 0.0
		2:
			# l'avviso: l'occhio si accende piano
			eye.energy = st / 0.6 * 1.6
			eye_spr.self_modulate = Color(2.0, 0.5, 0.3, st / 0.6)
			if st >= 0.6:
				state = 3
				st = 0.0
				shots = 0
		3:
			if st >= 0.18 * shots and shots < 3:
				main.spawn_bullet(position + Vector2(dir * 6.0, 0), Vector2(dir * 155.0, 0.0), false)
				main.play("enemy_shot", position, -6.0)
				shots += 1
			if shots >= 3 and st > 0.5:
				state = 4
				st = 0.0
		4:
			if st >= 1.0:
				state = 5
				st = 0.0
		5:
			open_k = maxf(0.0, 1.0 - st / 0.3)
			eye.energy = maxf(0.0, eye.energy - dt * 6.0)
			eye_spr.self_modulate.a = open_k
			if st >= 0.3:
				state = 0
				cd = 1.8
	queue_redraw()


func _draw() -> void:
	# la bocca nel muro (dietro la lastra), la canna, la lastra che scivola su
	var f := float(dir)
	var stone := Color(0.42, 0.4, 0.33)
	var dark := Color(0.06, 0.05, 0.04)
	if dead:
		draw_rect(Rect2(-3.0 if dir < 0 else -3.0, -7, 6, 14), dark)
		draw_rect(Rect2(-2, -8, 4, 2), Color(0.2, 0.18, 0.15))
		return
	draw_rect(Rect2(-3, -7, 6, 14), dark)
	var hit_c := Color(3, 3, 3) if flash > 0.0 else Color(0.25, 0.24, 0.22)
	draw_rect(Rect2(minf(0.0, f * 6.0) * open_k, -2, 6.0 * open_k, 4), hit_c)
	var slide := open_k * 13.0
	draw_rect(Rect2(-3, -7 - slide, 6, 14), stone)
	draw_rect(Rect2(-3, -7 - slide, 6, 1), Color(0.62, 0.6, 0.5))
	draw_rect(Rect2(-1, -3 - slide, 2, 2), Color(0.25, 0.23, 0.2))
