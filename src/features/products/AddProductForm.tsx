
import { useState, type FormEvent } from "react";
import { categories } from "../../data/products.ts";
import type { Product } from "../../types/product.ts";

type Props = {
  onAdd: (product: Omit<Product, "id">) => Promise<Product>;
  onSessionExpired: () => void;
};

function AddProductForm({ onAdd, onSessionExpired }: Props) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("หนังสือ");
  const [condition, setCondition] =
    useState<Product["condition"]>("มือสอง");
  const [image, setImage] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedName = name.trim();
    const trimmedDescription = description.trim();
    const trimmedImage = image.trim();
    const numericPrice = Number(price);

    if (!trimmedName) {
      setError("กรุณากรอกชื่อสินค้า");
      return;
    }

    if (!trimmedDescription) {
      setError("กรุณากรอกรายละเอียดสินค้า");
      return;
    }

    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setError("กรุณากรอกราคาเป็นตัวเลขที่มากกว่า 0");
      return;
    }

    if (!categories.slice(1).includes(category)) {
      setError("กรุณาเลือกหมวดหมู่สินค้า");
      return;
    }

    let imageUrl: URL;
    try {
      imageUrl = new URL(trimmedImage);
    } catch {
      setError("กรุณากรอก URL รูปภาพที่ถูกต้อง");
      return;
    }

    if (imageUrl.protocol !== "http:" && imageUrl.protocol !== "https:") {
      setError("URL รูปภาพต้องขึ้นต้นด้วย http:// หรือ https://");
      return;
    }

    setIsSubmitting(true);

    try {
      await onAdd({
        name: trimmedName,
        description: trimmedDescription,
        price: numericPrice,
        category,
        condition,
        image: trimmedImage,
      });

      setName("");
      setDescription("");
      setPrice("");
      setCategory("หนังสือ");
      setCondition("มือสอง");
      setImage("");
      setError("");
    } catch (submitError) {
      if (submitError instanceof Error && submitError.name === "UnauthorizedError") {
        onSessionExpired();
      }
      setError(
        submitError instanceof Error
          ? submitError.message
          : "ไม่สามารถลงขายสินค้าได้ กรุณาลองอีกครั้ง"
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="add-product" id="add-product">
      <h2>ลงขายสินค้า</h2>
      <p>กรอกข้อมูลสินค้าที่ต้องการขาย</p>

      <form onSubmit={handleSubmit}>
        <label>ชื่อสินค้า</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="ชื่อสินค้า"
          required
        />

        <label htmlFor="product-description">รายละเอียดสินค้า</label>
        <textarea
          id="product-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="อธิบายรายละเอียดสินค้า"
          rows={4}
          required
        />

        <label>ราคา (บาท)</label>
        <input
          type="number"
          min="1"
          step="1"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="ราคาสินค้า"
          required
        />

        <label>หมวดหมู่</label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {categories.slice(1).map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <label>สภาพสินค้า</label>
        <select
          value={condition}
          onChange={(e) =>
            setCondition(e.target.value as Product["condition"])
          }
        >
          <option value="มือหนึ่ง">มือหนึ่ง</option>
          <option value="มือสอง">มือสอง</option>
        </select>

        <label>URL รูปภาพสินค้า</label>
        <input
          type="url"
          value={image}
          onChange={(e) => setImage(e.target.value)}
          placeholder="https://example.com/image.jpg"
          required
        />

        {error && <p className="form-error" role="alert">{error}</p>}

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "กำลังลงขาย..." : "ลงขายสินค้า"}
        </button>
      </form>
    </section>
  );
}

export default AddProductForm;

