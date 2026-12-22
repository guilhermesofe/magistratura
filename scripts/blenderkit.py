"""BLENDERKIT: fonte de materiais e modelos indicada pelo usuário. Só baixa o que é GRÁTIS; não precisa de conta.
  python3 scripts/blenderkit.py buscar "greek column" model        → nome, licença, código e tipos de arquivo
  python3 scripts/blenderkit.py baixar CÓDIGO PASTA [resolution_2K] → baixa; de um .blend, tira as fotos (texturas)
CÓDIGO = asset_base_id (o que o site copia: "asset_base_id:... asset_type:..."). Rede: www. e assets.blenderkit.com liberados.
Anotar autor e licença em public/modelos/CREDITOS.txt. pip install zstandard pillow"""
import io, json, os, re, sys, urllib.parse, urllib.request, uuid
API = "https://www.blenderkit.com/api/v1/"
def ler(u): return urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"}), timeout=50).read()
def busca(q): return json.loads(ler(API + "search/?query=" + urllib.parse.quote(q, safe=":+")))["results"]
def fotos(b, pasta):
    from PIL import Image
    if b[:4] == b"\x28\xb5\x2f\xfd":
        import zstandard; b = zstandard.ZstdDecompressor().stream_reader(io.BytesIO(b), read_across_frames=True).read()
    elif b[:2] == b"\x1f\x8b":
        import gzip; b = gzip.decompress(b)
    n = 0
    for m in re.finditer(rb"\xff\xd8\xff|\x89PNG\r\n\x1a\n", b):
        try:
            im = Image.open(io.BytesIO(b[m.start():])); im.load()
        except Exception: continue
        if im.width >= 512: im.convert("RGB").save(f"{pasta}/foto{n}.png"); print(f"foto{n}.png", im.size, "cor média", im.convert("RGB").resize((1, 1)).getpixel((0, 0))); n += 1
def main():
    if sys.argv[1] == "buscar":
        for r in busca("+".join(sys.argv[2].split()) + f"+asset_type:{sys.argv[3] if len(sys.argv) > 3 else 'material'}+is_free:true")[:15]:
            print(r["name"], "|", r["license"], "|", (r.get("author") or {}).get("fullName"), "|", r["assetBaseId"], "|", *[f["fileType"] for f in r["files"] if f["fileType"] != "thumbnail"])
        return
    r = busca("asset_base_id:" + sys.argv[2])[0]; pasta = sys.argv[3]; quer = sys.argv[4] if len(sys.argv) > 4 else "resolution_2K"
    if not r["isFree"]: sys.exit("Este é pago: não baixar.")
    arq = {f["fileType"]: f["downloadUrl"] for f in r["files"]}; tipo = quer if quer in arq else "blend"
    d = json.loads(ler(arq[tipo] + "?scene_uuid=" + str(uuid.uuid4()))); u = next(p["url"] for p in d["filePaths"] if "assets.blenderkit.com" in p["url"])
    b = ler(u); os.makedirs(pasta, exist_ok=True); fim = os.path.splitext(urllib.parse.urlparse(u).path)[1]; open(f"{pasta}/arquivo{fim}", "wb").write(b)
    print(r["name"], "|", r["license"], "|", (r.get("author") or {}).get("fullName"), "|", tipo, len(b), "bytes")
    if fim == ".blend": fotos(b, pasta)
main()
