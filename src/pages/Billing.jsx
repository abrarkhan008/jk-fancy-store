import React, { useState, useEffect } from 'react';
import { Camera, Plus, Image as ImageIcon, X } from 'lucide-react';
import Button from '../components/Button';
import Input from '../components/Input';
import Table from '../components/Table';
import { db, auth } from '../firebase/config';
import { collection, addDoc, getDocs, query, orderBy, serverTimestamp } from 'firebase/firestore';
import { captureImage, uploadBillImage, previewImage } from '../utils/cameraService';
import { formatCurrency, formatDateTime, generateId } from '../utils/helpers';

const Billing = () => {
  const [showAddBill, setShowAddBill] = useState(false);
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(false);
  const [billImage, setBillImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  
  const [formData, setFormData] = useState({
    customerName: '',
    customerPhone: '',
    items: [],
    total: 0,
    paymentMethod: 'cash'
  });

  const [currentItem, setCurrentItem] = useState({
    name: '',
    quantity: 1,
    price: 0
  });

  useEffect(() => {
    fetchBills();
  }, []);

  const fetchBills = async () => {
    try {
      const q = query(collection(db, 'sales'), orderBy('date', 'desc'));
      const snapshot = await getDocs(q);
      const billsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        date: doc.data().date?.toDate()
      }));
      setBills(billsData);
    } catch (error) {
      console.error('Error fetching bills:', error);
    }
  };

  const handleCaptureImage = async () => {
    try {
      const image = await captureImage();
      setBillImage(image);
      
      const preview = await previewImage(image);
      setImagePreview(preview);
    } catch (error) {
      console.error('Error capturing image:', error);
      alert('Failed to capture image. Please try again.');
    }
  };

  const removeImage = () => {
    setBillImage(null);
    setImagePreview(null);
  };

  const addItem = () => {
    if (!currentItem.name || currentItem.price <= 0) {
      alert('Please enter item name and price');
      return;
    }

    const item = {
      ...currentItem,
      subtotal: currentItem.quantity * currentItem.price
    };

    const newItems = [...formData.items, item];
    const newTotal = newItems.reduce((sum, item) => sum + item.subtotal, 0);

    setFormData({
      ...formData,
      items: newItems,
      total: newTotal
    });

    setCurrentItem({ name: '', quantity: 1, price: 0 });
  };

  const removeItem = (index) => {
    const newItems = formData.items.filter((_, i) => i !== index);
    const newTotal = newItems.reduce((sum, item) => sum + item.subtotal, 0);
    
    setFormData({
      ...formData,
      items: newItems,
      total: newTotal
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.items.length === 0) {
      alert('Please add at least one item');
      return;
    }

    setLoading(true);

    try {
      const user = auth.currentUser;
      const billId = generateId();
      
      let imageUrl = null;
      if (billImage) {
        const uploadResult = await uploadBillImage(billImage, billId);
        imageUrl = uploadResult.url;
      }

      const billData = {
        billId,
        ...formData,
        imageUrl,
        createdBy: user.uid,
        createdByName: user.displayName || user.phoneNumber,
        date: serverTimestamp(),
        status: 'paid'
      };

      await addDoc(collection(db, 'sales'), billData);
      
      alert('Bill saved successfully!');
      
      // Reset form
      setFormData({
        customerName: '',
        customerPhone: '',
        items: [],
        total: 0,
        paymentMethod: 'cash'
      });
      setBillImage(null);
      setImagePreview(null);
      setShowAddBill(false);
      
      await fetchBills();
    } catch (error) {
      console.error('Error saving bill:', error);
      alert('Failed to save bill. Please try again.');
    }

    setLoading(false);
  };

  const columns = [
    {
      key: 'billId',
      label: 'Bill ID',
      render: (row) => `#${row.billId?.slice(0, 8) || row.id.slice(0, 8)}`
    },
    {
      key: 'customerName',
      label: 'Customer',
      render: (row) => row.customerName || 'Walk-in'
    },
    {
      key: 'total',
      label: 'Amount',
      render: (row) => formatCurrency(row.total)
    },
    {
      key: 'paymentMethod',
      label: 'Payment',
      render: (row) => (
        <span className="capitalize">{row.paymentMethod}</span>
      )
    },
    {
      key: 'date',
      label: 'Date',
      render: (row) => formatDateTime(row.date)
    },
    {
      key: 'image',
      label: 'Image',
      render: (row) => (
        row.imageUrl ? (
          <a 
            href={row.imageUrl} 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-primary-600 hover:text-primary-700"
          >
            <ImageIcon size={18} />
          </a>
        ) : '-'
      )
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-800">Billing</h1>
          <p className="text-gray-600">Create and manage bills</p>
        </div>
        
        <Button
          onClick={() => setShowAddBill(!showAddBill)}
          icon={Plus}
        >
          New Bill
        </Button>
      </div>

      {/* Add Bill Form */}
      {showAddBill && (
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-6">Create New Bill</h2>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Customer Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Customer Name (Optional)"
                value={formData.customerName}
                onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                placeholder="Enter customer name"
              />
              
              <Input
                label="Phone Number (Optional)"
                type="tel"
                value={formData.customerPhone}
                onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
                placeholder="Enter phone number"
              />
            </div>

            {/* Camera Section */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Bill Image (Optional)
              </label>
              
              {!imagePreview ? (
                <Button
                  type="button"
                  onClick={handleCaptureImage}
                  variant="outline"
                  icon={Camera}
                >
                  Capture Bill Image
                </Button>
              ) : (
                <div className="relative inline-block">
                  <img
                    src={imagePreview}
                    alt="Bill preview"
                    className="h-48 w-auto rounded-lg border-2 border-gray-300"
                  />
                  <button
                    type="button"
                    onClick={removeImage}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                  >
                    <X size={16} />
                  </button>
                </div>
              )}
            </div>

            {/* Add Items */}
            <div className="border-t pt-6">
              <h3 className="font-semibold text-gray-800 mb-4">Add Items</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                <Input
                  label="Item Name"
                  value={currentItem.name}
                  onChange={(e) => setCurrentItem({ ...currentItem, name: e.target.value })}
                  placeholder="Enter item"
                />
                
                <Input
                  label="Quantity"
                  type="number"
                  value={currentItem.quantity}
                  onChange={(e) => setCurrentItem({ ...currentItem, quantity: parseInt(e.target.value) || 1 })}
                  min="1"
                />
                
                <Input
                  label="Price"
                  type="number"
                  value={currentItem.price}
                  onChange={(e) => setCurrentItem({ ...currentItem, price: parseFloat(e.target.value) || 0 })}
                  min="0"
                  step="0.01"
                />
                
                <div className="flex items-end">
                  <Button
                    type="button"
                    onClick={addItem}
                    variant="secondary"
                    fullWidth
                  >
                    Add
                  </Button>
                </div>
              </div>

              {/* Items List */}
              {formData.items.length > 0 && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-2">Item</th>
                        <th className="text-center py-2">Qty</th>
                        <th className="text-right py-2">Price</th>
                        <th className="text-right py-2">Subtotal</th>
                        <th className="text-right py-2"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {formData.items.map((item, index) => (
                        <tr key={index} className="border-b last:border-0">
                          <td className="py-2">{item.name}</td>
                          <td className="text-center">{item.quantity}</td>
                          <td className="text-right">{formatCurrency(item.price)}</td>
                          <td className="text-right font-semibold">
                            {formatCurrency(item.subtotal)}
                          </td>
                          <td className="text-right">
                            <button
                              type="button"
                              onClick={() => removeItem(index)}
                              className="text-red-500 hover:text-red-700"
                            >
                              <X size={16} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="font-bold text-lg">
                        <td colSpan="3" className="text-right py-2">Total:</td>
                        <td className="text-right">{formatCurrency(formData.total)}</td>
                        <td></td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              )}
            </div>

            {/* Payment Method */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Payment Method
              </label>
              <select
                value={formData.paymentMethod}
                onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-200"
              >
                <option value="cash">Cash</option>
                <option value="card">Card</option>
                <option value="upi">UPI</option>
              </select>
            </div>

            {/* Submit Buttons */}
            <div className="flex gap-4">
              <Button
                type="submit"
                loading={loading}
                disabled={formData.items.length === 0}
              >
                Save Bill
              </Button>
              
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowAddBill(false)}
              >
                Cancel
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Bills List */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">All Bills</h2>
        <Table columns={columns} data={bills} />
      </div>
    </div>
  );
};

export default Billing;
