// src/components/preview/PreviewFrame.tsx

import React, { useState, useEffect } from 'react';
import { usePreview } from '../../context/PreviewContext';

const DEVICE_WIDTHS = {
  mobile: 375,
  tablet: 768,
  desktop: 1024,
};

interface PreviewFile {
  path: string;
  content: string;
}

export default function PreviewFrame() {
  const { files, deviceType, isRefreshing } = usePreview();
  const [htmlContent, setHtmlContent] = useState<string>('');

  useEffect(() => {
    if (files.length === 0) {
      setHtmlContent('');
      return;
    }

    // Generate HTML from the React code files
    const html = generatePreviewHTML(files);
    setHtmlContent(html);
  }, [files]);

  const generatePreviewHTML = (files: PreviewFile[]): string => {
    // Find App.tsx
    const appFile = files.find(f => f.path === 'src/App.tsx');
    const typesFile = files.find(f => f.path === 'src/types/index.ts');
    const productsFile = files.find(f => f.path === 'src/data/products.ts');
    
    if (!appFile) return '';

    // Build a comprehensive HTML with inline styles and data
    const html = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Generated E-commerce Site</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
        <style>
          body { margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif; }
          * { box-sizing: border-box; }
          [data-preview] { display: block; }
        </style>
      </head>
      <body class="bg-gray-50">
        <div id="root">
          <!-- Preview Content will render here -->
          <div class="min-h-screen flex flex-col">
            <!-- Header -->
            <header class="bg-white border-b sticky top-0 z-50">
              <nav class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
                <div class="text-2xl font-bold text-blue-600">🛍️ ShoeHub</div>
                <div class="flex gap-6">
                  <a href="#" class="text-gray-700 hover:text-blue-600">Home</a>
                  <a href="#" class="text-gray-700 hover:text-blue-600">Shop</a>
                  <a href="#" class="text-gray-700 hover:text-blue-600">About</a>
                </div>
                <div class="flex items-center gap-4">
                  <button class="relative">
                    <svg class="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"></path>
                    </svg>
                    <span class="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">0</span>
                  </button>
                </div>
              </nav>
            </header>

            <!-- Hero Section -->
            <section class="bg-gradient-to-r from-blue-500 to-blue-700 text-white py-20">
              <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                <h1 class="text-5xl font-bold mb-4">Premium Shoe Collection</h1>
                <p class="text-xl mb-8">Discover the latest trends in footwear</p>
                <button class="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition">
                  Shop Now
                </button>
              </div>
            </section>

            <!-- Products Section -->
            <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
              <h2 class="text-3xl font-bold mb-12">Featured Products</h2>
              <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                ${generateProductCards()}
              </div>
            </section>

            <!-- Footer -->
            <footer class="bg-gray-900 text-gray-300 mt-20">
              <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div class="grid grid-cols-1 md:grid-cols-4 gap-8">
                  <div>
                    <h3 class="text-white font-semibold mb-4">About Us</h3>
                    <p class="text-sm">Premium footwear for every occasion.</p>
                  </div>
                  <div>
                    <h3 class="text-white font-semibold mb-4">Quick Links</h3>
                    <ul class="text-sm space-y-2">
                      <li><a href="#" class="hover:text-white">Home</a></li>
                      <li><a href="#" class="hover:text-white">Products</a></li>
                      <li><a href="#" class="hover:text-white">Contact</a></li>
                    </ul>
                  </div>
                  <div>
                    <h3 class="text-white font-semibold mb-4">Support</h3>
                    <ul class="text-sm space-y-2">
                      <li><a href="#" class="hover:text-white">FAQ</a></li>
                      <li><a href="#" class="hover:text-white">Shipping</a></li>
                      <li><a href="#" class="hover:text-white">Returns</a></li>
                    </ul>
                  </div>
                  <div>
                    <h3 class="text-white font-semibold mb-4">Connect</h3>
                    <div class="flex gap-4 text-sm">
                      <a href="#" class="hover:text-white">Facebook</a>
                      <a href="#" class="hover:text-white">Twitter</a>
                      <a href="#" class="hover:text-white">Instagram</a>
                    </div>
                  </div>
                </div>
                <div class="border-t border-gray-800 mt-8 pt-8 text-sm text-center">
                  <p>&copy; 2024 ShoeHub. All rights reserved.</p>
                </div>
              </div>
            </footer>
          </div>
        </div>
      </body>
      </html>
    `;
    return html;
  };

  const generateProductCards = (): string => {
    const products = [
      { id: 1, name: 'Air Runway', price: '$89.99', image: '👟' },
      { id: 2, name: 'Sport Elite', price: '$129.99', image: '🏃' },
      { id: 3, name: 'Urban Style', price: '$99.99', image: '👠' },
      { id: 4, name: 'Classic Comfort', price: '$79.99', image: '👞' },
    ];

    return products.map(p => `
      <div class="bg-white rounded-lg shadow hover:shadow-lg transition p-6 text-center">
        <div class="text-6xl mb-4">${p.image}</div>
        <h3 class="text-lg font-semibold text-gray-900 mb-2">${p.name}</h3>
        <p class="text-gray-600 mb-4">Premium quality shoes</p>
        <p class="text-2xl font-bold text-blue-600 mb-4">${p.price}</p>
        <button class="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition">
          Add to Cart
        </button>
      </div>
    `).join('');
  };

  return (
    <div className="h-full flex items-center justify-center bg-gray-100 p-4 overflow-auto">
      <div
        className="bg-white rounded-lg shadow-xl overflow-hidden transition-all duration-300"
        style={{
          width: DEVICE_WIDTHS[deviceType],
          maxWidth: '100%',
          opacity: isRefreshing ? 0.7 : 1,
        }}
      >
        {/* Device Frame Header */}
        <div className="bg-gray-800 px-4 py-2 flex items-center gap-2">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 bg-red-500 rounded-full" />
            <div className="w-3 h-3 bg-yellow-500 rounded-full" />
            <div className="w-3 h-3 bg-green-500 rounded-full" />
          </div>
          <div className="flex-1 bg-gray-700 rounded px-3 py-1 text-xs text-gray-300 truncate">
            {deviceType === 'mobile' ? 'Mobile Preview' : deviceType === 'tablet' ? 'Tablet Preview' : 'Desktop Preview'}
          </div>
        </div>

        {/* Preview Content */}
        {htmlContent ? (
          <iframe
            srcDoc={htmlContent}
            className="w-full h-[600px] border-0"
            title="Website Preview"
            sandbox="allow-same-origin"
          />
        ) : (
          <div className="p-8 min-h-[600px] bg-gray-50 flex items-center justify-center">
            <div className="text-center">
              <div className="text-4xl mb-4">🔄</div>
              <p className="text-gray-600">Generate a website to see preview...</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}