// Coloured label showing whether a product is in stock, low, or out.
export default function StockBadge({ product }) {
  if (product.quantity === 0) {
    return <span className="badge rounded-pill text-bg-danger">Out of stock</span>;
  }
  if (product.is_low_stock) {
    return <span className="badge rounded-pill text-bg-warning">Low stock</span>;
  }
  return <span className="badge rounded-pill text-bg-success">In stock</span>;
}
