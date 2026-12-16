# L'atlante delle figure (eroina, soldato, drone) esportato da pixelcore: colore + normali in una CanvasTexture, cosi'
# le luci di Godot le illuminano come superfici; le parti che brillano da sole stanno in un secondo atlante, sommato
# sopra senza luce. Le pose hanno i piedi nel punto (root) della loro cella: lo sprite e' spostato di -root.
extends RefCounted

static var meta: Dictionary = {}
static var tex: CanvasTexture
static var emis: Texture2D
static var emis_mat: CanvasItemMaterial


static func setup() -> void:
	if tex != null:
		return
	var f := FileAccess.open("res://assets/sprites/sprites.json", FileAccess.READ)
	meta = JSON.parse_string(f.get_as_text())
	tex = CanvasTexture.new()
	tex.diffuse_texture = load("res://assets/sprites/atlas_albedo.png")
	tex.normal_texture = load("res://assets/sprites/atlas_normal.png")
	tex.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	emis = load("res://assets/sprites/atlas_emissive.png")
	emis_mat = CanvasItemMaterial.new()
	emis_mat.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	emis_mat.light_mode = CanvasItemMaterial.LIGHT_MODE_UNSHADED


static func idx(n: String) -> int:
	return int(meta["frames"][n]["i"])


## la bocca dell'arma rispetto ai piedi, per una figura rivolta a destra
static func muzzle(n: String) -> Vector2:
	var f: Dictionary = meta["frames"].get(n, {})
	if f.has("muzzle"):
		return Vector2(f["muzzle"][0], f["muzzle"][1])
	return Vector2(20, -20)


## il nodo della sciarpa rispetto ai piedi, per una figura rivolta a destra
static func neck(n: String) -> Vector2:
	var f: Dictionary = meta["frames"].get(n, {})
	if f.has("neck"):
		return Vector2(f["neck"][0], f["neck"][1])
	return Vector2(-1, -21)


static func scarf_colors() -> Array:
	return meta.get("scarf", [])


## uno sprite dell'atlante (con l'emissivo come figlio) dentro `parent`
static func make_sprite(parent: Node2D) -> Sprite2D:
	setup()
	var s := Sprite2D.new()
	s.texture = tex
	s.hframes = int(meta["cols"])
	s.vframes = int(meta["rows"])
	s.centered = false
	s.offset = Vector2(-float(meta["root"][0]), -float(meta["root"][1]))
	parent.add_child(s)
	var e := Sprite2D.new()
	e.texture = emis
	e.hframes = s.hframes
	e.vframes = s.vframes
	e.centered = false
	e.offset = s.offset
	e.material = emis_mat
	e.self_modulate = Color(2.2, 2.2, 2.2)
	e.name = "emis"
	s.add_child(e)
	return s


static func set_frame(s: Sprite2D, n: String) -> void:
	var i := idx(n)
	s.frame = i
	var e: Sprite2D = s.get_node("emis")
	e.frame = i
