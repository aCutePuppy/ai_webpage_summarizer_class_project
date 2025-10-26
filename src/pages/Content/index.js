import { printLine } from './modules/print';

console.log('Content script works!');
console.log('Must reload extension for modifications to take effect.');

printLine("Using the 'printLine' function from the Print Module");

// Function to extract main text content from the page
function extractMainText() {
  // Clone the document to avoid modifying the actual page
  const clone = document.cloneNode(true);
  
  // Remove unwanted elements
  const elementsToRemove = [
    'script',
    'style',
    'noscript',
    'iframe',
    'nav',
    'header',
    'footer',
    'aside',
    '.advertisement',
    '.ads',
    '.menu',
    '.sidebar',
    '[role="navigation"]',
    '[role="complementary"]',
  ];
  
  elementsToRemove.forEach((selector) => {
    const elements = clone.querySelectorAll(selector);
    elements.forEach((el) => el.remove());
  });
  
  // Get text from main content areas (prioritize these)
  const mainSelectors = [
    'article',
    'main',
    '[role="main"]',
    '.content',
    '.main-content',
    '#content',
    '#main',
  ];
  
  let mainText = '';
  
  // Try to find main content area
  for (const selector of mainSelectors) {
    const mainElement = clone.querySelector(selector);
    if (mainElement) {
      mainText = mainElement.innerText || mainElement.textContent || '';
      if (mainText.trim().length > 100) {
        break;
      }
    }
  }
  
  // Fallback to body if no main content found
  if (!mainText || mainText.trim().length < 100) {
    mainText = clone.body?.innerText || clone.body?.textContent || '';
  }
  
  // Clean up the text
  mainText = mainText
    .replace(/\s+/g, ' ') // Replace multiple spaces with single space
    .replace(/\n\s*\n/g, '\n\n') // Remove excessive line breaks
    .trim();
  
  // Limit text length to reasonable size (first 5000 characters)
  if (mainText.length > 5000) {
    mainText = mainText.substring(0, 5000) + '...';
  }
  
  return mainText;
}

// Listen for messages from the side panel
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getPageContent') {
    try {
      const text = extractMainText();
      sendResponse({
        text: text,
        success: true,
      });
    } catch (error) {
      console.error('Error extracting page content:', error);
      sendResponse({
        text: 'Error extracting page content',
        success: false,
      });
    }
  }
  return true; // Keep the message channel open for async response
});
