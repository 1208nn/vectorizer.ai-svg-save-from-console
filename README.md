# Vectorizer.ai SVG Export Script

This script allows you to export vector images from [vectorizer.ai](https://vectorizer.ai/) as SVG files directly from your browser.

## What it does

The script extracts the vector data from the vectorizer.ai canvas after image processing is complete and converts it into a downloadable SVG file. It preserves all vector shapes, curves (lines, quadratic/cubic Bezier curves, circular/elliptical arcs), colors, and maintains the original image dimensions.

## How to use

Follow these steps to export your vectorized image as SVG (For Google Chrome):

### Step 1: Set up the breakpoint
1. **Open Developer Tools** by pressing `F12` (or `Cmd+Option+I` on Mac)
2. **Go to the Sources tab**
3. **Search for code**: Press `Ctrl+Shift+F` (or `Cmd+Shift+F` on Mac)
4. **Find the line**: Search for `this.result = this.nextResult`
5. **Set breakpoint**: Click on the line number next to `this.result.commit()` to set a breakpoint

### Step 2: Process your image
1. **Upload your image** to vectorizer.ai and let it process
2. **Wait for the breakpoint**: The code execution will pause at the breakpoint you set
3. **Create temp variable**: In the Console tab, on right side make right click on `this` and select 'Store as global variable'

### Step 3: Run the export script
1. **Copy the script** from `script.js` in this repository
2. **Paste and execute** the entire script in the Console
3. **Download starts**: The SVG file will be automatically downloaded to your default download folder

## Script features

- **Complete vector preservation**: Exports all vector shapes with their original curves and colors
- **Multiple curve types support**: Lines, Quadratic Bezier, Cubic Bezier, Circular Arc, Elliptical Arc
- **Automatic file naming**: Uses the original filename with `.svg` extension
- **Error handling**: Comprehensive error checking and logging
- **Browser compatible**: Works in all modern browsers

## Troubleshooting

### "Global variable 'temp1' not found"
- Make sure you executed `temp1 = this` in the console while paused at the breakpoint
- The breakpoint must be hit after the image processing is complete

### "Model object or its data not found"
- Ensure the vectorization process has completed successfully
- Try setting the breakpoint again and re-processing the image

### "Key arrays not found in the model"
- This usually means the vectorization hasn't finished or failed
- Wait for the process to complete and try again

## Technical details

The script works by:
1. Accessing the internal vector data structure from vectorizer.ai's processing engine
2. Extracting vector shapes, loops, and color palette information
3. Converting the proprietary curve format to standard SVG path commands
4. Generating a complete SVG document with proper dimensions and styling
5. Creating a downloadable blob and triggering the download

## Compatibility

- **Browsers**: Chrome, Firefox, Safari, Edge (modern versions)
- **vectorizer.ai**: Works with the current version as of 2025
- **File formats**: Exports clean, standard-compliant SVG files

## Legal notice

This script is intended for **educational and experimental purposes only**. It demonstrates an alternative method for extracting SVG data from the browser's memory during the vectorization process.

**Important disclaimers:**
- This is **not a substitute** for vectorizer.ai's official export functionality
- This script only works with already processed images that are temporarily stored in browser memory
- For production use, proper licensing, and full feature access, please **purchase a vectorizer.ai subscription**
- Always respect vectorizer.ai's terms of service
- Consider this a technical demonstration of browser-based data extraction techniques

**Support the developers:** If you find vectorizer.ai valuable, please support their work by purchasing their official subscription, which provides proper export functionality, additional features, and ongoing service improvements.