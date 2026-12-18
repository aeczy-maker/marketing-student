
import type { Product } from "../types/product";

export const categories = [
  "ทั้งหมด",
  "อุปกรณ์การเรียน",
  "อิเล็กทรอนิกส์",
  "เสื้อผ้า",
  "หนังสือ",
  "อื่น ๆ",
];

export const products: Product[] = [
  {
    id: 1,
    name: "หนังสือเรียน",
    price: 150,
    category: "หนังสือ",
    condition: "มือสอง",
    image: "https://placehold.co/300x200?text=Book",
  },
  {
    id: 2,
    name: "หูฟัง Bluetooth",
    price: 450,
    category: "อิเล็กทรอนิกส์",
    condition: "มือหนึ่ง",
    image: "https://placehold.co/300x200?text=Headphones",
  },
  {
    id: 3,
    name: "กระเป๋านักศึกษา",
    price: 250,
    category: "เสื้อผ้า",
    condition: "มือสอง",
    image: "https://placehold.co/300x200?text=Bag",
  },
  {
    id: 4,
    name: "เครื่องเขียน",
    price: 80,
    category: "อุปกรณ์การเรียน",
    condition: "มือหนึ่ง",
    image: "https://placehold.co/300x200?text=Stationery",
  },
];
