import cv2
import numpy as np
import sys
import os

bg_path = r"C:\Users\emiri\.gemini\antigravity\brain\0c1e962b-a3a4-4f74-a755-6eba80ad943e\ipad_wall_mockup_1773214176640.png"
fg_path = r"C:\Users\emiri\.gemini\antigravity\brain\0c1e962b-a3a4-4f74-a755-6eba80ad943e\kiosk_screenshot.png"
out_path = r"C:\Users\emiri\.gemini\antigravity\brain\0c1e962b-a3a4-4f74-a755-6eba80ad943e\kiosk_composite_final.png"

if not os.path.exists(bg_path):
    print(f"File not found: {bg_path}")
    sys.exit(1)
if not os.path.exists(fg_path):
    print(f"File not found: {fg_path}")
    sys.exit(1)

bg = cv2.imread(bg_path)
fg = cv2.imread(fg_path)

if bg is None or fg is None:
    print("Error loading images")
    sys.exit(1)

# Convert to HSV
hsv = cv2.cvtColor(bg, cv2.COLOR_BGR2HSV)
# Define green color range (for a bright green #00FF00)
lower_green = np.array([40, 50, 50])
upper_green = np.array([85, 255, 255])
mask = cv2.inRange(hsv, lower_green, upper_green)

contours, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
if not contours:
    print("No green screen found. Trying fallback.")
    # If no green screen, just resize and stamp it in the center
    h_bg, w_bg = bg.shape[:2]
    h_fg, w_fg = fg.shape[:2]
    ratio = min((w_bg * 0.7) / w_fg, (h_bg * 0.7) / h_fg)
    fg_resized = cv2.resize(fg, (int(w_fg * ratio), int(h_fg * ratio)))
    h_f, w_f = fg_resized.shape[:2]
    y_off = (h_bg - h_f) // 2
    x_off = (w_bg - w_f) // 2
    bg[y_off:y_off+h_f, x_off:x_off+w_f] = fg_resized
    cv2.imwrite(out_path, bg)
    print("Composite created with fallback centering.")
    sys.exit(0)

# Get largest green contour
screen_contour = max(contours, key=cv2.contourArea)

epsilon = 0.05 * cv2.arcLength(screen_contour, True)
approx = cv2.approxPolyDP(screen_contour, epsilon, True)

if len(approx) != 4:
    x, y, w, h = cv2.boundingRect(screen_contour)
    approx = np.array([[[x, y]], [[x, y+h]], [[x+w, y+h]], [[x+w, y]]])

pts = approx.reshape(4, 2)
rect = np.zeros((4, 2), dtype="float32")
s = pts.sum(axis=1)
rect[0] = pts[np.argmin(s)]
rect[2] = pts[np.argmax(s)]
diff = np.diff(pts, axis=1)
rect[1] = pts[np.argmin(diff)]
rect[3] = pts[np.argmax(diff)]

(tl, tr, br, bl) = rect
widthA = np.sqrt(((br[0] - bl[0]) ** 2) + ((br[1] - bl[1]) ** 2))
widthB = np.sqrt(((tr[0] - tl[0]) ** 2) + ((tr[1] - tl[1]) ** 2))
maxWidth = max(int(widthA), int(widthB))

heightA = np.sqrt(((tr[0] - br[0]) ** 2) + ((tr[1] - br[1]) ** 2))
heightB = np.sqrt(((tl[0] - bl[0]) ** 2) + ((tl[1] - bl[1]) ** 2))
maxHeight = max(int(heightA), int(heightB))

fg_resized = cv2.resize(fg, (maxWidth, maxHeight))

dst = np.array([
    [0, 0],
    [maxWidth - 1, 0],
    [maxWidth - 1, maxHeight - 1],
    [0, maxHeight - 1]], dtype="float32")

M = cv2.getPerspectiveTransform(dst, rect)
warped_fg = cv2.warpPerspective(fg_resized, M, (bg.shape[1], bg.shape[0]))

# Mask
# ignore_mask_color = (255,) * warped_fg.shape[2]
cv2.fillConvexPoly(mask, np.int32(rect), 255)
mask_inv = cv2.bitwise_not(mask)
bg_bg = cv2.bitwise_and(bg, bg, mask=mask_inv)

# Mask fg part
fg_mask = cv2.bitwise_not(mask_inv)
fg_fg = cv2.bitwise_and(warped_fg, warped_fg, mask=fg_mask)

final = cv2.add(bg_bg, fg_fg)

cv2.imwrite(out_path, final)
print("Composite created successfully with perspective mapping!")
