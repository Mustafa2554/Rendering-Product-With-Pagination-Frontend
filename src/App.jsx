import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "http://localhost:5000/api/product";
const PAGE_SIZE = 5;
const INVALID_IMAGE_IDS = [
  "photo-1695048133142-1a20484d2569",
  "photo-1707227156488-88844c772f19",
  "photo-1696446701796-da61225697cc",
];

function App() {
  const [products, setProducts] = useState([]);
  const [page, setPage] = useState(1);
  const [retryCount, setRetryCount] = useState(0);
  const [totalProducts, setTotalProducts] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const totalPages = Math.ceil(totalProducts / PAGE_SIZE);
  const pageNumbers = Array.from(
    { length: totalPages },
    (_, index) => index + 1,
  );

  useEffect(() => {
    const controller = new AbortController();

    async function fetchProducts() {
      try {
        setLoading(true);
        setError("");

        const query = new URLSearchParams({
          page: String(page),
          limit: String(PAGE_SIZE),
        });
        const response = await fetch(`${API_URL}?${query}`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Unable to fetch products (${response.status}).`);
        }

        const data = await response.json();
        const fetchedProducts = Array.isArray(data.products)
          ? data.products
          : Array.isArray(data.product)
            ? data.product
            : null;

        if (!fetchedProducts || data.success === false) {
          throw new Error(data.message || "The product response is invalid.");
        }

        const reportedTotal = [
          data.pagination?.totalProducts,
          data.pagination?.total,
          data.totalProducts,
          data.total,
          data.count,
          typeof data.product === "number" ? data.product : null,
        ].find(
          (value) =>
            value !== null &&
            value !== undefined &&
            value !== "" &&
            Number.isFinite(Number(value)) &&
            Number(value) >= 0,
        );
        const reportedPageCount = [
          data.pagination?.totalPages,
          data.totalPages,
        ].find(
          (value) =>
            value !== null &&
            value !== undefined &&
            value !== "" &&
            Number.isFinite(Number(value)) &&
            Number(value) >= 0,
        );

        setProducts(fetchedProducts);
        setTotalProducts(
          reportedTotal !== undefined
            ? Number(reportedTotal)
            : reportedPageCount !== undefined
              ? Number(reportedPageCount) * PAGE_SIZE
              : fetchedProducts.length,
        );
      } catch (fetchError) {
        if (fetchError.name !== "AbortError") {
          setError(fetchError.message || "Unable to fetch products.");
          setProducts([]);
          setTotalProducts(0);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchProducts();

    return () => controller.abort();
  }, [page, retryCount]);

  const changePage = (nextPage) => {
    if (nextPage >= 1 && nextPage <= totalPages && nextPage !== page) {
      setPage(nextPage);
      document.getElementById("products")?.scrollIntoView({ block: "start" });
    }
  };

  return (
    <div className="store">
      <nav className="navbar" aria-label="Main navigation">
        <div className="nav-container">
          <a href="#home" className="logo" aria-label="ElectroMart home">
            <span className="logo-icon" aria-hidden="true">
              E
            </span>
            Electro<span>Mart</span>
          </a>

          <div className="nav-links">
            <a href="#home">Home</a>
            <a href="#products">Products</a>
            <a href="#products">Shop</a>
          </div>

          <span className="store-label">Electronics Store</span>
        </div>
      </nav>

      <section className="hero" id="home">
        <div className="hero-content">
          <span className="hero-tag">TECH THAT MOVES YOU</span>
          <h1>
            Find your next
            <br />
            <span>favorite device.</span>
          </h1>
          <p>
            Shop thoughtfully selected electronics, everyday essentials, and the
            latest technology.
          </p>
          <a href="#products" className="hero-btn">
            Explore products <span aria-hidden="true">→</span>
          </a>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="hero-orbit orbit-one"></div>
          <div className="hero-orbit orbit-two"></div>
          <div className="hero-device">
            <span>EM</span>
            <strong>
              TECH
              <br />
              FOR EVERY DAY
            </strong>
          </div>
          <span className="hero-spark spark-one">✳</span>
          <span className="hero-spark spark-two">✦</span>
        </div>
      </section>

      <main className="main-content" id="products">
        <div className="section-header">
          <div>
            <span className="section-tag">CURATED FOR YOU</span>
            <h2>Popular products</h2>
            <p>Good gear. Great value. Ready for your everyday.</p>
          </div>
          <div className="product-count" aria-live="polite">
            <strong>{totalProducts}</strong>
            <span>
              {totalProducts === 1 ? "Product" : "Products"} available
            </span>
          </div>
        </div>

        {error && (
          <div className="error-message" role="alert">
            <strong>We couldn&apos;t load the products.</strong>
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setRetryCount((current) => current + 1)}
            >
              Try again
            </button>
          </div>
        )}

        {loading ? (
          <div
            className="product-grid"
            aria-label="Loading products"
            aria-busy="true"
          >
            {Array.from({ length: PAGE_SIZE }, (_, index) => (
              <ProductSkeleton key={index} />
            ))}
          </div>
        ) : (
          <>
            <div className="product-grid">
              {products.map((product, index) => (
                <ProductCard
                  key={product._id || `${product.name}-${index}`}
                  product={product}
                  index={(page - 1) * PAGE_SIZE + index}
                />
              ))}
            </div>

            {products.length === 0 && !error && (
              <div className="empty-state">
                <span aria-hidden="true">◇</span>
                <strong>No products to show just yet</strong>
                <p>Please check back soon for new arrivals.</p>
              </div>
            )}

            {totalPages > 0 && (
              <nav className="pagination-wrapper" aria-label="Product pages">
                <p className="pagination-info">
                  Showing {products.length ? (page - 1) * PAGE_SIZE + 1 : 0}–
                  {(page - 1) * PAGE_SIZE + products.length} of {totalProducts}{" "}
                  products
                </p>
                <div className="pagination">
                  <button
                    className="page-arrow"
                    type="button"
                    onClick={() => changePage(page - 1)}
                    disabled={page === 1 || loading}
                    aria-label="Go to previous page"
                  >
                    <span aria-hidden="true">←</span> Previous
                  </button>

                  {pageNumbers.map((number) => (
                    <button
                      key={number}
                      className={
                        page === number ? "page-number active" : "page-number"
                      }
                      type="button"
                      onClick={() => changePage(number)}
                      disabled={loading}
                      aria-current={page === number ? "page" : undefined}
                      aria-label={`Go to page ${number}`}
                    >
                      {number}
                    </button>
                  ))}

                  <button
                    className="page-arrow"
                    type="button"
                    onClick={() => changePage(page + 1)}
                    disabled={page === totalPages || loading}
                    aria-label="Go to next page"
                  >
                    Next <span aria-hidden="true">→</span>
                  </button>
                </div>
              </nav>
            )}
          </>
        )}
      </main>

      <footer className="footer">
        <a href="#home" className="logo" aria-label="ElectroMart home">
          <span className="logo-icon" aria-hidden="true">
            E
          </span>
          Electro<span>Mart</span>
        </a>
        <p>© 2026 ElectroMart. All rights reserved.</p>
      </footer>
    </div>
  );
}

function ProductSkeleton() {
  return (
    <article className="product-card skeleton-card" aria-hidden="true">
      <div className="skeleton skeleton-image"></div>
      <div className="product-details">
        <div className="skeleton skeleton-title"></div>
        <div className="skeleton skeleton-price"></div>
        <div className="skeleton skeleton-stock"></div>
      </div>
    </article>
  );
}

function ProductCard({ product, index }) {
  const [imageError, setImageError] = useState(false);
  const stock = Number(product.stockAvaliable ?? product.stockAvailable) || 0;
  const price = Number(product.price);
  const imageIsInvalid = INVALID_IMAGE_IDS.some((id) =>
    product.imgurl?.includes(id),
  );

  return (
    <article className="product-card">
      <div className="product-image">
        <span className="product-number">
          #{String(index + 1).padStart(2, "0")}
        </span>
        {!imageError && product.imgurl && !imageIsInvalid ? (
          <img
            src={getProductImageUrl(product.imgurl)}
            alt={product.name || "Product"}
            loading="lazy"
            decoding="async"
            onError={() => setImageError(true)}
          />
        ) : (
          <ProductArtwork name={product.name || "Electronics"} />
        )}
      </div>
      <div className="product-details">
        <h3>{product.name || "Unnamed product"}</h3>
        <div className="price">
          {Number.isFinite(price)
            ? `Rs. ${price.toLocaleString("en-PK")}`
            : "Price unavailable"}
        </div>
        <div className="product-bottom">
          <span className={stock > 0 ? "stock available" : "stock unavailable"}>
            <span className="stock-dot"></span>
            {stock > 0 ? `${stock} in stock` : "Out of stock"}
          </span>
          <span className="product-arrow" aria-hidden="true">
            ↗
          </span>
        </div>
      </div>
    </article>
  );
}

function getProductImageUrl(url) {
  if (!url.startsWith("https://images.unsplash.com/")) {
    return url;
  }

  const imageUrl = new URL(url);
  imageUrl.searchParams.set("w", "1000");
  imageUrl.searchParams.set("q", "85");
  return imageUrl.toString();
}

function ProductArtwork({ name }) {
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  return (
    <div
      className="product-artwork"
      role="img"
      aria-label={`${name} product artwork`}
    >
      <div className="artwork-ring"></div>
      <div className="artwork-phone">
        <div className="artwork-screen">
          <span>{initials}</span>
        </div>
      </div>
      <span className="artwork-name">{name}</span>
    </div>
  );
}

export default App;
