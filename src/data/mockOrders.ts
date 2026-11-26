const mockOrders = [
  {
    id: "LS202610001",
    date: "2026-09-28",
    items: [
      { id: 1, name: "Girls Floral Party Frock", size: "5-6Y", quantity: 1, price: 899, image: "https://images.unsplash.com/photo-1621452773781-0f992fd1f479?w=100&h=100&fit=crop" },
      { id: 2, name: "Boys Printed T-Shirt", size: "6-7Y", quantity: 2, price: 399, image: "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=100&h=100&fit=crop" }
    ],
    subtotal: 1697,
    discount: 0,
    delivery: 0,
    total: 1697,
    status: "Delivered",
    payment: "Cash on Delivery",
    address: "Zero Mile, Dumri, Biraul, Darbhanga, Bihar"
  },
  {
    id: "LS202610002",
    date: "2026-09-30",
    items: [
      { id: 3, name: "Girls Princess Frock", size: "4-5Y", quantity: 1, price: 1299, image: "https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?w=100&h=100&fit=crop" }
    ],
    subtotal: 1299,
    discount: 130,
    delivery: 0,
    total: 1169,
    status: "Shipped",
    payment: "UPI",
    address: "Near Biraul Chowk, Darbhanga, Bihar"
  },
  {
    id: "LS202610003",
    date: "2026-10-01",
    items: [
      { id: 10, name: "Baby Romper Set", size: "6-12M", quantity: 1, price: 449, image: "https://images.unsplash.com/photo-1519689680058-324335c77eba?w=100&h=100&fit=crop" },
      { id: 5, name: "Baby Girl Floral Dress", size: "12-18M", quantity: 1, price: 499, image: "https://images.unsplash.com/photo-1522771930-78124ab2dfcb?w=100&h=100&fit=crop" }
    ],
    subtotal: 948,
    discount: 0,
    delivery: 49,
    total: 997,
    status: "Processing",
    payment: "Cash on Delivery",
    address: "Dumri Bazaar, Biraul, Darbhanga, Bihar"
  }
];

const mockCustomers = [
  { id: 1, name: "Priya Agarwal", email: "priya@example.com", phone: "9876543210", orders: 5, totalSpent: 8450, joinDate: "2026-06-15" },
  { id: 2, name: "Rahul Kumar", email: "rahul@example.com", phone: "9876543211", orders: 3, totalSpent: 4200, joinDate: "2026-07-20" },
  { id: 3, name: "Sunita Devi", email: "sunita@example.com", phone: "9876543212", orders: 8, totalSpent: 12300, joinDate: "2026-05-10" },
  { id: 4, name: "Amit Mishra", email: "amit@example.com", phone: "9876543213", orders: 2, totalSpent: 2800, joinDate: "2026-08-01" },
  { id: 5, name: "Neha Singh", email: "neha@example.com", phone: "9876543214", orders: 6, totalSpent: 9100, joinDate: "2026-04-22" },
  { id: 6, name: "Vikash Jha", email: "vikash@example.com", phone: "9876543215", orders: 4, totalSpent: 5600, joinDate: "2026-06-30" }
];

export { mockOrders, mockCustomers };
