const products = [
  { id: 1, category: "Terraform", title: "AWS VPC & EC2 Production Starter", price: 149, desc: "Modular Terraform IaC for multi-AZ networking, security groups, and hardened EC2 compute.", specs: ["Custom VPC + Public/Private Subnets", "Automated Security Group Rules", "Zero-downtime SSH & Docker bootstrap"] },
  { id: 2, category: "Kubernetes", title: "Self-Healing Kubernetes Cluster", price: 249, desc: "High-availability deployment manifests with replica sets, liveness probes, and rolling updates.", specs: ["3-Replica Auto-Healing Pods", "Zero-Downtime Rolling Deployments", "Ingress & Service Load Balancing"] },
  { id: 3, category: "Observability", title: "Prometheus & Grafana Telemetry Stack", price: 179, desc: "Real-time infrastructure metrics, custom scrape targets, and pre-built executive dashboards.", specs: ["5-Second Scrape Interval Config", "CPU, Memory & Container Alerts", "Ready-to-import Grafana JSON"] },
  { id: 4, category: "Terraform", title: "S3 + DynamoDB Remote State Backend", price: 99, desc: "Team-ready Terraform state locking and encrypted S3 storage for safe multi-engineer workflows.", specs: ["AES-256 Bucket Encryption", "State Versioning & Rollback", "DynamoDB Concurrent Lock Table"] },
  { id: 5, category: "Observability", title: "Apache Kafka Event Bus Pipeline", price: 229, desc: "Containerized event-driven messaging backbone using Docker Compose for microservice decoupling.", specs: ["Multi-Topic Broker Setup", "Persistent Volume Configuration", "Producer/Consumer Health Checks"] },
  { id: 6, category: "Kubernetes", title: "GitHub Actions CI/CD Automation", price: 129, desc: "Automated linting, container builds, security scans, and deployment pipelines on every git push.", specs: ["Automated YAML & Terraform Checks", "Docker Image Build & Tagging", "Status Badge & Slack/Email Hooks"] }
];

let cart = [];
let currentFilter = "All";
let discountRate = 0;

function setFilter(cat, btn) {
  currentFilter = cat;
  document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  renderProducts();
}

function renderProducts() {
  const q = document.getElementById("search").value.toLowerCase();
  const filtered = products.filter(p => (currentFilter === "All" || p.category === currentFilter) && (p.title.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q)));
  document.getElementById("product-grid").innerHTML = filtered.map(p => `
    <div class="card">
      <div>
        <div class="card-tag">${p.category}</div>
        <h3>${p.title}</h3>
        <p>${p.desc}</p>
        <ul class="specs">${p.specs.map(s => `<li>${s}</li>`).join("")}</ul>
      </div>
      <div class="card-footer">
        <span class="price">$${p.price}</span>
        <button class="add-btn" onclick="addToCart(${p.id})">+ Add to Cart</button>
      </div>
    </div>
  `).join("");
}

function addToCart(id) {
  const existing = cart.find(i => i.id === id);
  if (existing) existing.qty++;
  else cart.push({ ...products.find(i => i.id === id), qty: 1 });
  updateCartUI();
  toggleCart(true);
}

function changeQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter(i => i.id !== id);
  updateCartUI();
}

function applyPromo() {
  const code = document.getElementById("promo-code").value.trim().toUpperCase();
  discountRate = (code === "CLOUD10") ? 0.10 : 0;
  alert(discountRate ? "Promo code CLOUD10 applied (10% off)!" : "Invalid code. Try CLOUD10 for 10% off.");
  updateCartUI();
}

function updateCartUI() {
  document.getElementById("cart-count").textContent = cart.reduce((sum, i) => sum + i.qty, 0);
  const list = document.getElementById("cart-items");
  list.innerHTML = cart.length === 0
    ? `<p style="color:var(--muted); padding:1rem 0;">Your cart is empty. Add a cloud package to test checkout.</p>`
    : cart.map(i => `<div class="cart-item"><div><strong>${i.title}</strong><br/><small style="color:var(--muted)">$${i.price} each</small></div><div><button class="qty-btn" onclick="changeQty(${i.id}, -1)">-</button><span style="margin:0 0.4rem">${i.qty}</span><button class="qty-btn" onclick="changeQty(${i.id}, 1)">+</button></div></div>`).join("");
  const sub = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  const disc = sub * discountRate;
  document.getElementById("subtotal").textContent = `$${sub.toFixed(2)}`;
  document.getElementById("discount").textContent = `-$${disc.toFixed(2)}`;
  document.getElementById("total").textContent = `$${(sub - disc).toFixed(2)}`;
}

function toggleCart(open) {
  document.getElementById("cart-overlay").classList.toggle("open", open);
}

async function completeCheckout() {
  if (cart.length === 0) return alert("Add at least one package to your cart first.");
  const client_name = document.getElementById("client-name").value.trim() || "Valued Client";
  const client_email = document.getElementById("client-email").value.trim() || "client@example.com";
  const total = document.getElementById("total").textContent;

  const res = await fetch("/api/checkout", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ client_name, client_email, total, items: cart })
  });
  const data = await res.json();

  document.getElementById("receipt-box").innerHTML = `<div class="receipt"><strong style="color:var(--accent)">✓ Saved to Backend DB (${data.order_id})</strong><br/>Client: <strong>${client_name}</strong> (${client_email})<br/>Total Paid: <strong>${data.total}</strong><br/>Packages: ${data.items}<br/><small><a href="/api/orders" target="_blank" style="color:var(--primary)">Inspect all saved orders JSON →</a></small></div>`;
  cart = [];
  updateCartUI();
}

renderProducts();
updateCartUI();
