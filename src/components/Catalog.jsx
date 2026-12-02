
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiUrl } from "../api";

function Catalog({ cart, setCart }) {
  const [activeCategory, setActiveCategory] = useState("Cakes");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load products from the live backend API
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch(apiUrl("/product"));

        if (!response.ok) {
          throw new Error("Failed to load products");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
          throw new Error("Invalid product data received");
        }

        setProducts(data);
      } catch (err) {
        console.error("Product loading error:", err);
        setError("Products load হচ্ছে না। Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const categories = [
    "Cakes",
    "Cupcakes",
    "Bread",
    "Bakery",
    "Candies"
  ];

  // Case-insensitive category filtering
  const filteredProducts = products.filter(
    (product) =>
      product.category?.toLowerCase() === activeCategory.toLowerCase()
  );

  // Add product to cart using MongoDB ObjectId
  const addToCart = (product) => {
    if (!product._id) {
      alert("Product ID missing. Please refresh the page.");
      return;
    }

    setCart((previousCart) => {
      const productId = String(product._id);

      const existingProduct = previousCart.find(
        (item) =>
          String(item._id || item.productId || item.id) === productId
      );

      if (existingProduct) {
        return previousCart.map((item) =>
          String(item._id || item.productId || item.id) === productId
            ? {
                ...item,
                _id: productId,
                productId: productId,
                id: productId,
                quantity: (Number(item.quantity) || 1) + 1
              }
            : item
        );
      }

      return [
        ...previousCart,
        {
          ...product,
          _id: productId,
          productId: productId,
          id: productId,
          quantity: 1
        }
      ];
    });

    alert(`${product.name} added to cart!`);
  };

  return (
    <div className="catalog-page">
      <div className="container py-5">

        {/* Heading */}
        <div className="text-center mb-5">
          <p className="category-text">OUR COLLECTION</p>

          <h1 className="catalog-title">
            Cake Catalog
          </h1>

          <p className="catalog-description">
            Explore our delicious collection of premium
            cakes and bakery products made for every
            special occasion.
          </p>
        </div>

        {/* Categories */}
        <div className="catalog-categories">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              className={
                activeCategory === category
                  ? "category-btn active"
                  : "category-btn"
              }
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Loading */}
        {loading && (
          <p className="text-center mt-5">
            Loading products...
          </p>
        )}

        {/* Error */}
        {!loading && error && (
          <p className="text-center text-danger mt-5">
            {error}
          </p>
        )}

        {/* Products */}
        {!loading && !error && (
          <div className="row g-4 mt-4">
            {filteredProducts.length === 0 ? (
              <div className="col-12 text-center">
                <p>No products found in this category.</p>
              </div>
            ) : (
              filteredProducts.map((product) => (
                <div
                  className="col-md-4"
                  key={product._id}
                >
                  <div className="catalog-card">

                    <div className="catalog-image">
                      <img
                        src={product.image}
                        alt={product.name}
                      />
                    </div>

                    <div className="catalog-details">
                      <p className="catalog-category">
                        {product.category.toUpperCase()}
                      </p>

                      <h3>{product.name}</h3>

                      <div className="catalog-rating">
                        ★★★★★
                      </div>

                      <div className="catalog-bottom">
                        <strong>
                          ₹{Number(product.price).toLocaleString("en-IN")}
                        </strong>

                        <button
                          type="button"
                          className="view-product-btn"
                          onClick={() => addToCart(product)}
                        >
                          Add to Cart
                        </button>
                      </div>

                      <div className="mt-3">
                        <Link
                          to={`/product?id=${product._id}`}
                          className="view-details-link"
                        >
                          View Product →
                        </Link>
                      </div>

                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

      </div>
    </div>
  );
}

export default Catalog;
