# Page Summary Chrome Extension - Setup Guide

## Overview
This Chrome Extension provides a modern side panel interface to extract and copy website content. When you click the extension icon, it opens a side panel showing:
- Website title with favicon
- Website URL
- Main text content from the page
- A copy button to copy all information

The design is inspired by LinkedIn with clean, modern typography and colors.

## Installation & Setup

### 1. Install Dependencies
```bash
cd chrome-boiler
npm install
```

### 2. Build the Extension
```bash
npm run build
```

This will create a `build` folder with all the compiled extension files.

### 3. Load Extension in Chrome

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" (toggle in top-right corner)
3. Click "Load unpacked"
4. Select the `build` folder from this project
5. The extension should now appear in your extensions list

### 4. Using the Extension

1. Navigate to any website
2. Click the extension icon in your Chrome toolbar
3. The side panel will open on the right side showing:
   - **Title**: Website title with favicon
   - **URL**: Clickable website URL
   - **Content**: Main text content from the page
   - **Copy All button**: Copies all information to clipboard

### Development Mode

For development with hot reload:
```bash
npm start
```

This starts a development server. You'll still need to reload the extension in Chrome when making changes to:
- Background scripts
- Content scripts
- Manifest

React components will hot reload automatically.

## Features

✨ **Modern LinkedIn-inspired Design**
- Clean typography
- Professional color scheme (#0a66c2 primary color)
- Smooth animations and transitions
- Responsive layout

📄 **Smart Content Extraction**
- Automatically finds main content area
- Removes navigation, ads, and sidebars
- Cleans up text formatting
- Limits to 5000 characters for performance

🔄 **Real-time Updates**
- Automatically updates when you navigate to new pages
- Listens for tab changes

📋 **One-Click Copy**
- Copy all information with visual feedback
- Formatted text with title, URL, and content

## File Structure

```
chrome-boiler/
├── src/
│   ├── pages/
│   │   ├── SidePanel/          # Side panel implementation
│   │   │   ├── index.html
│   │   │   ├── index.jsx
│   │   │   ├── SidePanel.jsx   # Main component
│   │   │   └── SidePanel.css   # LinkedIn-inspired styles
│   │   ├── Background/         # Background service worker
│   │   │   └── index.js        # Handles side panel opening
│   │   └── Content/            # Content script
│   │       └── index.js        # Extracts page content
│   └── manifest.json           # Extension configuration
└── webpack.config.js           # Build configuration
```

## Customization

### Change Colors
Edit `src/pages/SidePanel/SidePanel.css`:
- Primary color: `#0a66c2` (LinkedIn blue)
- Background: `#f3f2ef` (LinkedIn gray)
- Text: `#000000`

### Adjust Text Extraction
Edit `src/pages/Content/index.js`:
- Modify `mainSelectors` array to target different content areas
- Change character limit in the `extractMainText()` function
- Add/remove elements to filter in `elementsToRemove`

### Styling
The extension uses modern CSS with:
- CSS variables for easy theming
- Flexbox for layouts
- Smooth transitions
- Custom scrollbars
- Responsive design

## Troubleshooting

**Side panel doesn't open:**
- Make sure you've built the extension (`npm run build`)
- Reload the extension in `chrome://extensions/`
- Check the console for errors

**No content showing:**
- The website might block content scripts
- Check browser console for errors
- Some sites require specific permissions

**Styling looks off:**
- Clear cache and rebuild
- Make sure all CSS files are loaded
- Check browser dev tools for CSS errors

## Browser Compatibility

- Chrome 114+ (Side Panel API requirement)
- Edge 114+ (Chromium-based)

## License

MIT License - See LICENSE file for details

