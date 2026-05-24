from PIL import Image
from collections import Counter

def get_dominant_colors(image_path, num_colors=5):
    try:
        image = Image.open(image_path)
        image = image.convert('RGBA')
        image = image.resize((150, 150))
        pixels = image.getdata()
        
        valid_pixels = []
        for r, g, b, a in pixels:
            if a > 0:  # Ignore fully transparent pixels
                valid_pixels.append((r, g, b))
        
        if not valid_pixels:
            return "No opaque pixels found"

        counts = Counter(valid_pixels)
        most_common = counts.most_common(num_colors)
            
        hex_colors = []
        for count in most_common:
            rgb = count[0]
            hex_color = '#{:02x}{:02x}{:02x}'.format(rgb[0], rgb[1], rgb[2])
            hex_colors.append(hex_color)
        
        return hex_colors
    except Exception as e:
        return str(e)

if __name__ == "__main__":
    path = r"c:\Users\prana\Downloads\rozgar-ruchi\assets\logo-removebg-preview.png"
    print(get_dominant_colors(path))
