export async function fetchProducts() {
  const res = await fetch("http://localhost:5000/api/products");
  return res.json();
}

export async function fetchPromos() {
  const res = await fetch("http://localhost:5000/api/products/promos");
  return res.json();
}