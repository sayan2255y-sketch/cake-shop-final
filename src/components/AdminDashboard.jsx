
import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { apiUrl } from "../api";

const styles = {
  page: {
    minHeight: "100vh",
    padding: "30px",
    background: "#fff8f5",
    color: "#35231f",
    fontFamily: "Arial, sans-serif"
  },
  header: {
    background: "linear-gradient(135deg, #6d2937, #a64d63)",
    color: "white",
    padding: "30px",
    borderRadius: "16px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "15px",
    marginBottom: "25px"
  },
  section: {
    background: "white",
    padding: "24px",
    borderRadius: "14px",
    marginBottom: "25px",
    boxShadow: "0 3px 15px rgba(0,0,0,0.06)"
  },
  input: {
    width: "100%",
    padding: "12px",
    marginBottom: "12px",
    border: "1px solid #ddd",
    borderRadius: "7px",
    boxSizing: "border-box",
    fontSize: "14px"
  },
  button: {
    padding: "10px 18px",
    background: "#873b50",
    color: "white",
    border: "none",
    borderRadius: "7px",
    cursor: "pointer",
    fontWeight: "bold"
  },
  deleteButton: {
    padding: "10px 18px",
    background: "#c0392b",
    color: "white",
    border: "none",
    borderRadius: "7px",
    cursor: "pointer",
    marginLeft: "8px"
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
    gap: "18px",
    marginBottom: "25px"
  },
  card: {
    background: "white",
    padding: "22px",
    borderRadius: "13px",
    boxShadow: "0 3px 15px rgba(0,0,0,0.06)",
    borderLeft: "5px solid #a64d63"
  },
  error: {
    color: "#c0392b",
    background: "#fdecea",
    padding: "10px",
    borderRadius: "7px"
  },
  productGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "18px"
  },
  productCard: {
    border: "1px solid #eee",
    padding: "15px",
    borderRadius: "12px",
    background: "#fffdfc"
  },
  smallText: {
    color: "#777",
    fontSize: "13px"
  }
};

