
import React, { useState, useEffect } from "react";
import { useLocation, useSearchParams, Link } from "react-router-dom";

function ProductDetails({ cart, setCart }) {
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const requestedId = searchParams.get("id");

  const [product, setProduct] = useState(
    location.state?.product || null
  );

  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [quantity, setQuantity] = useState(1);

  // Backend API URL
  const API_URL = "https://cake-shop-api-7m13.onrender.com";

  // Fetch product from backend
  useEffect(() => {
    let isMounted = true;

    const fetchProduct = async () => {
      if (!requestedId) {
        if (isMounted) {
          setProduct(location.state?.product || null);
          setLoading(false);
        }
        return;
      }

      try {
        setLoading(true);
        setErrorMessage("");

        const response = await fetch(`${API_URL}/product`);

        if (!response.ok) {
          throw new Error(`Server Error: ${response.status}`);
        }

        const data = await response.json();

        let products = [];

        if (Array.isArray(data)) {
          products = data;
        } else if (Array.isArray(data.products)) {
          products = data.products;
        } else if (Array.isArray(data.data)) {
          products = data.data;
        }

        const selectedProduct = products.find((item) => {
          const id = String(
            item._id || item.productId || item.id || ""
          );

          return id === String(requestedId);
        });

        if (!selectedProduct) {
          throw new Error("Product not found in database");
        }

        if (isMounted) {
          setProduct(selectedProduct);
        }
      } catch (error) {
        console.error("Product Details Error:", error);

        if (isMounted) {
          setProduct(null);
          setErrorMessage(error.message || "Unable to load product");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchProduct();

    return () => {
      isMounted = false;
    };
  }, [requestedId]);

  // Reset quantity when product changes
  useEffect(() => {
    setQuantity(1);
  }, [product?._id]);

  const formatPrice = (price) => {
    return `₹${Number(price || 0).toLocaleString("en-IN")}`;
  };

  // Loading screen
  if (loading) {
    return (
      <div className="product-page">
        <div className="container py-5 text-center">
          <h3>Loading Product...</h3>
        </div>
      </div>
    );
  }

  // Product not found
  if (!product) {
    return (
      <div className="product-page">
        <div className="container py-5 text-center">
          <h2>Unable to Load Product</h2>

          <p>
            {errorMessage || "Please select a product from our catalog."}
          </p>

          <Link to="/catalog" className="cart-btn">
            Back to Catalog
          </Link>
        </div>
      </div>
    );
  }

  const productId = String(
    product._id || product.productId || product.id || ""
  );

  const increaseQuantity = () => {
    setQuantity((previous) => previous + 1);
  };

  const decreaseQuantity = () => {
    setQuantity((previous) =>
      previous > 1 ? previous - 1 : 1
    );
  };

  // Add product to cart
  const addToCart = () => {
    if (!productId) {
      alert("Product ID missing.");
      return;
    }

    setCart((previousCart) => {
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
                quantity:
                  (Number(item.quantity) || 1) + quantity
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
          quantity: quantity
        }
      ];
    });

    alert(`${product.name} added to cart!`);
  };

  const totalPrice = Number(product.price || 0) * quantity;

  return (
    <div className="product-page">
      <div className="container py-5">

        {/* Back to Catalog */}
        <div className="mb-4">
          <Link to="/catalog" className="view-details-link">
            ← Back to Catalog
          </Link>
        </div>

        <div className="row align-items-center">

          {/* PRODUCT IMAGE */}
          <div className="col-md-6 text-center mb-4 mb-md-0">
            <div className="product-image-box">
              <img
                className="product-main-image"
                src={product.image}
                alt={product.name || "Cake Product"}
              />
            </div>
          </div>

          {/* PRODUCT INFORMATION */}
          <div className="col-md-6">

            <p className="category-text">
              {(product.category || "").toUpperCase()}
            </p>

            <h1 className="product-title">
              {product.name}
            </h1>

            <div className="rating">
              ★★★★★ <span>(5.0)</span>
            </div>

            <h2 className="product-price">
              {formatPrice(product.price)}
            </h2>

            <p className="product-description">
              {product.description ||
                "A delicious bakery product made with quality ingredients."}
            </p>

            <hr />

            {/* PRODUCT DETAILS */}
            <div className="product-info">

              <p>
                <strong>Product ID:</strong> {productId}
              </p>

              <p>
                <strong>Category:</strong> {product.category || "Bakery"}
              </p>

              <p>
                <strong>Weight / Size:</strong> As packed
              </p>

              <p>
                <strong>Flavour:</strong> Special
              </p>

              <p>
                <strong>Availability:</strong>{" "}
                <span className="available">In Stock</span>
              </p>

            </div>

            <hr />

            {/* PRODUCT HIGHLIGHTS */}
            <div className="product-highlights">
              <h4>Product Highlights</h4>

              <ul>
                <li>Quality ingredients</li>
                <li>Delicious taste</li>
                <li>Freshly prepared bakery product</li>
              </ul>
            </div>

            <hr />

            {/* QUANTITY */}
            <div className="quantity-section">
              <strong>Quantity:</strong>

              <button
                type="button"
                className="quantity-btn"
                onClick={decreaseQuantity}
              >
                −
              </button>

              <span className="quantity-number">
                {quantity}
              </span>

              <button
                type="button"
                className="quantity-btn"
                onClick={increaseQuantity}
              >
                +
              </button>
            </div>

            {/* TOTAL PRICE */}
            <h4 className="mt-3">
              Total Price: {formatPrice(totalPrice)}
            </h4>

            {/* ACTION BUTTONS */}
            <div className="mt-4">

              <button
                type="button"
                className="cart-btn"
                onClick={addToCart}
              >
                Add to Cart
              </button>

              <Link to="/cart" className="wishlist-btn">
                View Cart
              </Link>

            </div>

          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductDetails;
