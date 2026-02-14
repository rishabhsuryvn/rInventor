"use client";

import { useState } from "react";
import AddProductForm from "./components/AddProductForm";
import ProductList from "./components/ProductList";

export default function Home() {
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleProductAdded = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  return (
    <main className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Store Inventory
          </h1>
          <p className="text-gray-600">
            Manage your stationery products efficiently
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <AddProductForm onProductAdded={handleProductAdded} />
          </div>

          <div className="lg:col-span-2">
            <ProductList refreshTrigger={refreshTrigger} />
          </div>
        </div>
      </div>
    </main>
  );
}
