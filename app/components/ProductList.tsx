"use client";

import { useEffect, useState } from "react";
import { supabase, Product } from "../lib/supabase";

interface ProductListProps {
  refreshTrigger: number;
}

export default function ProductList({ refreshTrigger }: ProductListProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const fetchProducts = async (search?: string) => {
    try {
      setLoading(true);
      let query = supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });

      if (search && search.trim().length > 0) {
        const q = `%${search}%`;
        query = query.or(`product_name.ilike.${q},category.ilike.${q}`);
      }

      const { data, error } = await query;

      if (error) throw error;

      setProducts(data || []);
    } catch (error) {
      console.error("Error fetching products:", error);
      setMessage({ type: "error", text: "Failed to load products" });
    } finally {
      setLoading(false);
    }
  };

  // Debounce search input
  useEffect(() => {
    const id = setTimeout(() => setDebouncedSearch(searchTerm), 1000);
    return () => clearTimeout(id);
  }, [searchTerm]);

  useEffect(() => {
    fetchProducts(debouncedSearch);
  }, [refreshTrigger, debouncedSearch]);

  const handleSell = async (product: Product) => {
    if (product.quantity === 0) {
      setMessage({
        type: "error",
        text: `${product.product_name} is out of stock!`,
      });
      setTimeout(() => setMessage(null), 3000);
      return;
    }

    try {
      const { error } = await supabase
        .from("products")
        .update({ quantity: product.quantity - 1 })
        .eq("id", product.id);

      if (error) throw error;

      setMessage({
        type: "success",
        text: `Sold 1 unit of ${product.product_name}`,
      });
      setTimeout(() => setMessage(null), 3000);

      // Refresh the product list
      fetchProducts();
    } catch (error) {
      console.error("Error selling product:", error);
      setMessage({
        type: "error",
        text: "Failed to sell product. Please try again.",
      });
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold mb-4 text-gray-800">
        Product Inventory
      </h2>

      <div className="mb-4 flex items-center gap-2">
        <input
          type="search"
          placeholder="Search products or categories..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
        {searchTerm && (
          <button
            onClick={() => {
              setSearchTerm("");
              setDebouncedSearch("");
            }}
            className="px-3 py-2 bg-gray-100 border border-gray-300 rounded-md text-sm"
          >
            Clear
          </button>
        )}
      </div>

      {message && (
        <div
          className={`mb-4 p-3 rounded-md ${
            message.type === "success"
              ? "bg-green-50 text-green-800 border border-green-200"
              : "bg-red-50 text-red-800 border border-red-200"
          }`}
        >
          {message.text}
        </div>
      )}

      {products.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <p className="text-lg">
            No products found. Add your first product above!
          </p>
        </div>
      ) : (
        <div>
          {/* Mobile list (visible on small screens) */}
          <div className="md:hidden space-y-4">
            {products.map((product) => (
              <div
                key={product.id}
                className="bg-white shadow-sm rounded-lg p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="text-base font-medium text-gray-900">
                    {product.product_name}
                  </div>
                  <div className="mt-2">
                    <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                      {product.category}
                    </span>
                  </div>
                </div>

                <div className="mt-3 sm:mt-0 flex items-center gap-3">
                  <div
                    className={`font-semibold ${product.quantity === 0 ? "text-red-600" : "text-gray-900"}`}
                  >
                    {product.quantity}
                  </div>
                  <button
                    onClick={() => handleSell(product)}
                    disabled={product.quantity === 0}
                    className={`px-3 py-2 rounded-md font-medium transition-colors text-sm ${
                      product.quantity === 0
                        ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                        : "bg-green-600 text-white hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
                    }`}
                  >
                    {product.quantity === 0 ? "Out" : "Sell"}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Table for medium+ screens */}
          <div className="hidden md:block overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Product Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Quantity
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {product.product_name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                        {product.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <span
                        className={`font-semibold ${product.quantity === 0 ? "text-red-600" : "text-gray-900"}`}
                      >
                        {product.quantity}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <button
                        onClick={() => handleSell(product)}
                        disabled={product.quantity === 0}
                        className={`px-4 py-2 rounded-md font-medium transition-colors ${
                          product.quantity === 0
                            ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                            : "bg-green-600 text-white hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
                        }`}
                      >
                        {product.quantity === 0 ? "Out of Stock" : "Sell"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
