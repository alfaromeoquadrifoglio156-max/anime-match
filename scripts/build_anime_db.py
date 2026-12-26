import json,re,time,urllib.request,urllib.error
from pathlib import Path
URL="https://graphql.anilist.co";TARGET=10000;PER_PAGE=50
QUERY="""query ($page:Int!,$perPage:Int!,$format:MediaFormat!){Page(page:$page,perPage:$perPage){pageInfo{hasNextPage} media(type:ANIME,format:$format,isAdult:false,sort:POPULARITY_DESC){id title{native romaji english} seasonYear startDate{year} episodes popularity format genres description(asHtml:false) tags{ name rank isMediaSpoiler }}}}"""
MAP={"Slice of Life":"日常・ほのぼの","Comedy":"コメディ・ギャグ","Romance":"恋愛","Action":"バトル・アクション","Adventure":"冒険","Fantasy":"ファンタジー","Sci-Fi":"SF・ロボット","Science Fiction":"SF・ロボット","Mecha":"SF・ロボット","Sports":"スポーツ","Music":"音楽","Mystery":"ミステリー・サスペンス","Psychological":"ミステリー・サスペンス","Thriller":"ミステリー・サスペンス","Historical":"歴史・時代劇","School":"青春・学園","Drama":"青春・学園","Supernatural":"ファンタジー"}
def clean(s):return re.sub(r"\s+"," ",re.sub(r"<[^>]+>"," ",s or "")).strip()
def fetch(page,fmt):
 body=json.dumps({"query":QUERY,"variables":{"page":page,"perPage":PER_PAGE,"format":fmt}}).encode()
 req=urllib.request.Request(URL,data=body,headers={"Content-Type":"application/json","Accept":"application/json","User-Agent":"AnimeMatch/1.0"})
 for n in range(6):
  try:
   with urllib.request.urlopen(req,timeout=45) as r:return json.loads(r.read())["data"]["Page"]
  except urllib.error.HTTPError as e:
   if e.code not in (429,500,502,503,504):raise
   wait=max(int(e.headers.get("Retry-After","0") or 0),10*(n+1));print("rate limited; wait",wait);time.sleep(wait)
 raise RuntimeError("AniList request failed")
def main():
 rows=[];seen=set()
 formats=["TV","TV_SHORT","MOVIE","SPECIAL","OVA","ONA","MUSIC"]
 for fmt in formats:
  print(f"Fetching format: {fmt}",flush=True)
  for page in range(1,101):
   data=fetch(page,fmt)
   for m in data["media"]:
    if m["id"] in seen:continue
    seen.add(m["id"]);titles=m.get("title") or {};native=clean(titles.get("native"));english=clean(titles.get("english"));romaji=clean(titles.get("romaji"));title=native or english or romaji
    if not title:continue
    tags=[x["name"] for x in m.get("tags",[]) if x.get("rank",0)>=45 and not x.get("isMediaSpoiler")]
    genres=list(dict.fromkeys(MAP[x] for x in m.get("genres",[]) if x in MAP))
    for t in tags:
     if t in MAP and MAP[t] not in genres:genres.append(MAP[t])
    y=m.get("seasonYear") or (m.get("startDate") or {}).get("year") or 0;ep=m.get("episodes") or 0
    length="短め（1クール前後）" if ep<=13 else "2クール程度" if ep<=26 else "長編シリーズ"
    rows.append({"id":m["id"],"title":title,"titleNative":native,"titleEnglish":english,"titleRomaji":romaji,"year":y,"episodes":ep,"popularity":m.get("popularity",0),"format":m.get("format"),"genres":m.get("genres") or [],"tags":[{"name":t} for t in tags],"description":clean(m.get("description"))[:350],"g":genres,"len":length})
    if len(rows)>=TARGET:break
   print(f"Page {page}: {len(rows)} / {TARGET}",flush=True)
   if len(rows)>=TARGET or not data["pageInfo"]["hasNextPage"]:break
   time.sleep(2)
  if len(rows)>=TARGET:break
 if not rows: raise RuntimeError("AniList returned no anime; refusing to write an empty database")
 if len({r["id"] for r in rows}) != len(rows): raise RuntimeError("Duplicate AniList IDs detected")
 tmp=Path("anime-db.json.tmp")
 tmp.write_text(json.dumps(rows,ensure_ascii=False,separators=(",",":"))+"\n",encoding="utf-8")
 tmp.replace("anime-db.json")
 print(f"Wrote {len(rows)} unique anime (target: {TARGET})")
if __name__=="__main__":main()