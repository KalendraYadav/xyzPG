# Clearly labelled sample artwork for demo mode only. Real photographs are uploaded by the owner.
def svg(body, label):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900" preserveAspectRatio="xMidYMid slice">{body}
<g font-family="sans-serif" text-anchor="middle"><rect x="440" y="420" width="320" height="56" rx="28" fill="#000" opacity=".5"/><text x="600" y="457" font-size="26" fill="#fff">Sample · {label}</text></g></svg>'''

def window(x, y, w, h, sky="#8fd0ee"):
    return f'''<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="8" fill="#7a4a25"/><rect x="{x+14}" y="{y+14}" width="{w-28}" height="{h-28}" fill="{sky}"/>
<path d="M{x+14} {y+h-14}L{x+w*.35} {y+h*.45}L{x+w*.55} {y+h*.72}L{x+w*.75} {y+h*.5}L{x+w-14} {y+h-14}Z" fill="#4f8f6a"/><path d="M{x+w/2} {y+14}V{y+h-14}" stroke="#7a4a25" stroke-width="12"/>'''

def room(wall, blanket, x):
    return f'''<rect width="1200" height="900" fill="{wall}"/><rect y="660" width="1200" height="240" fill="#a8703f"/>
<path d="M0 720H1200M0 800H1200" stroke="#8f5c31" stroke-width="4"/>{window(600+x, 110, 420, 330)}
<rect x="{80+x/3}" y="360" width="40" height="340" fill="#4a2f1c"/><rect x="{100+x/3}" y="520" width="580" height="120" rx="26" fill="#fff"/>
<rect x="{250+x/3}" y="500" width="440" height="150" rx="30" fill="{blanket}"/><rect x="{130+x/3}" y="480" width="130" height="70" rx="30" fill="#fff7d6"/>
<rect x="{100+x/3}" y="630" width="590" height="40" fill="#4a2f1c"/><rect x="880" y="540" width="240" height="22" fill="#4a2f1c"/><path d="M900 560V700M1100 560V700" stroke="#4a2f1c" stroke-width="16"/>
<path d="M990 540V470" stroke="#333" stroke-width="8"/><path d="M950 480L1030 480L1010 430H970Z" fill="#ffcf33"/>'''

def building(sky, wall, x):
    wins = "".join(f'<rect x="{330+x+c*140}" y="{250+r*130}" width="90" height="80" rx="6" fill="{"#ffd873" if (r+c)%3 else "#5b6f7a"}"/>' for r in range(3) for c in range(4))
    return f'''<rect width="1200" height="900" fill="{sky}"/><path d="M0 620L260 300L480 560L760 260L1200 620V900H0Z" fill="#28483f"/>
<rect x="{290+x}" y="200" width="600" height="540" fill="{wall}"/><rect x="{270+x}" y="180" width="640" height="34" fill="#5a3320"/>{wins}
<rect x="{540+x}" y="640" width="100" height="100" fill="#5a3320"/><rect y="730" width="1200" height="170" fill="#1f3a2c"/><circle cx="{140-x/4}" cy="690" r="110" fill="#2f6b45"/><circle cx="1080" cy="700" r="130" fill="#2f6b45"/>'''

def bathroom(x):
    return f'''<rect width="1200" height="900" fill="#cfe9ee"/><path d="M0 220H1200M0 440H1200M200 0V660M500 0V660M800 0V660M1050 0V660" stroke="#fff" stroke-width="5"/>
<rect y="660" width="1200" height="240" fill="#7f9ea3"/><circle cx="{360+x}" cy="260" r="130" fill="#eafaff" stroke="#c89b52" stroke-width="18"/>
<rect x="{230+x}" y="480" width="260" height="70" rx="30" fill="#fff"/><rect x="{330+x}" y="550" width="60" height="150" fill="#fff"/><rect x="820" y="200" width="110" height="260" rx="14" fill="#ffcf33"/>'''

def kitchen(x):
    return f'''<rect width="1200" height="900" fill="#ffe08a"/><rect x="{90+x}" y="110" width="300" height="220" rx="10" fill="#9a6236"/><rect x="{420+x}" y="110" width="220" height="220" rx="10" fill="#9a6236"/>{window(760,120,340,260)}
<rect y="520" width="1200" height="40" fill="#454f4a"/><rect y="560" width="1200" height="340" fill="#9a6236"/><path d="M300 560V900M600 560V900M900 560V900" stroke="#7a4a25" stroke-width="8"/>
<circle cx="{300+x}" cy="480" r="46" fill="#d9534f"/><rect x="520" y="440" width="130" height="80" rx="16" fill="#ddd"/>'''

def common(wall, x):
    return f'''<rect width="1200" height="900" fill="{wall}"/><rect y="640" width="1200" height="260" fill="#a8703f"/>{window(90,110,380,300)}
<rect x="{560+x/2}" y="380" width="520" height="240" rx="60" fill="#187a30"/><rect x="{520+x/2}" y="500" width="600" height="180" rx="40" fill="#249343"/>
<rect x="{620+x/2}" y="450" width="130" height="100" rx="24" fill="#ffcf33"/><rect x="{880+x/2}" y="450" width="130" height="100" rx="24" fill="#ef5d78"/>
<ellipse cx="320" cy="700" rx="210" ry="48" fill="#4a2f1c"/><path d="M200 710V840M440 710V840" stroke="#4a2f1c" stroke-width="18"/><circle cx="320" cy="650" r="32" fill="#fff"/>'''

looks = {1: ("#ffc933", "#2f7fc1", 0, "#35507a", "#e9a24a"), 2: ("#f6a98f", "#187a30", -120, "#6fb7d9", "#f2e3c4"), 3: ("#a9d8b0", "#e8663d", 90, "#27324f", "#c96f55")}
for v, (wall, blanket, x, sky, front) in looks.items():
    for key, label, body in [("room", "Bedroom", room(wall, blanket, x)), ("building", "Building", building(sky, front, x)),
                             ("bathroom", "Bathroom", bathroom(x)), ("kitchen", "Kitchen", kitchen(x)), ("common", "Common area", common(wall, x))]:
        open(f"public/demo/{key}-{v}.svg", "w").write(svg(body, label))
