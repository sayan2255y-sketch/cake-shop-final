
import { Link } from "react-router-dom";

function Cart({ cart, setCart }) {
  const getProductId = (item) =>
    String(item._id || item.productId || item.id);

  const increaseQuantity = (id) => {
    setCart((previousCart) =>
      previousCart.map((item) =>
        getProductId(item) === String(id)
          ? {
              ...item,
              quantity: (Number(item.quantity) || 1) + 1
            }
          : item
      )
    );
  };

  const decreaseQuantity = (id) => {
    setCart((previousCart) =>
      previousCart
        .map((item) =>
          getProductId(item) === String(id)
            ? {
                ...item,
                quantity: (Number(item.quantity) || 1) - 1
              }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeProduct = (id) => {
    setCart((previousCart) =>
      previousCart.filter(
        (item) => getProductId(item) !== String(id)
      )
    );
  };

  const formatPrice = (price) =>
    `₹${Number(price || 0).toLocaleString("en-IN")}`;

  const total = cart.reduce(
    (sum, item) =>
      sum + Number(item.price || 0) * Number(item.quantity || 0),
    0
  );

  const totalItems = cart.reduce(
    (sum, item) => sum + Number(item.quantity || 0),
    0
  );

  return (
    <div className="cart-page">
      <div className="container py-5">

        <h1 className="cart-title">
          My Cart
        </h1>

        {cart.length === 0 ? (
          <div className="cart-box empty-cart">
            <h3>Your cart is empty.</h3>

            <p>
              Add some delicious products to continue.
            </p>

            <Link to="/catalog" className="cart-btn">
              Continue Shopping
            </Link>
          </div>
        ) : (
          <>
            {/* Cart Products */}
            <div className="cart-products">
              {cart.map((item) => {
                const productId = getProductId(item);

                return (
                  <div
                    className="cart-box cart-product-row"
                    key={productId}
                  >
                    {/* Image */}
                    <div className="cart-image">
                      <img
                        src={item.image}
                        alt={item.name}
                      />
                    </div>

                    {/* Details */}
                    <div className="cart-details">
                      <p className="catalog-category">
                        {(item.category || "").toUpperCase()}
                      </p>

                      <h2>{item.name}</h2>

                      <p className="cart-price">
                        {formatPrice(item.price)}
                      </p>

                      <p>
                        <strong>Quantity:</strong>

                        <button
                          type="button"
                          className="quantity-btn"
                          onClick={() => decreaseQuantity(productId)}
                        >
                          −
                        </button>

                        <span className="quantity-number">
                          {item.quantity}
                        </span>

                        <button
                          type="button"
                          className="quantity-btn"
                          onClick={() => increaseQuantity(productId)}
                        >
                          +
                        </button>
                      </p>

                      <button
                        type="button"
                        className="remove-btn"
                        onClick={() => removeProduct(productId)}
                      >
                        Remove
                      </button>
                    </div>

                    {/* Product Total */}
                    <div className="cart-total">
                      <p>Product Total</p>

                      <h3>
                        {formatPrice(
                          Number(item.price) * Number(item.quantity)
                        )}
                      </h3>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Cart Summary */}
            <div className="cart-summary">
              <div>
                <p>
                  Total Items:{" "}
                  <strong>{totalItems}</strong>
                </p>

                <h2>
                  Grand Total: {formatPrice(total)}
                </h2>
              </div>

              <div className="cart-summary-buttons">
                <Link
                  to="/catalog"
                  className="continue-shopping-btn"
                >
                  Continue Shopping
                </Link>

                <Link
                  to="/checkout"
                  className="cart-btn"
                >
                  Proceed to Checkout
                </Link>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Cart;
