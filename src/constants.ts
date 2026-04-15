export interface Product {
  id: number;
  name: string;
  price: number;
  category: string;
  image: string;
  description: string;
  farmerId: string;
  farmerName: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export const PRODUCTS: Product[] = [
  {
    id: 1,
    name: "Organic Heirloom Tomatoes",
    price: 8,
    category: "Vegetables",
    image: "https://images.unsplash.com/photo-1592452139718-17b097c3294e?auto=format&fit=crop&q=80&w=800",
    description: "Sun-ripened heirloom tomatoes, bursting with flavor and grown without synthetic pesticides.",
    farmerId: "farmer_1",
    farmerName: "Green Valley Farm"
  },
  {
    id: 2,
    name: "Fresh Sourdough Loaf",
    price: 12,
    category: "Bakery",
    image: "https://images.unsplash.com/photo-1585478259715-876acc5be8eb?auto=format&fit=crop&q=80&w=800",
    description: "Traditional 24-hour fermented sourdough, baked fresh every morning in a stone oven.",
    farmerId: "farmer_2",
    farmerName: "Wild Yeast Bakery"
  },
  {
    id: 3,
    name: "Raw Wildflower Honey",
    price: 15,
    category: "Pantry",
    image: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&q=80&w=800",
    description: "Unfiltered, raw honey collected from local wildflower meadows. Rich in enzymes and pollen.",
    farmerId: "farmer_3",
    farmerName: "Sunny Side Apiary"
  },
  {
    id: 4,
    name: "Pasture-Raised Eggs",
    price: 9,
    category: "Dairy & Eggs",
    image: "https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?auto=format&fit=crop&q=80&w=800",
    description: "Dozen large eggs from hens that roam freely on organic pastures.",
    farmerId: "farmer_1",
    farmerName: "Green Valley Farm"
  },
  {
    id: 5,
    name: "Crisp Gala Apples",
    price: 6,
    category: "Fruits",
    image: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&q=80&w=800",
    description: "Sweet and crunchy Gala apples, picked at the peak of ripeness from our orchard.",
    farmerId: "farmer_4",
    farmerName: "Oak Ridge Orchards"
  },
  {
    id: 6,
    name: "Fresh Goat Cheese",
    price: 14,
    category: "Dairy & Eggs",
    image: "https://images.unsplash.com/photo-1452195100486-9cc805987862?auto=format&fit=crop&q=80&w=800",
    description: "Creamy, tangy chèvre made from the milk of our pasture-fed Alpine goats.",
    farmerId: "farmer_5",
    farmerName: "Meadow Brook Creamery"
  }
];
