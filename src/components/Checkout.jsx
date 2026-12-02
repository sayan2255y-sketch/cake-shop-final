
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiUrl } from "../api";

function loadRazorpay() {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";

    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
}

function Checkout({ cart, setCart, setOrders }) {
  const navigate = useNavigate();

  const [customer, setCustomer] = useState({
    name: "",
    email: "",
    phone: "",
    address: ""
  });

  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [loading, setLoading] = useState(false);

  const total = cart.reduce(
    (sum, item) =>
      sum + Number(item.price) * Number(item.quantity),
    0
  );

  const handleChange = (event) => {
    const { name, value } = event.target;

    setCustomer((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // GET MONGODB PRODUCT IDS
  const getProducts = () => {
    const products = cart.map((item) => {
      const productId =
        item._id || item.productId || item.id;

      return {
        productId: String(productId || ""),
        quantity: Number(item.quantity)
      };
    });

    if (
      products.some(
        (item) =>
          !/^[a-fA-F0-9]{24}$/.test(item.productId) ||
          !Number.isInteger(item.quantity) ||
          item.quantity < 1
      )
    ) {
      throw new Error(
        "Product ID is invalid. Please refresh the catalog and add the cake again."
      );
    }

    return products;
  };

  // SEND CONFIRMATION EMAIL
  const sendConfirmationEmail = async (orderProducts) => {
    try {
      const response = await fetch(apiUrl("/email/confirm"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          customerName: customer.name.trim(),
          customerEmail: customer.email.trim(),
          phone: customer.phone.trim(),
          address: customer.address.trim(),
          items: orderProducts.map((item) => ({
            name: item.name,
            quantity: item.quantity,
            price: item.price
          }))
        })
      });

      const result = await response.json();

      return response.ok && result.success;
    } catch (error) {
      console.error("Email sending error:", error);
      return false;
    }
  };

  // SAVE ORDER IN FRONTEND
  const saveOrderInFrontend = (order, orderTotal) => {
    const newOrder = {
      id: order._id,
      orderId: order.orderId,
      date: new Date().toLocaleDateString(),
      customer: { ...customer },
      products: order.products || [...cart],
      total: orderTotal,
      status: "Order Placed",
      paymentMethod,
      paymentStatus:
        paymentMethod === "COD" ? "Pending" : "Paid"
    };

    setOrders((previous) => [
      newOrder,
      ...previous
    ]);

    setCart([]);
  };

  // CASH ON DELIVERY
  const placeCODOrder = async () => {
    const products = getProducts();

    const response = await fetch(apiUrl("/payment/cod-order"), {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        customer: {
          name: customer.name.trim(),
          email: customer.email.trim(),
          phone: customer.phone.trim(),
          address: customer.address.trim()
        },
        products
      })
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(
        result.message || "Unable to place COD order."
      );
    }

    const order = result.order;

    saveOrderInFrontend(order, order.total);

    const emailSent = await sendConfirmationEmail(
      order.products || cart
    );

    alert(
      emailSent
        ? "Order placed successfully! Confirmation emails sent to customer and admin."
        : "Order placed successfully! However, confirmation email could not be sent."
    );

    navigate("/orders");
  };

  // RAZORPAY ONLINE PAYMENT
  const placeOnlineOrder = async () => {
    const scriptLoaded = await loadRazorpay();

    if (!scriptLoaded) {
      throw new Error(
        "Razorpay payment window could not load."
      );
    }

    const products = getProducts();

    const response = await fetch(
      apiUrl("/payment/create-order"),
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          customer: {
            name: customer.name.trim(),
            email: customer.email.trim(),
            phone: customer.phone.trim(),
            address: customer.address.trim()
          },
          products
        })
      }
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(
        result.message || "Unable to create payment order."
      );
    }

    const key = import.meta.env.VITE_RAZORPAY_KEY_ID;

    if (!key) {
      throw new Error(
        "Razorpay Key ID missing. Check frontend environment variables."
      );
    }

    const options = {
      key,
      amount: result.order.amount,
      currency: result.order.currency,
      name: "Cake Shop",
      description: "Cake Order Payment",
      order_id: result.order.id,

      prefill: {
        name: customer.name,
        email: customer.email,
        contact: customer.phone
      },

      theme: {
        color: "#d63384"
      },

      handler: async function (paymentResponse) {
        setLoading(true);

        try {
          const verifyResponse = await fetch(
            apiUrl("/payment/verify-payment"),
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json"
              },
              body: JSON.stringify(paymentResponse)
            }
          );

          const verifyResult = await verifyResponse.json();

          if (
            !verifyResponse.ok ||
            !verifyResult.success
          ) {
            throw new Error(
              verifyResult.message ||
              "Payment verification failed."
            );
          }

          const orderProducts = cart.map((item) => ({
            name: item.name,
            quantity: item.quantity,
            price: item.price,
            image: item.image
          }));

          saveOrderInFrontend(
            {
              _id: result.customerOrderId,
              orderId: "EC" + Date.now(),
              products: orderProducts
            },
            result.amount
          );

          const emailSent = await sendConfirmationEmail(
            orderProducts
          );

          alert(
            emailSent
              ? "Payment successful! Confirmation emails sent."
              : "Payment successful! But confirmation email could not be sent."
          );

          navigate("/orders");

        } catch (error) {
          console.error(
            "Payment verification error:",
            error
          );

          alert(
            "Payment verification problem: " +
            error.message +
            ". Please contact the shop before trying to pay again."
          );

          setLoading(false);
        }
      },

      modal: {
        ondismiss: function () {
          setLoading(false);
        }
      }
    };

    const paymentWindow = new window.Razorpay(options);

    paymentWindow.on(
      "payment.failed",
      function (response) {
        console.error(
          "Razorpay payment failed:",
          response.error
        );

        alert(
          response.error.description ||
          "Payment failed. Please try again."
        );

        setLoading(false);
      }
    );

    paymentWindow.open();
  };

  // PLACE ORDER
  const placeOrder = async () => {
    if (!cart.length) {
      alert("Your cart is empty!");
      return;
    }

    if (
      !customer.name.trim() ||
      !customer.email.trim() ||
      !customer.phone.trim() ||
      !customer.address.trim()
    ) {
      alert("Please fill all customer details.");
      return;
    }

    if (loading) return;

    setLoading(true);

    try {
      if (paymentMethod === "COD") {
        await placeCODOrder();
      } else {
        await placeOnlineOrder();
      }
    } catch (error) {
      console.error("Checkout Error:", error);

      alert("Checkout failed: " + error.message);

      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="checkout-page">
        <div className="container py-5">
          <div className="checkout-box text-center">
            <h2>Your cart is empty</h2>
            <p>Please add products before checkout.</p>

            <button
              className="cart-btn"
              onClick={() => navigate("/catalog")}
            >
              Go to Catalog
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <div className="container py-5">
        <h1 className="checkout-title">Checkout</h1>

        <div className="row g-4">

          {/* CUSTOMER DETAILS */}
          <div className="col-md-7">
            <div className="checkout-box">
              <h3>Customer Details</h3>

              <div className="mb-3">
                <label className="form-label">
                  Full Name
                </label>

                <input
                  type="text"
                  name="name"
                  value={customer.name}
                  onChange={handleChange}
                  className="form-control"
                  placeholder="Enter your name"
                />
              </div>

              <div className="mb-3">
                <label className="form-label">
                  Email
                </label>

                <input
                  type="email"
                  name="email"
                  value={customer.email}
                  onChange={handleChange}
                  className="form-control"
                  placeholder="Enter your email"
                />
              </div>

              <div className="mb-3">
                <label className="form-label">
                  Phone Number
                </label>

                <input
                  type="tel"
                  name="phone"
                  value={customer.phone}
                  onChange={handleChange}
                  className="form-control"
                  placeholder="Enter your phone number"
                />
              </div>

              <div className="mb-3">
                <label className="form-label">
                  Delivery Address
                </label>

                <textarea
                  name="address"
                  value={customer.address}
                  onChange={handleChange}
                  className="form-control"
                  rows="4"
                  placeholder="Enter your delivery address"
                />
              </div>
            </div>
          </div>

          {/* ORDER SUMMARY */}
          <div className="col-md-5">
            <div className="checkout-box">
              <h3>Order Summary</h3>

              {cart.map((item) => (
                <div
                  className="checkout-product"
                  key={
                    item._id ||
                    item.productId ||
                    item.id
                  }
                >
                  <img
                    src={item.image}
                    alt={item.name}
                  />

                  <div>
                    <h5>{item.name}</h5>
                    <p>Quantity: {item.quantity}</p>
                    <p>
                      ₹{item.price * item.quantity}
                    </p>
                  </div>
                </div>
              ))}

              <hr />

              <div className="checkout-total">
                <strong>Total:</strong>
                <strong>₹{total}</strong>
              </div>

              {/* PAYMENT METHOD */}
              <h4 className="mt-4">
                Select Payment Method
              </h4>

              <div className="border rounded p-3 mb-3">
                <label className="d-flex align-items-center gap-2">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="COD"
                    checked={paymentMethod === "COD"}
                    onChange={(event) =>
                      setPaymentMethod(event.target.value)
                    }
                  />

                  <strong>
                    Pay on Delivery (Cash on Delivery)
                  </strong>
                </label>

                <small className="text-muted">
                  Pay when your cake is delivered.
                </small>
              </div>

              <div className="border rounded p-3 mb-3">
                <label className="d-flex align-items-center gap-2">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="Online"
                    checked={paymentMethod === "Online"}
                    onChange={(event) =>
                      setPaymentMethod(event.target.value)
                    }
                  />

                  <strong>
                    Pay Online (Razorpay)
                  </strong>
                </label>

                <small className="text-muted">
                  Pay securely using Razorpay.
                </small>
              </div>

              <button
                type="button"
                className="place-order-btn"
                onClick={placeOrder}
                disabled={loading}
              >
                {loading
                  ? "Processing..."
                  : paymentMethod === "COD"
                    ? "Place COD Order"
                    : "Pay Now"}
              </button>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default Checkout;
