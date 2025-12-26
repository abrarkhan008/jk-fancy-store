import React, { useState, useEffect } from 'react';
import { Plus, Package, AlertCircle } from 'lucide-react';
import Button from '../components/Button';
import Input from '../components/Input';
import Table from '../components/Table';
import { db } from '../firebase/config';
import { collection, addDoc, getDocs, updateDoc, doc } from 'firebase/firestore';

const Stock = () => {
  const [products, setProducts] = useState([]);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    quantity: 0,
    minStock: 10,
    price: 0
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const snapshot = await getDocs(collection(db, 'stock'));
      const productsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setProducts(productsData);
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await addDoc(collection(db, 'stock'), formData);
      alert('Product added successfully!');
      setFormData({ name: '', category: '', quantity: 0, minStock: 10, price: 0 });
      setShowAddProduct(false);
      await fetchProducts();
    } catch (error) {
      console.error('Error adding product:', error);
      alert('Failed to add product');
    }

    setLoading(false);
  };

  const updateStock = async (productId, newQuantity) => {
    try {
      await updateDoc(doc(db, 'stock', productId), { quantity: newQuantity });
      await fetchProducts();
    } catch (error) {
      console.error('Error updating stock:', error);
    }
  };

  const columns = [
    { key: 'name', label: 'Product Name' },
    { key: 'category', label: 'Category' },
    {
      key: 'quantity',
      label: 'Stock',
      render: (row) => (
        <div className="flex items-center space-x-2">
          <span className={row.quantity <= row.minStock ? 'text-red-600 font-bold' : ''}>
            {row.quantity}
          </span>
          {row.quantity <= row.minStock && (
            <AlertCircle size={16} className="text-red-500" />
          )}
        </div>
      )
    },
    { key: 'price', label: 'Price', render: (row) => `₹${row.price}` },
    {
      key: 'actions',
      label: 'Update',
      render: (row) => (
        <input
          type="number"
          defaultValue={row.quantity}
          onBlur={(e) => updateStock(row.id, parseInt(e.target.value))}
          className="w-20 px-2 py-1 border rounded"
        />
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-800">Stock Management</h1>
          <p className="text-gray-600">Manage your inventory</p>
        </div>
        <Button onClick={() => setShowAddProduct(!showAddProduct)} icon={Plus}>
          Add Product
        </Button>
      </div>

      {showAddProduct && (
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold mb-4">Add New Product</h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Product Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
            <Input
              label="Category"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              required
            />
            <Input
              label="Quantity"
              type="number"
              value={formData.quantity}
              onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) })}
              required
            />
            <Input
              label="Min Stock Alert"
              type="number"
              value={formData.minStock}
              onChange={(e) => setFormData({ ...formData, minStock: parseInt(e.target.value) })}
            />
            <Input
              label="Price"
              type="number"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
              required
            />
            <div className="md:col-span-2 flex gap-4">
              <Button type="submit" loading={loading}>Save Product</Button>
              <Button type="button" variant="outline" onClick={() => setShowAddProduct(false)}>
                Cancel
              </Button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-xl font-bold mb-4">All Products</h2>
        <Table columns={columns} data={products} />
      </div>
    </div>
  );
};

export default Stock;
