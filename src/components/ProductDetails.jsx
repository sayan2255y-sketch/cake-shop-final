
function ProductDetails({ cart, setCart }) {
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const requestedId = searchParams.get("id");

  const [product, setProduct] = useState(
    location.state?.product || null
  );

  const [loading, setLoading] = useState(!location.state?.product);
  const [quantity, setQuantity] = useState(1);

  // Fetch product using MongoDB ID when opened from Home or Catalog
  useEffect(() => {
    const fetchProduct = async () => {
      if (!requestedId) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);

        const response = await fetch(apiUrl("/product"));

        if (!response.ok) {
          throw new Error("Unable to load product");
        }

        const products = await response.json();

        const selectedProduct = products.find(
          (item) => String(item._id) === String(requestedId)
        );

        if (!selectedProduct) {
          throw new Error("Product not found");
        }

        setProduct(selectedProduct);
      } catch (error) {
        console.error("Product details error:", error);
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };

    if (
      requestedId &&
      String(product?._id || product?.id) !== String(requestedId)
    ) {
      fetchProduct();
    } else {
      setLoading(false);
    }
  }, [requestedId]);

  // Reset quantity when product changes
  useEffect(() => {
    setQuantity(1);
  }, [product?._id, product?.id]);

  const formatPrice = (price) =>
    `₹${Number(price || 0).toLocaleString("en-IN")}`;

  // Loading
  if (loading) {
    return (
      <div className="product-page">
        <div className="container py-5 text-center">
          <h3>Loading Product...</h3>
        </div>
      </div>
    );
  }

  // Missing product
  if (!product) {
    return (
      <div className="product-page">
        <div className="container py-5 text-center">
          <h2>No Product Selected</h2>
          <p>Please select a product from our catalog.</p>

          <Link to="/catalog" className="cart-btn">
            Back to Catalog
          </Link>
        </div>
      </div>
    );
  }

  // Preserve existing product descriptions for legacy numeric IDs
  const details = productInformation[product.id];

  const productId = String(
    product._id || product.productId || product.id
  );

  const increaseQuantity = () => {
    setQuantity((previous) => previous + 1);
  };

  const decreaseQuantity = () => {
    setQuantity((previous) =>
      previous > 1 ? previous - 1 : 1
    );
  };

  // Add product to cart using MongoDB ObjectId
  const addToCart = () => {
    if (!product._id && !product.productId) {
      alert("Product ID missing. Please refresh the page.");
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
          quantity
        }
      ];
    });

    alert(`${product.name} added to cart!`);
  };

  const totalPrice = Number(product.price) * quantity;

  return (
    <div className="product-page">
      <div className="container py-5">

        {/* Back to Catalog */}
        <div className="mb-4">
          <Link
            to="/catalog"
            className="view-details-link"
          >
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
                alt={product.name}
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
              ★★★★★
              <span> (5.0)</span>
            </div>

            {/* PRODUCT PRICE - INDIAN RUPEES */}
            <h2 className="product-price">
              {formatPrice(product.price)}
            </h2>

            <p className="product-description">
              {details?.description ||
                product.description ||
                "A delicious bakery product made with quality ingredients."}
            </p>

            <hr />

            {/* PRODUCT INFORMATION */}
            <div className="product-info">

              <p>
                <strong>Product ID:</strong>{" "}
                {productId}
              </p>

              <p>
                <strong>Category:</strong>{" "}
                {product.category}
              </p>

              <p>
                <strong>Weight / Size:</strong>{" "}
                {details?.weight || "As packed"}
              </p>

              <p>
                <strong>Flavour:</strong>{" "}
                {details?.flavour || "Special"}
              </p>

              <p>
                <strong>Availability:</strong>{" "}
                <span className="available">
                  In Stock
                </span>
              </p>

            </div>

            <hr />

            {/* PRODUCT HIGHLIGHTS */}
            <div className="product-highlights">
              <h4>Product Highlights</h4>

              <ul>
                {(details?.highlights || [
                  "Quality ingredients",
                  "Delicious taste"
                ]).map((highlight, index) => (
                  <li key={index}>
                    {highlight}
                  </li>
                ))}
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

              <Link
                to="/cart"
                className="wishlist-btn"
              >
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
