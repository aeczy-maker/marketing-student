
import { useState, type FormEvent } from "react";
import type { Product } from "../../types/product.ts";

type Props = {
  onAdd: (product: Omit<Product, "id">) => void;
};

function AddProductForm({ onAdd }: Props) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("หนังสือ");
  const [condition, setCondition] =
    useState<Product["condition"]>("มือสอง");
  const [image, setImage] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    onAdd({
      name,
      price: Number(price),
      category,
      condition,
      image,
    });

    // ล้างข้อมูลหลังเพิ่มสินค้า
    setName("");
    setPrice("");
    setCategory("หนังสือ");
    setCondition("มือสอง");
    setImage("");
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

        <label>ราคา (บาท)</label>
        <input
          type="number"
          min="1"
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
          <option value="หนังสือ">หนังสือ</option>
          <option value="อุปกรณ์การเรียน">อุปกรณ์การเรียน</option>
          <option value="อิเล็กทรอนิกส์">อิเล็กทรอนิกส์</option>
          <option value="แฟชั่น">แฟชั่น</option>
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

        <button type="submit">ลงขายสินค้า</button>
      </form>
    </section>
  );
}

export default AddProductForm;

