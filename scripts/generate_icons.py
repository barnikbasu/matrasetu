import zlib
import struct
import os

def create_png(width, height, draw_func):
    # RGBA image
    raw_data = bytearray()
    for y in range(height):
        raw_data.append(0) # filter type 0 (None)
        for x in range(width):
            r, g, b, a = draw_func(x, y, width, height)
            raw_data.extend([r, g, b, a])
    
    compressed = zlib.compress(bytes(raw_data), 9)
    
    def chunk(tag, data):
        return struct.pack('>I', len(data)) + tag + data + struct.pack('>I', zlib.crc32(tag + data) & 0xffffffff)

    header = b'\x89PNG\r\n\x1a\n'
    ihdr = chunk(b'IHDR', struct.pack('>IIBBBBB', width, height, 8, 6, 0, 0, 0))
    idat = chunk(b'IDAT', compressed)
    iend = chunk(b'IEND', b'')
    return header + ihdr + idat + iend

def icon_drawer(x, y, w, h, maskable=False):
    # Center coordinates
    cx, cy = w / 2, h / 2
    r_max = (min(w, h) / 2)
    
    # Safe zone check
    dx = x - cx
    dy = y - cy
    dist = (dx*dx + dy*dy) ** 0.5

    # Background
    if maskable:
        # Full bleed teal background
        bg_r, bg_g, bg_b = 15, 118, 110 # #0f766e
    else:
        # Rounded squircle / circle background
        if dist > r_max * 0.95:
            return 0, 0, 0, 0
        bg_r, bg_g, bg_b = 15, 118, 110

    # Draw medical cross / bridge arch
    scale = (r_max * 0.65) / 100.0
    nx = dx / scale
    ny = dy / scale
    
    # Pill capsule shape: rotated 45 deg or horizontal bridge arch
    # Let's draw a medical cross with an arch underneath (bridge)
    # Vertical bar of cross
    is_cross_v = (-14 <= nx <= 14) and (-55 <= ny <= 15)
    # Horizontal bar of cross
    is_cross_h = (-45 <= nx <= 45) and (-28 <= ny <= -12)
    # Bridge arch (curved beam across bottom)
    # ny between 20 and 45, curved
    arch_curve = (nx * nx) / 50.0
    is_bridge = (-60 <= nx <= 60) and (25 + arch_curve * 0.25 <= ny <= 48 + arch_curve * 0.15)
    # Pillar left and right
    is_pillars = (abs(nx - 40) < 6 or abs(nx + 40) < 6) and (35 <= ny <= 55)

    if is_cross_v or is_cross_h or is_bridge or is_pillars:
        return 255, 255, 255, 255
    
    # Pill capsule accent in amber
    pill_dist = ((nx - 22)**2 + (ny + 40)**2)**0.5
    if pill_dist < 10:
        return 217, 119, 6, 255 # Amber #d97706
        
    return bg_r, bg_g, bg_b, 255

os.makedirs('public', exist_ok=True)

with open('public/pwa-192x192.png', 'wb') as f:
    f.write(create_png(192, 192, lambda x, y, w, h: icon_drawer(x, y, w, h, False)))

with open('public/pwa-512x512.png', 'wb') as f:
    f.write(create_png(512, 512, lambda x, y, w, h: icon_drawer(x, y, w, h, False)))

with open('public/pwa-maskable-512x512.png', 'wb') as f:
    f.write(create_png(512, 512, lambda x, y, w, h: icon_drawer(x, y, w, h, True)))

with open('public/apple-touch-icon.png', 'wb') as f:
    f.write(create_png(180, 180, lambda x, y, w, h: icon_drawer(x, y, w, h, False)))

with open('public/favicon.ico', 'wb') as f:
    f.write(create_png(64, 64, lambda x, y, w, h: icon_drawer(x, y, w, h, False)))

print("PWA Icons generated successfully!")
