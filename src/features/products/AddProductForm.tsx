
import { useEffect, useRef, useState, type FormEvent } from "react";
import { categories } from "../../data/products.ts";
import type { Product } from "../../types/product.ts";

type NewProductInput = {
  name: string;
  description: string;
  price: number;
  category: string;
  condition: Product["condition"];
  image: File;
};

type Props = {
  onAdd: (product: NewProductInput) => Promise<Product>;
  onSessionExpired: () => void;
};

function AddProductForm({ onAdd, onSessionExpired }: Props) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("หนังสือ");
  const [condition, setCondition] =
    useState<Product["condition"]>("มือสอง");

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  function handleImageChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("รองรับเฉพาะรูปภาพ JPG, PNG และ WebP");
      event.target.value = "";
      setImageFile(null);
      setPreviewUrl("");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("รูปภาพต้องมีขนาดไม่เกิน 5 MB");
      event.target.value = "";
      setImageFile(null);
      setPreviewUrl("");
      return;
    }

    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedName = name.trim();
    const trimmedDescription = description.trim();
    const numericPrice = Number(price);

    if (!trimmedName || trimmedName.length > 150) {
      setError("กรุณากรอกชื่อสินค้าไม่เกิน 150 ตัวอักษร");
      return;
    }

    if (!trimmedDescription || trimmedDescription.length > 2000) {
      setError("กรุณากรอกรายละเอียดสินค้าไม่เกิน 2,000 ตัวอักษร");
      return;
    }

    if (
      !Number.isInteger(numericPrice) ||
      numericPrice <= 0
    ) {
      setError("กรุณากรอกราคาเป็นจำนวนเต็มที่มากกว่า 0");
      return;
    }

    if (!categories.slice(1).includes(category)) {
      setError("กรุณาเลือกหมวดหมู่สินค้า");
      return;
    }

    if (!imageFile) {
      setError("กรุณาเลือกรูปภาพสินค้า");
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      await onAdd({
        name: trimmedName,
        description: trimmedDescription,
        price: numericPrice,
        category,
        condition,
        image: imageFile,
      });

      setName("");
      setDescription("");
      setPrice("");
      setCategory("หนังสือ");
      setCondition("มือสอง");
      setImageFile(null);
      setPreviewUrl("");

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (submitError) {
      if (
        submitError instanceof Error &&
        submitError.name === "UnauthorizedError"
      ) {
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
        <label htmlFor="product-name">ชื่อสินค้า</label>
        <input
          id="product-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="ชื่อสินค้า"
          maxLength={150}
          required
        />

        <label htmlFor="product-description">
          รายละเอียดสินค้า
        </label>
        <textarea
          id="product-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="อธิบายรายละเอียดสินค้า"
          rows={4}
          maxLength={2000}
          required
        />

        <label htmlFor="product-price">ราคา (บาท)</label>
        <input
          id="product-price"
          type="number"
          min="1"
          step="1"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="ราคาสินค้า"
          required
        />

        <label htmlFor="product-category">หมวดหมู่</label>
        <select
          id="product-category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {categories.slice(1).map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <label htmlFor="product-condition">สภาพสินค้า</label>
        <select
          id="product-condition"
          value={condition}
          onChange={(e) =>
            setCondition(e.target.value as Product["condition"])
          }
        >
          <option value="มือหนึ่ง">มือหนึ่ง</option>
          <option value="มือสอง">มือสอง</option>
        </select>

        <label htmlFor="product-image">รูปภาพสินค้า</label>
        <input
          ref={fileInputRef}
          id="product-image"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleImageChange}
          required
        />

        <small>รองรับ JPG, PNG, WebP ขนาดไม่เกิน 5 MB</small>

        {previewUrl && (
          <div className="image-preview">
            <p>ตัวอย่างรูปภาพ</p>
            <img
              src={previewUrl}
              alt="ตัวอย่างรูปสินค้าที่เลือก"
              style={{
                width: "200px",
                height: "200px",
                objectFit: "cover",
                borderRadius: "8px",
              }}
            />
          </div>
        )}

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "กำลังลงขาย..." : "ลงขายสินค้า"}
        </button>
      </form>
    </section>
  );
}

export default AddProductForm;