function AdminDashboard() {
  const navigate = useNavigate();

  const user = JSON.parse(
    localStorage.getItem("cakeUser") || "null"
  );

  const token = localStorage.getItem("cakeToken");

  const [messages, setMessages] = useState([]);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);

  const [messageLoading, setMessageLoading] = useState(false);
  const [orderLoading, setOrderLoading] = useState(false);
  const [productLoading, setProductLoading] = useState(false);

  const [messageError, setMessageError] = useState("");
  const [orderError, setOrderError] = useState("");
  const [productError, setProductError] = useState("");

  const [updatingOrder, setUpdatingOrder] = useState("");
  const [editingProductId, setEditingProductId] = useState(null);
  const [savingProduct, setSavingProduct] = useState(false);

  const [savingAdmin, setSavingAdmin] = useState(false);
  const [adminError, setAdminError] = useState("");

  const emptyProduct = {
    name: "",
    category: "",
    price: "",
    image: "",
    description: ""
  };

  const emptyAdmin = {
    first_name: "",
    last_name: "",
    email: "",
    password: ""
  };

  const [productForm, setProductForm] = useState(emptyProduct);
  const [adminForm, setAdminForm] = useState(emptyAdmin);

  const statuses = [
    "Order Placed",
    "Processing",
    "Shipped",
    "Delivered",
    "Cancelled"
  ];

  // INDIAN RUPEE PRICE FORMAT

  const formatPrice = (price) =>
    `₹${Number(price || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    })}`;

  // DASHBOARD STATISTICS

  const totalOrders = orders.length;

  const totalRevenue = orders
    .filter((order) => order.status !== "Cancelled")
    .reduce(
      (sum, order) => sum + Number(order.total || 0),
      0
    );

  const pendingOrders = orders.filter(
    (order) =>
      order.status === "Order Placed" ||
      order.status === "Processing"
  ).length;

  const deliveredOrders = orders.filter(
    (order) => order.status === "Delivered"
  ).length;

  // LOAD PRODUCTS

  const loadProducts = async () => {
    setProductLoading(true);
    setProductError("");

    try {
      const response = await fetch(apiUrl("/product"));
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load products");
      }

      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      setProductError(err.message);
    } finally {
      setProductLoading(false);
    }
  };

  // LOAD DASHBOARD DATA

  useEffect(() => {
    if (!user || user.role !== "admin" || !token) return;

    const fetchMessages = async () => {
      setMessageLoading(true);
      setMessageError("");

      try {
        const response = await fetch(apiUrl("/contact"), {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load messages");
        }

        setMessages(Array.isArray(data) ? data : []);
      } catch (err) {
        setMessageError(err.message);
      } finally {
        setMessageLoading(false);
      }
    };

    const fetchOrders = async () => {
      setOrderLoading(true);
      setOrderError("");

      try {
        const response = await fetch(apiUrl("/order"), {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load orders");
        }

        setOrders(Array.isArray(data) ? data : []);
      } catch (err) {
        setOrderError(err.message);
      } finally {
        setOrderLoading(false);
      }
    };

    fetchMessages();
    fetchOrders();
    loadProducts();
  }, [token, user?.role]);

  // PRODUCT INPUT

  const handleProductInput = (e) => {
    const { name, value } = e.target;

    setProductForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // ADMIN INPUT

  const handleAdminInput = (e) => {
    const { name, value } = e.target;

    setAdminForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // LOGOUT

  const handleLogout = () => {
    if (!window.confirm("Are you sure you want to logout?")) {
      return;
    }

    localStorage.removeItem("cakeUser");
    localStorage.removeItem("cakeToken");

    navigate("/login", { replace: true });
  };

  // CREATE ADMIN

  const createAdmin = async (e) => {
    e.preventDefault();
    setSavingAdmin(true);
    setAdminError("");

    try {
      const response = await fetch(
        apiUrl("/user/create-admin"),
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(adminForm)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Admin creation failed");
      }

      setAdminForm(emptyAdmin);
      alert("New Admin created successfully!");
    } catch (err) {
      setAdminError(err.message);
    } finally {
      setSavingAdmin(false);
    }
  };

  // ADD OR UPDATE PRODUCT

  const saveProduct = async (e) => {
    e.preventDefault();
    setSavingProduct(true);
    setProductError("");

    try {
      const isEditing = Boolean(editingProductId);

      const response = await fetch(
        isEditing
          ? apiUrl(`/product/${editingProductId}`)
          : apiUrl("/product"),
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            ...productForm,
            price: Number(productForm.price)
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save product");
      }

      setProductForm(emptyProduct);
      setEditingProductId(null);

      await loadProducts();

      alert(
        isEditing
          ? "Product updated successfully!"
          : "Product added successfully!"
      );
    } catch (err) {
      setProductError(err.message);
    } finally {
      setSavingProduct(false);
    }
  };

  // EDIT PRODUCT

  const editProduct = (product) => {
    setEditingProductId(product._id);

    setProductForm({
      name: product.name || "",
      category: product.category || "",
      price: String(product.price ?? ""),
      image: product.image || "",
      description: product.description || ""
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  // CANCEL PRODUCT EDIT

  const cancelEdit = () => {
    setEditingProductId(null);
    setProductForm(emptyProduct);
  };

  // DELETE PRODUCT

  const deleteProduct = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }

    try {
      const response = await fetch(
        apiUrl(`/product/${id}`),
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Product deletion failed");
      }

      setProducts((previous) =>
        previous.filter((product) => product._id !== id)
      );

      if (editingProductId === id) {
        cancelEdit();
      }

      alert("Product deleted successfully!");
    } catch (err) {
      setProductError(err.message);
    }
  };

  // DELETE CUSTOMER MESSAGE

  const deleteMessage = async (id) => {
    if (!window.confirm("Are you sure you want to delete this message?")) {
      return;
    }

    try {
      const response = await fetch(
        apiUrl(`/contact/${id}`),
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Delete failed");
      }

      setMessages((previous) =>
        previous.filter((message) => message._id !== id)
      );
    } catch (err) {
      alert(err.message);
    }
  };

  // UPDATE ORDER STATUS

  const updateOrderStatus = async (id, status) => {
    setUpdatingOrder(id);
    setOrderError("");

    try {
      const response = await fetch(
        apiUrl(`/order/${id}/status`),
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ status })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Status update failed");
      }

      setOrders((previous) =>
        previous.map((order) =>
          order._id === id
            ? { ...order, ...(data.order || {}), status }
            : order
        )
      );

      alert("Order status updated successfully!");
    } catch (err) {
      setOrderError(err.message);
    } finally {
      setUpdatingOrder("");
    }
  };

  // PROTECT ADMIN DASHBOARD

  if (!user || user.role !== "admin" || !token) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div style={styles.page}>

      {/* HEADER */}

      <div style={styles.header}>
        <div>
          <h1 style={{ margin: "0 0 10px" }}>
            Cake Shop Admin Dashboard
          </h1>

          <p style={{ margin: 0 }}>
            Welcome, {user.first_name} {user.last_name || ""}!
          </p>

          <p style={{ margin: "8px 0 0", opacity: 0.85 }}>
            Manage your cake shop from one place.
          </p>
        </div>

        <button
          onClick={handleLogout}
          style={{
            ...styles.button,
            background: "white",
            color: "#873b50"
          }}
        >
          Logout
        </button>
      </div>

      {/* DASHBOARD STATISTICS */}

      <h2>Dashboard Overview</h2>

      <div style={styles.grid}>

        <div style={styles.card}>
          <p style={styles.smallText}>Total Orders</p>
          <h1>{totalOrders}</h1>
          <p style={styles.smallText}>All customer orders</p>
        </div>

        <div
          style={{
            ...styles.card,
            borderLeftColor: "#27945b"
          }}
        >
          <p style={styles.smallText}>Total Revenue</p>
          <h1>{formatPrice(totalRevenue)}</h1>
          <p style={styles.smallText}>
            Excluding cancelled orders
          </p>
        </div>

        <div
          style={{
            ...styles.card,
            borderLeftColor: "#e69b27"
          }}
        >
          <p style={styles.smallText}>Pending Orders</p>
          <h1>{pendingOrders}</h1>
          <p style={styles.smallText}>Placed or processing</p>
        </div>

        <div
          style={{
            ...styles.card,
            borderLeftColor: "#7953a9"
          }}
        >
          <p style={styles.smallText}>Delivered Orders</p>
          <h1>{deliveredOrders}</h1>
          <p style={styles.smallText}>Successfully delivered</p>
        </div>

        <div
          style={{
            ...styles.card,
            borderLeftColor: "#2585a5"
          }}
        >
          <p style={styles.smallText}>Total Products</p>
          <h1>{products.length}</h1>
          <p style={styles.smallText}>Available products</p>
        </div>

        <div
          style={{
            ...styles.card,
            borderLeftColor: "#d16b8a"
          }}
        >
          <p style={styles.smallText}>Customer Messages</p>
          <h1>{messages.length}</h1>
          <p style={styles.smallText}>Received messages</p>
        </div>

      </div>

      {/* PRODUCT MANAGEMENT */}

      <section style={styles.section}>
        <h2>Manage Products ({products.length})</h2>

        <form onSubmit={saveProduct}>
          <h3>
            {editingProductId ? "Edit Product" : "Add New Product"}
          </h3>

          <input
            style={styles.input}
            name="name"
            placeholder="Product Name"
            value={productForm.name}
            onChange={handleProductInput}
            required
          />

          <input
            style={styles.input}
            name="category"
            placeholder="Category"
            value={productForm.category}
            onChange={handleProductInput}
            required
          />

          <input
            style={styles.input}
            name="price"
            type="number"
            min="0"
            step="0.01"
            placeholder="Price in ₹ (Rupees)"
            value={productForm.price}
            onChange={handleProductInput}
            required
          />

          <input
            style={styles.input}
            name="image"
            placeholder="Image URL or image path"
            value={productForm.image}
            onChange={handleProductInput}
            required
          />

          <textarea
            style={styles.input}
            name="description"
            placeholder="Product Description"
            value={productForm.description}
            onChange={handleProductInput}
            rows="4"
          />

          <button
            type="submit"
            disabled={savingProduct}
            style={styles.button}
          >
            {savingProduct
              ? "Saving..."
              : editingProductId
                ? "Update Product"
                : "Add Product"}
          </button>

          {editingProductId && (
            <button
              type="button"
              onClick={cancelEdit}
              style={{
                ...styles.button,
                background: "#777",
                marginLeft: "10px"
              }}
            >
              Cancel Edit
            </button>
          )}
        </form>

        {productError && (
          <p style={styles.error}>{productError}</p>
        )}

        {productLoading && <p>Loading products...</p>}

        {!productLoading && products.length === 0 && (
          <p>No products found.</p>
        )}

        <div style={styles.productGrid}>
          {products.map((product) => (
            <div key={product._id} style={styles.productCard}>

              <img
                src={product.image}
                alt={product.name}
                style={{
                  width: "100%",
                  height: "170px",
                  objectFit: "cover",
                  borderRadius: "8px"
                }}
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />

              <h3>{product.name}</h3>

              <p>
                <strong>Category:</strong> {product.category}
              </p>

              <p>
                <strong>Price:</strong> {formatPrice(product.price)}
              </p>

              <p>{product.description}</p>

              <button
                onClick={() => editProduct(product)}
                style={styles.button}
              >
                Edit
              </button>

              <button
                onClick={() => deleteProduct(product._id)}
                style={styles.deleteButton}
              >
                Delete
              </button>

            </div>
          ))}
        </div>
      </section>

      {/* ORDER MANAGEMENT */}

      <section style={styles.section}>
        <h2>Manage Orders ({orders.length})</h2>

        {orderLoading && <p>Loading orders...</p>}

        {orderError && (
          <p style={styles.error}>{orderError}</p>
        )}

        {!orderLoading && orders.length === 0 && (
          <p>No customer orders found.</p>
        )}

        {orders.map((order) => (
          <div
            key={order._id}
            style={{
              border: "1px solid #eee",
              padding: "20px",
              borderRadius: "10px",
              marginBottom: "18px",
              background: "#fffdfc"
            }}
          >
            <h3>
              Order ID: {order.orderId || order._id}
            </h3>

            <p>
              <strong>Customer:</strong>{" "}
              {order.customer?.name || "N/A"}
            </p>

            <p>
              <strong>Email:</strong>{" "}
              {order.customer?.email || "N/A"}
            </p>

            <p>
              <strong>Phone:</strong>{" "}
              {order.customer?.phone || "N/A"}
            </p>

            <p>
              <strong>Address:</strong>{" "}
              {order.customer?.address || "N/A"}
            </p>

            <h4>Ordered Products</h4>

            {(order.products || []).map((product, index) => (
              <p key={product._id || index}>
                {product.name || "Product"} -
                Quantity: {product.quantity || 0} -
                Price: {formatPrice(product.price)}
              </p>
            ))}

            <h3>
              Total: {formatPrice(order.total)}
            </h3>

            <p>
              <strong>Current Status:</strong>{" "}
              {order.status || "Order Placed"}
            </p>

            <label>
              <strong>Update Order Status: </strong>
            </label>

            <select
              value={order.status || "Order Placed"}
              disabled={updatingOrder === order._id}
              onChange={(e) =>
                updateOrderStatus(order._id, e.target.value)
              }
              style={{
                ...styles.input,
                maxWidth: "250px",
                marginTop: "10px"
              }}
            >
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>

            {updatingOrder === order._id && (
              <p>Updating status...</p>
            )}

          </div>
        ))}
      </section>

      {/* ADMIN MANAGEMENT */}

      <section style={styles.section}>
        <h2>Manage Admins</h2>

        <p>Create another administrator account.</p>

        <form onSubmit={createAdmin}>

          <input
            style={styles.input}
            name="first_name"
            placeholder="First Name"
            value={adminForm.first_name}
            onChange={handleAdminInput}
            required
          />

          <input
            style={styles.input}
            name="last_name"
            placeholder="Last Name"
            value={adminForm.last_name}
            onChange={handleAdminInput}
            required
          />

          <input
            style={styles.input}
            name="email"
            type="email"
            placeholder="Admin Email"
            value={adminForm.email}
            onChange={handleAdminInput}
            required
          />

          <input
            style={styles.input}
            name="password"
            type="password"
            placeholder="New Admin Password"
            value={adminForm.password}
            onChange={handleAdminInput}
            required
            minLength="6"
          />

          <button
            type="submit"
            disabled={savingAdmin}
            style={styles.button}
          >
            {savingAdmin
              ? "Creating..."
              : "Create Admin Account"}
          </button>

          {adminError && (
            <p style={styles.error}>{adminError}</p>
          )}

        </form>
      </section>

      {/* CUSTOMER MESSAGES */}

      <section style={styles.section}>
        <h2>Customer Messages ({messages.length})</h2>

        {messageLoading && <p>Loading messages...</p>}

        {messageError && (
          <p style={styles.error}>{messageError}</p>
        )}

        {!messageLoading && messages.length === 0 && (
          <p>No customer messages found.</p>
        )}

        {messages.map((message) => (
          <div
            key={message._id}
            style={{
              border: "1px solid #eee",
              padding: "18px",
              borderRadius: "10px",
              marginBottom: "15px"
            }}
          >
            <h3>{message.name}</h3>

            <p>
              <strong>Email:</strong> {message.email}
            </p>

            <p>
              <strong>Phone:</strong> {message.phone}
            </p>

            <p>
              <strong>Message:</strong> {message.message}
            </p>

            <button
              onClick={() => deleteMessage(message._id)}
              style={styles.deleteButton}
            >
              Delete Message
            </button>
          </div>
        ))}
      </section>

      {/* FOOTER */}

      <div style={{ textAlign: "center", padding: "20px" }}>
        <p style={styles.smallText}>
          © {new Date().getFullYear()} Cake Shop Admin Panel
        </p>
      </div>

    </div>
  );
}

export default AdminDashboard;
