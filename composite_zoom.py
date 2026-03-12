import cv2
import numpy as np
import sys
import os

bg_path = r"C:\Users\emiri\.gemini\antigravity\brain\0c1e962b-a3a4-4f74-a755-6eba80ad943e\kiosk_ipad_front_zoom_1773214451211.png"
fg_path = r"C:\Users\emiri\.gemini\antigravity\brain\0c1e962b-a3a4-4f74-a755-6eba80ad943e\kiosk_screenshot_1773214487234.png"
out_path = r"C:\Users\emiri\.gemini\antigravity\brain\0c1e962b-a3a4-4f74-a755-6eba80ad943e\kiosk_simulation_zoom.png"

bg = cv2.imread(bg_path)
fg = cv2.imread(fg_path)

if bg is None:
    print(f"Error loading bg: {bg_path}")
    sys.exit(1)
if fg is None:
    print(f"Error loading fg: {fg_path}")
    sys.exit(1)

# Mask green
hsv = cv2.cvtColor(bg, cv2.COLOR_BGR2HSV)
lower_green = np.array([40, 40, 40])
upper_green = np.array([80, 255, 255])
mask = cv2.inRange(hsv, lower_green, upper_green)

contours, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
if not contours:
    print("No green area found")
    sys.exit(1)

screen_contour = max(contours, key=cv2.contourArea)
x, y, w, h = cv2.boundingRect(screen_contour)

fg_resized = cv2.resize(fg, (w, h))
bg[y:y+h, x:x+w] = fg_resized

cv2.imwrite(out_path, bg)
print("Simulation image created successfully!")
