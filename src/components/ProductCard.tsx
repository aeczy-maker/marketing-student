
import type { Product } from "../types/product";

type Props = {
  product: Product;
};

function ProductCard({ product }: Props) {
  const imageUrl = product.image.startsWith("/")
    ? `http://localhost:5000${product.image}`
    : product.image;

  return (
    <article className="product-card">
      <img
        src={imageUrl}
        alt={product.name}
        loading="lazy"
        onError={(event) => {
          event.currentTarget.style.display = "none";
        }}
      />

      <div className="product-info">
        <span className="condition">
          {product.condition}
        </span>

        <h3>{product.name}</h3>

        <p className="product-description">
          {product.description}
        </p>

        <p className="product-category">
          {product.category}
        </p>

        <p className="price">
          ฿{product.price.toLocaleString("th-TH")}
        </p>

        <button className="detail-btn" type="button">
          ดูรายละเอียด
        </button>
      </div>
    </article>
  );
}

export default ProductCard;
