# Quick Start Guide - Page Summary Chrome Extension

## 🚀 Installation

1. **Build the extension** (already done):
   ```bash
   cd chrome-boiler
   npm install
   npm run build
   ```

2. **Load in Chrome**:
   - Open Chrome and go to `chrome://extensions/`
   - Enable **Developer mode** (toggle in top-right)
   - Click **Load unpacked**
   - Select the `build` folder
   - Done! ✅

## 💡 How to Use

1. **Navigate to any website** (e.g., news article, blog post, Wikipedia page)

2. **Click the extension icon** in your Chrome toolbar (look for the icon next to the address bar)

3. **Side panel opens** on the right side showing:
   - 📄 **Website Title** (with favicon)
   - 🔗 **URL** (clickable link)
   - 📝 **Main Content** (extracted text from the page)
   - 📋 **Copy All button** (blue button at bottom)

4. **Click "Copy All"** to copy everything to your clipboard

5. **Paste anywhere** - the format will be:
   ```
   Title: [Website Title]
   
   URL: [Website URL]
   
   Content:
   [Main text content...]
   ```

## 🎨 Design Features

### LinkedIn-Inspired UI
- **Primary Color**: LinkedIn Blue (#0a66c2)
- **Background**: Light Gray (#f3f2ef)
- **Typography**: System font stack (same as LinkedIn)
- **Card-based layout** with subtle shadows
- **Smooth animations** on button hover

### Smart Content Extraction
The extension automatically:
- ✨ Finds the main content area (articles, main tags)
- 🚫 Removes navigation, ads, sidebars
- 🧹 Cleans up extra whitespace
- ✂️ Limits to 5000 characters for performance

## 🔧 Testing the Extension

### Try it on these sites:
- **News articles**: CNN, BBC, Medium
- **Blogs**: Dev.to, Hashnode, personal blogs
- **Documentation**: MDN, Stack Overflow
- **Wikipedia**: Any article

### What you'll see:
- The extension works best on content-heavy pages
- It automatically updates when you navigate to a new page
- The copy button shows a checkmark (✓) briefly when clicked

## 📱 Side Panel Behavior

- **Opens on the right side** of your browser window
- **Stays open** as you navigate between tabs
- **Updates automatically** when you switch to a different tab
- **Can be resized** by dragging the edge
- **Close** by clicking the X in the side panel header or clicking the extension icon again

## ⚙️ Troubleshooting

### Side panel doesn't open?
- Make sure you're using Chrome 114 or newer
- Reload the extension: Go to `chrome://extensions/` and click the reload icon
- Check browser console for errors (F12)

### No content showing?
- Some websites block content scripts (e.g., chrome:// pages, chrome web store)
- The page might not have loaded fully - wait a moment and try again
- Check that the content script permissions are granted

### Copy button not working?
- Make sure your browser has clipboard permissions
- The page must be HTTPS or localhost
- Try clicking again - there might be a focus issue

## 🎯 Best Use Cases

1. **Research**: Quickly extract article content for notes
2. **Content curation**: Copy webpage summaries for sharing
3. **Reading lists**: Save webpage content for offline reading
4. **Content analysis**: Extract text for processing
5. **Citation gathering**: Grab title, URL, and content in one click

## 🔒 Privacy & Permissions

### Why the extension needs permissions:
- **sidePanel**: To display the side panel interface
- **activeTab**: To read the current tab's title and URL
- **tabs**: To detect when you switch tabs
- **host_permissions**: To run content script and extract text

### What data is collected?
- **None!** All processing happens locally in your browser
- No data is sent to external servers
- No analytics or tracking

## 📦 Files Structure

```
build/
├── sidepanel.html       # Side panel UI
├── sidepanel.bundle.js  # Side panel React app
├── background.bundle.js # Background service worker
├── contentScript.bundle.js # Content extraction script
└── manifest.json        # Extension configuration
```

## 🎓 Developer Info

Built with:
- ⚛️ React 18
- 📦 Webpack 5
- 🎨 Pure CSS (no frameworks)
- 🔧 Chrome Extension Manifest V3
- 🚀 Side Panel API (Chrome 114+)

## 🆘 Support

If you encounter issues:
1. Check Chrome version (must be 114+)
2. Look at browser console (F12)
3. Reload the extension
4. Rebuild: `npm run build`

---

**Enjoy your new Page Summary extension!** 🎉

