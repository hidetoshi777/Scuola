# L'interfaccia: un carattere a pixel 3x5 disegnato a rettangoli (come le insegne del gioco), niente font di sistema.
extends Node2D

const FONT := {
	"A": ".#.|#.#|###|#.#|#.#", "B": "##.|#.#|##.|#.#|##.", "C": ".##|#..|#..|#..|.##", "D": "##.|#.#|#.#|#.#|##.",
	"E": "###|#..|##.|#..|###", "F": "###|#..|##.|#..|#..", "G": ".##|#..|#.#|#.#|.##", "H": "#.#|#.#|###|#.#|#.#",
	"I": "###|.#.|.#.|.#.|###", "J": "..#|..#|..#|#.#|.#.", "K": "#.#|#.#|##.|#.#|#.#", "L": "#..|#..|#..|#..|###",
	"M": "#...#|##.##|#.#.#|#...#|#...#", "N": "#..#|##.#|#.##|#..#|#..#", "O": ".#.|#.#|#.#|#.#|.#.",
	"P": "##.|#.#|##.|#..|#..", "Q": ".#.|#.#|#.#|##.|.##", "R": "##.|#.#|##.|#.#|#.#", "S": ".##|#..|.#.|..#|##.",
	"T": "###|.#.|.#.|.#.|.#.", "U": "#.#|#.#|#.#|#.#|###", "V": "#.#|#.#|#.#|#.#|.#.", "W": "#...#|#...#|#.#.#|##.##|#...#",
	"X": "#.#|#.#|.#.|#.#|#.#", "Y": "#.#|#.#|.#.|.#.|.#.", "Z": "###|..#|.#.|#..|###",
	"0": "###|#.#|#.#|#.#|###", "1": ".#.|##.|.#.|.#.|###", "2": "##.|..#|.#.|#..|###", "3": "##.|..#|.#.|..#|##.",
	"4": "#.#|#.#|###|..#|..#", "5": "###|#..|##.|..#|##.", "6": ".##|#..|###|#.#|###", "7": "###|..#|.#.|.#.|.#.",
	"8": "###|#.#|###|#.#|###", "9": "###|#.#|###|..#|##.", "-": "...|...|###|...|...", "!": "#|#|#|.|#",
	"'": "#|#|.|.|.", ":": ".|#|.|#|.", ".": ".|.|.|.|#", " ": "..|..|..|..|..", "=": "...|###|...|###|...",
}

var main


func text_w(t: String) -> int:
	var w := -1
	for ch in t:
		var g: String = FONT.get(ch, FONT[" "])
		w += g.split("|")[0].length() + 1
	return w


func text(t: String, x: float, y: float, col: Color, shadow := true) -> void:
	if shadow:
		_text(t, x + 1, y + 1, Color(0, 0, 0, 0.7))
	_text(t, x, y, col)


func _text(t: String, x: float, y: float, col: Color) -> void:
	var cx := x
	for ch in t:
		var rows: PackedStringArray = String(FONT.get(ch, FONT[" "])).split("|")
		for r in 5:
			for c in rows[r].length():
				if rows[r][c] == "#":
					draw_rect(Rect2(cx + c, y + r, 1, 1), col)
		cx += rows[0].length() + 1


func panel(x: float, y: float, w: float, h: float) -> void:
	draw_rect(Rect2(x, y, w, h), Color(0.03, 0.035, 0.06, 0.78))
	draw_rect(Rect2(x, y, w, 1), Color(0.35, 0.42, 0.55, 0.9))


func centered(t: String, y: float, col: Color, pad := 6) -> void:
	var w := text_w(t)
	var x := floorf((480 - w) / 2.0)
	panel(x - pad, y - 4, w + pad * 2, 13)
	text(t, x, y, col)


func _process(_dt: float) -> void:
	queue_redraw()


func _draw() -> void:
	if main == null or main.hero == null:
		return
	var white := Color(0.88, 0.9, 0.95)
	var warm := Color(1.0, 0.82, 0.55)
	var red := Color(1.0, 0.3, 0.22)
	panel(4, 4, 96, 13)
	text("VITA", 8, 8, white)
	for i in 5:
		draw_rect(Rect2(30 + i * 7, 8, 5, 5), red if i < main.hero.hp else Color(0.25, 0.28, 0.35))
	text(str(main.score).pad_zeros(5), 70, 8, warm)
	var left: int = main.enemies_left()
	panel(420, 4, 56, 13)
	text("NEMICI " + str(left), 424, 8, white)
	if main.title_t > 0 and not main.won:
		centered(main.title_name, 40, warm)
		centered(main.title_hint, 58, white)
	if main.wave_warn and not main.won:
		centered("ARRIVA L'ONDA!", 78, Color(0.6, 0.95, 1.0))
	if main.msg_t > 0 and not main.won:
		centered(main.msg, 96, white)
	_boss_bar()
	if main.paused:
		centered("PAUSA", 128, white)
		if main.from_menu:
			centered("SALTA = RIPRENDI   -   SPARA = TORNA AL MENU", 142, white)
	if main.won:
		panel(90, 112, 300, 36)
		var t1 := "LIVELLO SUPERATO"
		text(t1, floorf((480 - text_w(t1)) / 2.0), 118, warm)
		var t2 := "PUNTI " + str(main.score)
		if main.from_menu and main.won_t > 3.0:
			t2 += "   SALTA = TORNA AL MENU"
		text(t2, floorf((480 - text_w(t2)) / 2.0), 132, white)


## la barra del boss in basso: nome, pezzo da colpire, vita a tacche; si riempie durante l'entrata
func _boss_bar() -> void:
	if main.lv == null or main.lv.boss == null:
		return
	var b = main.lv.boss
	if b.st != "enter" and b.st != "fight":
		return
	if b.name_t > 0.0:
		centered(b.NAME, 78, Color(1.0, 0.55, 0.35))
	var tot := 0
	var left := 0
	for f in b.fists:
		tot += f["part"].hp0
		left += maxi(0, f["part"].hp) if not f["part"].dead else 0
	tot += b.eye.hp0
	left += maxi(0, b.eye.hp)
	var k: float = float(left) / tot * b.bar_k if b.st == "enter" else float(left) / tot
	var part := "PUGNI" if b.phase == 1 else "OCCHIO"
	panel(110, 249, 260, 17)
	text(b.NAME, 114, 252, Color(1.0, 0.82, 0.55))
	text(part, 366 - text_w(part), 252, Color(1.0, 0.45, 0.35))
	draw_rect(Rect2(114, 259, 252, 4), Color(0.12, 0.1, 0.1))
	draw_rect(Rect2(114, 259, roundf(252.0 * k), 4), Color(0.95, 0.3, 0.2) if b.phase >= 3 else Color(0.85, 0.65, 0.3))
	for i in range(1, 12):
		draw_rect(Rect2(114 + i * 21, 259, 1, 4), Color(0.05, 0.05, 0.08, 0.8))
