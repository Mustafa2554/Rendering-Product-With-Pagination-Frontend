# ElectroMart — Electronics Store Frontend

ElectroMart is a responsive React storefront designed for browsing electronics and tech products. It connects to a backend REST API to dynamically fetch, paginate, and display product catalogs with graceful loading states, error recovery, and custom image fallbacks.

## [Live Demo](https://rendering-product-frontend.vercel.app/#products)

## Features

- **Server-Side Pagination:** Supports page-by-page navigation (`5` items per page by default) with smooth scrolling to the products section.
- **Loading Skeletons:** Displays placeholder cards (`ProductSkeleton`) while data is being fetched.
- **Error Handling & Retry:** Catches network or API errors, cancels stale requests using `AbortController`, and provides a **Try again** button.
- **Smart Image Fallbacks:** Filters out known broken image IDs, handles `onError` events, optimizes Unsplash URLs (`w=1000`, `q=85`), and renders custom initials artwork (`ProductArtwork`) when an image is unavailable.
- **Stock & Price Formatting:** Formats prices in PKR (`Rs. ...`) and shows real-time stock availability badges.

## Project Structure

- `src/App.jsx` (or `App.js`): Main application component containing data fetching, pagination logic, `ProductCard`, `ProductSkeleton`, and `ProductArtwork`.
- `src/App.css`: Styling for the navbar, hero section, product grid, pagination, and fallback states.
