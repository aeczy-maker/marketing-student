
import type { Product } from "../types/product";

type Props = {
  product: Product;
};

function ProductCard({ product }: Props) {
  return (
    <article className="product-card">
      <img src={product.image} alt={product.name} />

      <div className="product-info">
        <span className="condition">
          {product.condition}
        </span>

        <h3>{product.name}</h3>

        <p className="product-description">{product.description}</p>

        <p className="product-category">
          {product.category}
        </p>

        <p className="price">
          ฿{product.price.toLocaleString("th-TH")}
        </p>

        <button className="detail-btn">
          ดูรายละเอียด
        </button>
      </div>
    </article>
  );
}

export default ProductCard;
