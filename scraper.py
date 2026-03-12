import os
import requests
from duckduckgo_search import DDGS
import time
import re

items = [
  "Universal Audio Apollo x4 interface",
  "Universal Audio Apollo x8 rack",
  "Universal Audio Volt 276 interface",
  "Universal Audio Apollo x8P interface",
  "Arturia Keylab 61 MKII keyboard",
  "Arturia Keylab 61 MKIII keyboard",
  "Roland Juno 106 synthesizer",
  "Sequential Prophet 5 synthesizer",
  "Moog Matriarch synthesizer",
  "Behringer Poly D synthesizer",
  "Behringer UB Xa synthesizer",
  "Behringer Model D synthesizer",
  "Yamaha DM2000 console",
  "Neve 1073 SPX preamp",
  "TL Audio C-1 Dual Valve preamp",
  "Shure SM7B microphone",
  "Neumann KM184 microphone",
  "AKG C414 Stereo microphone",
  "Manley Reference Cardioid microphone",
  "Electro-Voice RE 20 microphone",
  "Adam Audio A8H monitor",
  "Adam Audio T5V monitor",
  "Adam Audio A4V monitor",
  "Focal Shape 40 monitor",
  "Audio-Technica ATH-M50x headphones",
  "Boss GT1000 guitar fx",
  "Roland Space Echo RE-201",
  "Gibson Les Paul guitar",
  "Martin D-X2E guitar",
  "Fender Jazzmaster guitar",
  "Takamine Docerola guitar"
]

def slugify(text):
    text = text.lower()
    text = re.sub(r'[^a-z0-9]+', '-', text)
    return text.strip('-')

output_dir = os.path.join(os.getcwd(), 'src', 'assets', 'equipment')
os.makedirs(output_dir, exist_ok=True)

ddgs = DDGS()

for item in items:
    slug = slugify(item)
    dest = os.path.join(output_dir, f"{slug}.jpg")
    
    if os.path.exists(dest):
        print(f"Already have {item}")
        continue
        
    print(f"Searching for {item}...")
    try:
        results = ddgs.images(item, max_results=3)
        downloaded = False
        for res in results:
            url = res.get('image')
            print(f"Trying {url}")
            try:
                r = requests.get(url, timeout=5, headers={"User-Agent": "Mozilla/5.0"})
                if r.status_code == 200:
                    with open(dest, 'wb') as f:
                        f.write(r.content)
                    print(f"Success!")
                    downloaded = True
                    break
            except Exception as e:
                print(f"Failed to get {url}: {e}")
        
        if not downloaded:
            print(f"Could not download {item}")
    except Exception as e:
        print(f"Search failed for {item}: {e}")
    time.sleep(5)

print("Done")
