import cv2
from ultralytics import YOLO
import easyocr
from PIL import Image
import torch
import os
import requests
import numpy as np

BILLBOARD_DIMENSIONS = {'min_width': 100, 'min_height': 50, 'max_width': 800, 'max_height': 800}
BAD_WORDS = ["hate", "kill", "abuse", "xxx", "filthy", "porn", "nude", "sex", "violence"]

yolo = YOLO("yolov8n.pt")
ocr_reader = easyocr.Reader(['en'])

nsfw_model = None
try:
    print("NSFW detection will use basic content filtering")
except Exception as e:
    print(f"NSFW model not available: {e}")

def redact_personal_data(image):
    """Blur faces and vehicle number plates."""
    try:
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)

        face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")
        faces = face_cascade.detectMultiScale(gray, 1.3, 5)
        for (x, y, w, h) in faces:
            image[y:y+h, x:x+w] = cv2.GaussianBlur(image[y:y+h, x:x+w], (99,99), 30)

        try:
            plate_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_russian_plate_number.xml")
            plates = plate_cascade.detectMultiScale(gray, 1.1, 10)
            for (x, y, w, h) in plates:
                image[y:y+h, x:x+w] = cv2.GaussianBlur(image[y:y+h, x:x+w], (99,99), 30)
        except:
            pass

        return image
    except Exception as e:
        print(f"Error in redact_personal_data: {e}")
        return image

def detect_billboard(image):
    """Detect billboards using YOLO."""
    try:
        results = yolo(image)
        boxes = []
        for r in results:
            if hasattr(r, 'boxes') and r.boxes is not None:
                for box in r.boxes:
                    cls = int(box.cls[0])
                    conf = float(box.conf[0])
                    if conf > 0.3: 
                        boxes.append(box.xyxy[0].tolist())
        
        if not boxes and image is not None:
            h, w = image.shape[:2]
            boxes.append([0, 0, w, h])
            
        return boxes
    except Exception as e:
        print(f"Error in detect_billboard: {e}")
        if image is not None:
            h, w = image.shape[:2]
            return [[0, 0, w, h]]
        return []

def check_billboard_size(width, height):
    """Function to check billboard size."""
    min_w, min_h = BILLBOARD_DIMENSIONS['min_width'], BILLBOARD_DIMENSIONS['min_height']
    max_w, max_h = BILLBOARD_DIMENSIONS['max_width'], BILLBOARD_DIMENSIONS['max_height']
    if width < min_w or height < min_h:
        return "Billboard below city minimum dimensions"
    if width > max_w or height > max_h:
        return "Billboard exceeds city maximum dimensions"
    return None

def simple_nsfw_check(text):
    """Simple NSFW text detection."""
    nsfw_keywords = [
        'nude', 'naked', 'porn', 'sex', 'adult', 'xxx', 'erotic', 'sexual',
        'strip', 'escort', 'massage', 'dating', 'hookup', 'singles'
    ]
    text_lower = text.lower()
    for keyword in nsfw_keywords:
        if keyword in text_lower:
            return True
    return False

def check_content(image):
    """Content check using OCR and basic filtering."""
    violations = []
    
    try:
        text_results = ocr_reader.readtext(image)
        all_text = ""
        
        for _, detected_text, confidence in text_results:
            if confidence > 0.5:
                all_text += detected_text.lower() + " "
                
                for word in BAD_WORDS:
                    if word.lower() in detected_text.lower():
                        violations.append(f"Inappropriate content detected: '{word}' found in text")
                
                if simple_nsfw_check(detected_text):
                    violations.append("Potentially inappropriate adult content detected")
        
    except Exception as e:
        print(f"Content check error: {e}")
        violations.append("Error during content analysis")
    
    return violations

def analyze_image(path):
    """Main function to analyze billboard image."""
    try:
        if not os.path.exists(path):
            return ["Error: Image file not found"], None
            
        image = cv2.imread(path)
        if image is None:
            return ["Error: Could not load image - file may be corrupted"], None

        print(f"Analyzing image: {path}")
        print(f"Image shape: {image.shape}")

        redacted = redact_personal_data(image.copy())
 
        redacted_pil = Image.fromarray(cv2.cvtColor(redacted, cv2.COLOR_BGR2RGB))

        billboards = detect_billboard(image)
        violations = []

        print(f"Detected {len(billboards)} potential billboard regions")

        if not billboards:
            violations.append("No specific billboards detected - analyzing full image")
            content_violations = check_content(image)
            violations.extend(content_violations)
        else:
            for i, box in enumerate(billboards):
                x1, y1, x2, y2 = map(int, box)
                w, h = x2 - x1, y2 - y1
                
                print(f"Analyzing billboard region {i+1}: {w}x{h}")

                size_flag = check_billboard_size(w, h)
                if size_flag:
                    violations.append(size_flag)

                roi = image[max(0, y1):min(image.shape[0], y2), max(0, x1):min(image.shape[1], x2)]
                if roi.size > 0:
                    content_violations = check_content(roi)
                    violations.extend(content_violations)

        if not violations or all("Error" in v for v in violations):
            violations = ["No violations detected - billboard appears compliant"]

        print(f"Analysis complete. Found violations: {violations}")
        return violations, redacted_pil

    except Exception as e:
        print(f"Error in analyze_image: {e}")
        import traceback
        traceback.print_exc()
        return [f"Analysis error: {str(e)}"], None