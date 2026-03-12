import cv2
import numpy as np
import sys
import os

bg_path = r"C:\Users\emiri\visual-harmony-manager\kiosk_ipad_horizontal_front_1773214788456.png"
fg_path = r"C:\Users\emiri\visual-harmony-manager\kiosk_horizontal_ui_final_1773214862067.png"
# I noticed from previous list_dir that these files are actually in the brain directory, 
# but I'll try both locations if needed or just use the brain paths directly.
brain_dir = r"C:\Users\emiri\.gemini\antigravity\brain\0c1e962b-a3a4-4f74-a755-6eba80ad943e"
bg_path = os.path.join(brain_dir, "kiosk_ipad_horizontal_front_1773214788456.png")
fg_path = os.path.join(brain_dir, "kiosk_horizontal_ui_final_1773214862067.png")
out_path = os.path.join(brain_dir, "kiosk_simulation_horizontal.png")

bg = cv2.imread(bg_path)
fg = cv2.imread(fg_path)

if bg is None or fg is None:
    print(f"Error loading images. BG exists: {os.path.exists(bg_path)}, FG exists: {os.path.exists(fg_path)}")
    sys.exit(1)

# Mask green
hsv = cv2.cvtColor(bg, cv2.COLOR_BGR2HSV)
lower_green = np.array([40, 40, 40])
upper_green = np.array([80, 255, 255])
mask = cv2.inRange(hsv, lower_green, upper_green)

contours, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
if not contours:
    print("No green screen found")
    sys.exit(1)

screen_contour = max(contours, key=cv2.contourArea)
x, y, w, h = cv2.boundingRect(screen_contour)

fg_resized = cv2.resize(fg, (w, h))
bg[y:y+h, x:x+w] = fg_resized

cv2.imwrite(out_path, bg)
print("Horizontal composite created successfully!")
