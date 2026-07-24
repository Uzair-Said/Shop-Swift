import React, { useState, useEffect } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import Papa from 'papaparse';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { api } from '../../services/api';
import AnalyticsDashboard from '../../components/Admin/AnalyticsDashboard';
import { NotificationService } from '../../services/NotificationService';
import { useSettings } from '../../context/SettingsContext';
import SettingsPanel from '../../components/Admin/SettingsPanel';
import './Admin.css';

const AdminAddProduct = () => {
  const quillModules = {
    toolbar: [
      [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
      [{ 'font': [] }],
      [{ 'size': ['small', false, 'large', 'huge'] }],
      ['bold', 'italic', 'underline', 'strike', 'blockquote'],
      [{ 'list': 'ordered' }, { 'list': 'bullet' }, { 'indent': '-1' }, { 'indent': '+1' }],
      [{ 'align': [] }],
      ['link', 'image'],
      ['clean']
    ],
  };

  const { user, isAuthenticated } = useAuth0();
  const { settings } = useSettings();
  
  // Use dynamic admins from settings, fallback to hardcoded if not yet loaded
  const admins = settings?.admins || ["safeer29june@gmail.com"];
  
  const [status, setStatus] = useState(null); // { type: 'info'|'success'|'error', message: string }
  const [showUserDebug, setShowUserDebug] = useState(false);

  const [product, setProduct] = useState({
    Name: '',
    price: '',
    images: [''],
    categ: '',
    type: '',
    description: '',
    quantity: '',
    originalPrice: '',
    variants: [],
  });

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [categoryInput, setCategoryInput] = useState({ name: '', image: '' });
  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard', 'add', 'list', 'categories', 'orders', 'reviews'
  const [editingId, setEditingId] = useState(null);
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [draggedImageIndex, setDraggedImageIndex] = useState(null);
  const [draggedCategoryIndex, setDraggedCategoryIndex] = useState(null);
  const [isUploadingCategoryImg, setIsUploadingCategoryImg] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const productsData = await api.getProducts();
        if (productsData && Object.keys(productsData).length > 0) {
          const loadedProducts = Object.keys(productsData).map((key) => ({ id: key, ...productsData[key] }));
          setProducts(loadedProducts);
        } else {
          setProducts([]);
        }

        const ordersData = await api.getOrders();
        
        const categoriesData = await api.getCategories();
        if (categoriesData && Object.keys(categoriesData).length > 0) {
          const loadedCategories = Object.keys(categoriesData).map((key) => ({ id: key, ...categoriesData[key] }));
          loadedCategories.sort((a, b) => (a.order || 0) - (b.order || 0));
          setCategories(loadedCategories);
        } else {
          setCategories([]);
        }

        if (ordersData && Object.keys(ordersData).length > 0) {
          const loadedOrders = Object.keys(ordersData).map((key) => ({ id: key, ...ordersData[key] }));
          loadedOrders.sort((a, b) => new Date(b.time) - new Date(a.time));
          setOrders(loadedOrders);
        } else {
          setOrders([]);
        }
      } catch (error) {
        console.error('Failed to fetch admin data from API:', error);
      }
    };
    fetchData();
  }, []);

  const handleChange = (e) => {
    setProduct({ ...product, [e.target.name]: e.target.value });
    setStatus(null);
  };

  const handleImageChange = (index, value) => {
    const newImages = [...product.images];
    newImages[index] = value;
    setProduct({ ...product, images: newImages });
  };

  const handleFileUpload = async (index, e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    setIsUploadingImage(true);
    setUploadProgress(0);

    let uploadedCount = 0;
    
    const uploadPromises = files.map(async (file) => {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', 'ml_default');

      try {
        const response = await fetch('https://api.cloudinary.com/v1_1/dwhjzgsg6/image/upload', {
          method: 'POST',
          body: formData,
        });

        if (response.ok) {
          const data = await response.json();
          uploadedCount++;
          setUploadProgress((uploadedCount / files.length) * 100);
          return data.secure_url;
        } else {
          console.error('Upload error:', await response.text());
          return null;
        }
      } catch (err) {
        console.error('Upload error:', err);
        return null;
      }
    });

    const results = await Promise.all(uploadPromises);
    const validUrls = results.filter(url => url !== null);

    if (validUrls.length > 0) {
      let currentImages = [...product.images];
      
      currentImages[index] = validUrls[0];
      
      for (let i = 1; i < validUrls.length; i++) {
        const nextIndex = index + i;
        if (nextIndex < currentImages.length) {
          currentImages[nextIndex] = validUrls[i];
        } else {
          currentImages.push(validUrls[i]);
        }
      }
      
      setProduct({ ...product, images: currentImages });
      setStatus({ type: 'success', message: `${validUrls.length} image(s) uploaded successfully.` });
    } else {
      setStatus({ type: 'error', message: 'Failed to upload images.' });
    }

    setIsUploadingImage(false);
  };

  const handleDragStart = (index) => {
    setDraggedImageIndex(index);
  };

  const handleDragEnter = (index) => {
    if (draggedImageIndex === null || draggedImageIndex === index) return;
    const newImages = [...product.images];
    const draggedItem = newImages[draggedImageIndex];
    newImages.splice(draggedImageIndex, 1);
    newImages.splice(index, 0, draggedItem);
    setDraggedImageIndex(index);
    setProduct({ ...product, images: newImages });
  };

  const handleDragEnd = () => {
    setDraggedImageIndex(null);
  };

  const addImageField = () => {
    setProduct({ ...product, images: [...product.images, ''] });
  };

  const removeImageField = (index) => {
    const newImages = product.images.filter((_, i) => i !== index);
    setProduct({ ...product, images: newImages.length ? newImages : [''] });
  };

  const addVariant = () => {
    const newVariant = { id: Date.now().toString(), name: '', sku: '', price: '', quantity: '' };
    setProduct({ ...product, variants: [...(product.variants || []), newVariant] });
  };

  const updateVariant = (index, field, value) => {
    const newVariants = [...product.variants];
    newVariants[index][field] = value;
    setProduct({ ...product, variants: newVariants });
  };

  const removeVariant = (index) => {
    const newVariants = product.variants.filter((_, i) => i !== index);
    setProduct({ ...product, variants: newVariants });
  };

 
  const handleSubmit = async (e) => {
    e.preventDefault();
    const { Name, price, images, categ, type, description, quantity } = product;
    const validImages = Array.isArray(images) ? images.filter(img => img.trim() !== '') : [];
    
    // Auto-calculate total quantity if variants exist
    let totalQuantity = quantity;
    if (product.variants && product.variants.length > 0) {
      totalQuantity = product.variants.reduce((acc, v) => acc + (Number(v.quantity) || 0), 0);
    }

    if (!Name || !price || validImages.length === 0 || !categ || !description) {
      setStatus({ type: 'error', message: 'Please fill out all required fields.' });
      return;
    }
    const finalProduct = { ...product, images: validImages, quantity: totalQuantity };
    setStatus({ type: 'info', message: editingId ? 'Updating product...' : 'Submitting product...' });
    
    try {
      if (editingId) {
        await api.updateProduct(editingId, finalProduct);
        setStatus({ type: 'success', message: 'Product updated successfully.' });
      } else {
        await api.createProduct(finalProduct);
        setStatus({ type: 'success', message: 'Product added successfully.' });
      }
      setProduct({ Name: '', price: '', images: [''], categ: '', type: '', description: '', quantity: '', originalPrice: '', variants: [] });
      setEditingId(null);
      // Data refetch should ideally happen via state update or re-fetch hook
      // but for now, we rely on the user refreshing or the effect polling
    } catch (error) {
      console.error('❌ API error:', error);
      setStatus({ type: 'error', message: error?.message || 'Error saving product.' });
    }
  };

  const handleEdit = (p) => {
    setProduct({
      Name: p.Name || '',
      price: p.price !== undefined && p.price !== null ? String(p.price) : '',
      images: Array.isArray(p.images) ? p.images : (p.images ? [p.images] : ['']),
      categ: p.categ || '',
      type: p.type || '',
      description: p.description || '',
      quantity: p.quantity !== undefined && p.quantity !== null ? String(p.quantity) : '',
      originalPrice: p.originalPrice !== undefined && p.originalPrice !== null ? String(p.originalPrice) : '',
      variants: p.variants || [],
    });
    setEditingId(p.id || null);
    setStatus({ type: 'info', message: 'Editing product — make changes and Save.' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setProduct({ Name: '', price: '', images: [''], categ: '', type: '', description: '', quantity: '', originalPrice: '', variants: [] });
    setStatus(null);
  };

  const handleCategoryFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsUploadingCategoryImg(true);
    setStatus({ type: 'info', message: 'Uploading image...' });

    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', 'ml_default');

    try {
      const response = await fetch('https://api.cloudinary.com/v1_1/dwhjzgsg6/image/upload', {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        setCategoryInput({ ...categoryInput, image: data.secure_url });
        setStatus({ type: 'success', message: 'Image uploaded successfully.' });
      } else {
        setStatus({ type: 'error', message: 'Failed to upload image.' });
      }
    } catch (err) {
      console.error('Upload error:', err);
      setStatus({ type: 'error', message: 'Error uploading image.' });
    } finally {
      setIsUploadingCategoryImg(false);
    }
  };

  const handleCategoryDragStart = (index) => {
    setDraggedCategoryIndex(index);
  };

  const handleCategoryDragEnter = (index) => {
    if (draggedCategoryIndex === null || draggedCategoryIndex === index) return;
    const newCategories = [...categories];
    const draggedItem = newCategories[draggedCategoryIndex];
    newCategories.splice(draggedCategoryIndex, 1);
    newCategories.splice(index, 0, draggedItem);
    setDraggedCategoryIndex(index);
    setCategories(newCategories);
  };

  const handleCategoryDragEnd = async () => {
    setDraggedCategoryIndex(null);
    setStatus({ type: 'info', message: 'Saving category order...' });
    try {
      const promises = categories.map((cat, index) => {
        const updateData = { name: cat.name, order: index };
        if (cat.image) updateData.image = cat.image;
        return api.updateCategory(cat.id, updateData);
      });
      await Promise.all(promises);
      setStatus({ type: 'success', message: 'Category order updated!' });
    } catch (err) {
      console.error('Error updating category order:', err);
      setStatus({ type: 'error', message: 'Failed to update category order.' });
    }
  };

  const handleCategorySubmit = async (e) => {
    e.preventDefault();
    if (!categoryInput.name.trim()) return;
    setStatus({ type: 'info', message: editingCategoryId ? 'Updating category...' : 'Adding category...' });
    try {
      if (editingCategoryId) {
        await api.updateCategory(editingCategoryId, categoryInput);
        setStatus({ type: 'success', message: 'Category updated.' });
      } else {
        await api.createCategory(categoryInput);
        setStatus({ type: 'success', message: 'Category added.' });
      }
      setCategoryInput({ name: '', image: '' });
      setEditingCategoryId(null);
      const updatedData = await api.getCategories();
      const updatedList = updatedData ? Object.keys(updatedData).map((key) => ({ id: key, ...updatedData[key] })) : [];
      updatedList.sort((a, b) => (a.order || 0) - (b.order || 0));
      setCategories(updatedList);
    } catch (err) {
      console.error('API category error:', err);
      setStatus({ type: 'error', message: err.message || 'Error saving category.' });
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    setStatus({ type: 'info', message: 'Deleting category...' });
    try {
      await api.deleteCategory(id);
      setStatus({ type: 'success', message: 'Category deleted.' });
      const updatedData = await api.getCategories();
      const updatedList = updatedData ? Object.keys(updatedData).map((key) => ({ id: key, ...updatedData[key] })) : [];
      updatedList.sort((a, b) => (a.order || 0) - (b.order || 0));
      setCategories(updatedList);
    } catch (err) {
      console.error('API category delete error:', err);
      setStatus({ type: 'error', message: err.message || 'Error deleting category.' });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product? This cannot be undone.')) return;
    setStatus({ type: 'info', message: 'Deleting product...' });
    try {
      await api.deleteProduct(id);
      setStatus({ type: 'success', message: 'Product deleted.' });
    } catch (error) {
      console.error('❌ API delete error:', error);
      setStatus({ type: 'error', message: error?.message || 'Error deleting product.' });
    }
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    setStatus({ type: 'info', message: 'Updating order status...' });
    try {
      await api.updateOrderStatus(orderId, newStatus);
      setStatus({ type: 'success', message: 'Order status updated.' });
      
      const order = orders.find(o => o.id === orderId);
      if (order) {
        NotificationService.sendShippingUpdate(
          order.user, 
          order.shipping?.phone, 
          { id: orderId }, 
          newStatus
        );
      }
    } catch (error) {
      console.error('❌ API order update error:', error);
      setStatus({ type: 'error', message: error?.message || 'Error updating order.' });
    }
  };

  const handleDeleteOrder = async (orderId) => {
    if (!window.confirm('Delete this order? This cannot be undone.')) return;
    setStatus({ type: 'info', message: 'Deleting order...' });
    try {
      await api.deleteOrder(orderId);
      setStatus({ type: 'success', message: 'Order deleted.' });
    } catch (error) {
      console.error('❌ API order delete error:', error);
      setStatus({ type: 'error', message: error?.message || 'Error deleting order.' });
    }
  };

  const handleDeleteReview = async (productId, reviewId) => {
    if (window.confirm('Are you sure you want to delete this review?')) {
      try {
        await api.deleteReview(productId, reviewId);
        setStatus({ type: 'success', message: 'Review deleted successfully.' });
      } catch (error) {
        console.error('API delete review error:', error);
        setStatus({ type: 'error', message: 'Failed to delete review.' });
      }
    }
  };

  const handleExportCSV = () => {
    if (products.length === 0) return;
    const csvData = products.map(p => ({
      ID: p.id,
      Name: p.Name,
      Category: p.categ,
      Price: p.price,
      OriginalPrice: p.originalPrice || '',
      TotalQuantity: p.quantity,
      Type: p.type || '',
      VariantsCount: p.variants ? p.variants.length : 0,
      Description: p.description
    }));
    const csv = Papa.unparse(csvData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `products_export_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const handleImportCSV = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        setStatus({ type: 'info', message: `Importing ${results.data.length} products...` });
        let successCount = 0;
        for (const row of results.data) {
          try {
            const newProd = {
              Name: row.Name,
              price: Number(row.Price) || 0,
              originalPrice: Number(row.OriginalPrice) || null,
              quantity: Number(row.TotalQuantity) || 0,
              categ: row.Category || 'accessory',
              type: row.Type || '',
              description: row.Description || '',
              images: [''], // Fallback image since CSV doesn't map arrays easily
              variants: []
            };
            await api.createProduct(newProd);
            successCount++;
          } catch (err) {
            console.error('Import error for row', row, err);
          }
        }
        setStatus({ type: 'success', message: `Successfully imported ${successCount} products.` });
        e.target.value = ''; // Reset input
      }
    });
  };

  const handleCategoryExportCSV = () => {
    if (categories.length === 0) return;
    const csvData = categories.map(c => ({
      ID: c.id,
      Name: c.name,
      Image: c.image || '',
      Order: c.order || 0
    }));
    const csv = Papa.unparse(csvData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `categories_export_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const handleCategoryImportCSV = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        setStatus({ type: 'info', message: `Importing ${results.data.length} categories...` });
        let successCount = 0;
        for (const row of results.data) {
          try {
            const newCat = {
              name: row.Name,
              image: row.Image || '',
              order: Number(row.Order) || 0
            };
            await api.createCategory(newCat);
            successCount++;
          } catch (err) {
            console.error('Import error for row', row, err);
          }
        }
        setStatus({ type: 'success', message: `Successfully imported ${successCount} categories.` });
        const updatedData = await api.getCategories();
        const updatedList = updatedData ? Object.keys(updatedData).map((key) => ({ id: key, ...updatedData[key] })) : [];
        updatedList.sort((a, b) => (a.order || 0) - (b.order || 0));
        setCategories(updatedList);
        e.target.value = ''; // Reset input
      }
    });
  };

  // Extract all reviews from products
  const allReviews = products.flatMap(product => {
    if (!product.reviews) return [];
    return Object.keys(product.reviews).map(key => ({
      ...product.reviews[key],
      reviewId: key,
      productId: product.id,
      productName: product.Name
    }));
  }).sort((a, b) => new Date(b.date) - new Date(a.date));

 
  if (!isAuthenticated) {
    return (
      <h2 style={{ textAlign: 'center', marginTop: '2rem' }}>
        ❌ Access Denied: Please sign in to access this page.
      </h2>
    );
  }

  const userEmail = (user && user.email) ? user.email.toLowerCase().trim() : '';
  const normalizedAdmins = admins.map(email => email.toLowerCase().trim());
  
  if (!normalizedAdmins.includes(userEmail)) {
    return (
      <div style={{ textAlign: 'center', marginTop: '2rem' }}>
        <h2>❌ Access Denied: Admins Only</h2>
        <p>Your signed-in email: <strong>{user && user.email ? user.email : 'unknown'}</strong></p>
      </div>
    );
  }
  

  return (
    <div className="admin-container">
      <div className="admin-sidebar">
        <h2>Admin Panel</h2>
        <div className="admin-tabs">
          <button 
            type="button" 
            onClick={() => setActiveTab('dashboard')} 
            className={`admin-tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
          >
            Dashboard
          </button>
          <button 
            type="button" 
            onClick={() => setActiveTab('add')} 
            className={`admin-tab-btn ${activeTab === 'add' ? 'active' : ''}`}
          >
            {editingId ? 'Edit Product' : 'Add Product'}
          </button>
          <button 
            type="button" 
            onClick={() => setActiveTab('list')} 
            className={`admin-tab-btn ${activeTab === 'list' ? 'active' : ''}`}
          >
            Current Products ({products.length})
          </button>
          <button 
            type="button" 
            onClick={() => setActiveTab('categories')} 
            className={`admin-tab-btn ${activeTab === 'categories' ? 'active' : ''}`}
          >
            Categories ({categories.length})
          </button>
          <button 
            type="button" 
            onClick={() => setActiveTab('orders')} 
            className={`admin-tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
          >
            Orders ({orders.length})
          </button>
          <button 
            type="button" 
            onClick={() => setActiveTab('reviews')} 
            className={`admin-tab-btn ${activeTab === 'reviews' ? 'active' : ''}`}
          >
            Reviews ({allReviews.length})
          </button>
          <button 
            type="button" 
            onClick={() => setActiveTab('settings')} 
            className={`admin-tab-btn ${activeTab === 'settings' ? 'active' : ''}`}
          >
            ⚙️ Store Settings
          </button>
        </div>
      </div>

      <div className="admin-content-area">
        <div className="admin-header">
          <h2>
            {activeTab === 'dashboard'
              ? 'Analytics Dashboard'
              : activeTab === 'settings'
              ? 'Store Settings'
              : activeTab === 'add' 
              ? (editingId ? 'Edit Product' : 'Add New Product') 
              : activeTab === 'list' 
                ? 'Current Products' 
                : activeTab === 'categories'
                  ? 'Manage Categories'
                  : activeTab === 'orders'
                    ? 'Manage Orders'
                  : 'Manage Reviews'}
          </h2>
        </div>

        {status && (
          <div className={`admin-status ${status.type}`}>
            {status.type === 'error' && '⚠️ '}
            {status.type === 'success' && '✅ '}
            {status.type === 'info' && 'ℹ️ '}
            {status.message}
          </div>
        )}

        {activeTab === 'settings' ? (
          <SettingsPanel setStatus={setStatus} />
        ) : activeTab === 'dashboard' ? (
          <AnalyticsDashboard orders={orders} products={products} />
        ) : activeTab === 'add' ? (
          <>
            <form onSubmit={handleSubmit} className="admin-form-group">
              <input name="Name" placeholder="Product Name" value={product.Name} onChange={handleChange} required />
              <div style={{ display: 'flex', gap: '15px' }}>
                <input name="price" type="number" placeholder="Sale Price (Rs.)" value={product.price} onChange={handleChange} required style={{ flex: 1 }} />
                <input name="originalPrice" type="number" placeholder="Original Price (Optional)" value={product.originalPrice} onChange={handleChange} style={{ flex: 1 }} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-secondary)' }}>Product Images</label>
                {product.images.map((img, index) => (
                  <div 
                    key={index} 
                    draggable
                    onDragStart={() => handleDragStart(index)}
                    onDragEnter={() => handleDragEnter(index)}
                    onDragEnd={handleDragEnd}
                    onDragOver={(e) => e.preventDefault()}
                    style={{ 
                      display: 'flex', 
                      gap: '8px', 
                      alignItems: 'center', 
                      padding: '8px', 
                      backgroundColor: draggedImageIndex === index ? 'var(--surface-bright)' : 'var(--surface-low)',
                      border: '1px solid var(--border)', 
                      borderRadius: '8px',
                      cursor: 'grab',
                      transition: 'background-color 0.2s'
                    }}
                  >
                    <div style={{ width: '40px', height: '40px', borderRadius: '4px', overflow: 'hidden', backgroundColor: 'var(--surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, cursor: 'grab' }} title="Drag to reorder">
                      {img && img.startsWith('http') ? (
                        <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} draggable="false" />
                      ) : (
                        <span style={{ fontSize: '18px', color: 'var(--text-muted)' }}>☰</span>
                      )}
                    </div>
                    <input 
                      type="url" 
                      placeholder="Image URL (e.g. https://...)" 
                      value={img} 
                      onChange={(e) => handleImageChange(index, e.target.value)} 
                      required={index === 0 && !img}
                      style={{ flex: 1 }}
                    />
                    <span style={{ fontSize: '14px', color: 'var(--text-muted)' }}>or</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(e) => handleFileUpload(index, e)}
                      style={{ maxWidth: '200px', fontSize: '13px' }}
                    />
                    {product.images.length > 1 && (
                      <button type="button" onClick={() => removeImageField(index)} className="admin-btn-secondary" style={{ padding: '0 12px', color: 'var(--danger)' }}>
                        Remove
                      </button>
                    )}
                  </div>
                ))}
                {isUploadingImage && (
                  <div style={{ fontSize: '14px', color: 'var(--primary)', marginTop: '4px' }}>
                    Uploading image... {Math.round(uploadProgress)}%
                  </div>
                )}
                <button type="button" onClick={addImageField} className="admin-debug-btn" style={{ alignSelf: 'flex-start', marginTop: '4px' }}>
                  + Add another image
                </button>
              </div>
              <select name="categ" value={product.categ} onChange={handleChange} required>
                <option value="">Select Category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.name} style={{ textTransform: 'capitalize' }}>{cat.name}</option>
                ))}
              </select>
              <div style={{ marginBottom: '15px' }}>
                <ReactQuill 
                  theme="snow" 
                  value={product.description} 
                  onChange={(val) => setProduct({ ...product, description: val })}
                  placeholder="Product Description (Bold, Italic, Lists etc.)"
                  style={{ backgroundColor: 'var(--surface)', color: 'var(--text-main)' }}
                  modules={quillModules}
                />
              </div>
              
              <div style={{ padding: '15px', border: '1px solid var(--border)', borderRadius: '8px', backgroundColor: 'var(--surface-low)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <label style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-secondary)', margin: 0 }}>Product Variants (Optional)</label>
                  <button type="button" onClick={addVariant} className="admin-btn-secondary" style={{ padding: '4px 8px', fontSize: '12px' }}>+ Add Variant</button>
                </div>
                {product.variants && product.variants.map((v, index) => (
                  <div key={index} style={{ display: 'flex', gap: '8px', marginBottom: '8px', alignItems: 'center' }}>
                    <input placeholder="Name (e.g. Red, XL)" value={v.name} onChange={(e) => updateVariant(index, 'name', e.target.value)} required style={{ flex: 2, padding: '8px' }} />
                    <input placeholder="SKU" value={v.sku} onChange={(e) => updateVariant(index, 'sku', e.target.value)} required style={{ flex: 1, padding: '8px' }} />
                    <input type="number" placeholder="Price Override" value={v.price} onChange={(e) => updateVariant(index, 'price', e.target.value)} style={{ flex: 1, padding: '8px' }} />
                    <input type="number" placeholder="Qty" value={v.quantity} onChange={(e) => updateVariant(index, 'quantity', e.target.value)} required style={{ flex: 1, padding: '8px' }} />
                    <button type="button" onClick={() => removeVariant(index)} style={{ padding: '8px', color: 'var(--danger)', background: 'transparent', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>X</button>
                  </div>
                ))}
                {product.variants && product.variants.length > 0 && (
                  <small style={{ color: 'var(--text-muted)' }}>When variants exist, the total product quantity is automatically calculated from variant quantities.</small>
                )}
              </div>

              <input 
                name="quantity" 
                type="number" 
                placeholder="Global Quantity" 
                value={product.variants && product.variants.length > 0 ? product.variants.reduce((sum, v) => sum + (Number(v.quantity) || 0), 0) : product.quantity} 
                onChange={handleChange} 
                required={!(product.variants && product.variants.length > 0)}
                disabled={product.variants && product.variants.length > 0} 
                style={product.variants && product.variants.length > 0 ? { backgroundColor: 'var(--surface)', color: 'var(--text-muted)' } : {}}
              />
              <select name="type" value={product.type} onChange={handleChange}>
                <option value="">Select product group (Optional)</option>
                <option value="new">New Arrivals</option>
                <option value="featured">Featured</option>
              </select>
              <div className="admin-actions">
                <button type="submit" className="admin-btn-primary" disabled={isUploadingImage || (status && (status.message === 'Submitting product...' || status.message === 'Updating product...'))}>
                  {editingId ? 'Save Changes' : 'Add Product'}
                </button>
                {editingId && (
                  <button type="button" onClick={handleCancelEdit} className="admin-btn-secondary">
                    Cancel
                  </button>
                )}
              </div>
            </form>

            {Array.isArray(product.images) && product.images.some(img => img.trim() !== '') && (
              <div className="admin-preview">
                <strong>Image Preview</strong>
                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
                  {product.images.filter(img => img.trim() !== '').map((img, index) => (
                    <img key={index} src={img} alt={`Preview ${index + 1}`} style={{ maxWidth: '150px', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }} />
                  ))}
                </div>
              </div>
            )}
          </>
        ) : activeTab === 'list' ? (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ margin: 0 }}>Product Catalog</h3>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button onClick={handleExportCSV} className="admin-btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  📥 Export CSV
                </button>
                <label className="admin-btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '5px', cursor: 'pointer', margin: 0 }}>
                  📤 Import CSV
                  <input type="file" accept=".csv" onChange={handleImportCSV} style={{ display: 'none' }} />
                </label>
              </div>
            </div>
            <ul className="admin-product-list">
              {products.map((item) => (
                <li key={item.id} className="admin-product-item">
                  <div className="admin-product-info">
                    <span className="admin-product-name">
                      {item.Name} {item.variants && item.variants.length > 0 && <span style={{fontSize: '12px', background: '#e2e8f0', padding: '2px 6px', borderRadius: '4px', marginLeft: '6px'}}>{item.variants.length} Variants</span>}
                    </span>
                    <div className="admin-product-details">
                      <span className="admin-product-price">Rs. {item.price}</span>
                      <span>•</span>
                      <span>{item.categ}</span>
                      <span>•</span>
                      <span style={{ color: item.quantity > 0 ? '#059669' : '#dc2626' }}>Stock: {item.quantity}</span>
                      <span>•</span>
                      <span>{item.type || 'standard'}</span>
                    </div>
                  </div>
                  <div className="admin-item-actions">
                    <button onClick={() => { handleEdit(item); setActiveTab('add'); }} className="admin-btn-edit">Edit</button>
                    <button onClick={() => handleDelete(item.id)} className="admin-btn-delete">Delete</button>
                  </div>
                </li>
              ))}
              {products.length === 0 && (
                <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                  No products found. Add some to get started!
                </div>
              )}
            </ul>
          </>
        ) : activeTab === 'categories' ? (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ margin: 0, color: 'var(--text-main)', fontSize: '18px' }}>Manage Categories</h3>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button onClick={handleCategoryExportCSV} className="admin-btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  📥 Export CSV
                </button>
                <label className="admin-btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '5px', cursor: 'pointer', margin: 0 }}>
                  📤 Import CSV
                  <input type="file" accept=".csv" onChange={handleCategoryImportCSV} style={{ display: 'none' }} />
                </label>
              </div>
            </div>

            <form onSubmit={handleCategorySubmit} className="admin-form-group" style={{ marginBottom: '20px' }}>
              <div style={{ display: 'flex', gap: '10px' }}>
                <input 
                  name="name" 
                  placeholder="New Category Name" 
                  value={categoryInput.name} 
                  onChange={(e) => setCategoryInput({ ...categoryInput, name: e.target.value })} 
                  required 
                  style={{ flex: 1, padding: '10px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                />
                <div style={{ display: 'flex', flex: 1, gap: '10px' }}>
                  <input 
                    name="image" 
                    placeholder="Image URL (Optional)" 
                    value={categoryInput.image} 
                    onChange={(e) => setCategoryInput({ ...categoryInput, image: e.target.value })} 
                    style={{ flex: 1, padding: '10px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                  />
                  <div style={{ position: 'relative' }}>
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleCategoryFileUpload}
                      disabled={isUploadingCategoryImg}
                      style={{ position: 'absolute', opacity: 0, width: '100%', height: '100%', cursor: 'pointer' }}
                    />
                    <button type="button" className="admin-btn-secondary" disabled={isUploadingCategoryImg} style={{ height: '100%', padding: '10px 20px', whiteSpace: 'nowrap' }}>
                      {isUploadingCategoryImg ? '...' : 'Upload'}
                    </button>
                  </div>
                </div>
                <button type="submit" className="admin-btn-primary" style={{ padding: '10px 20px', whiteSpace: 'nowrap' }}>
                  {editingCategoryId ? 'Update Category' : 'Add Category'}
                </button>
                {editingCategoryId && (
                  <button type="button" onClick={() => { setEditingCategoryId(null); setCategoryInput({ name: '', image: '' }); }} className="admin-btn-secondary" style={{ padding: '10px 20px' }}>
                    Cancel
                  </button>
                )}
              </div>
            </form>
            <ul className="admin-product-list">
              {categories.map((cat, index) => (
                <li 
                  key={cat.id} 
                  className="admin-product-item" 
                  draggable
                  onDragStart={() => handleCategoryDragStart(index)}
                  onDragEnter={() => handleCategoryDragEnter(index)}
                  onDragEnd={handleCategoryDragEnd}
                  onDragOver={(e) => e.preventDefault()}
                  style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    cursor: 'grab',
                    backgroundColor: draggedCategoryIndex === index ? 'var(--surface-bright)' : '',
                    opacity: draggedCategoryIndex === index ? 0.5 : 1
                  }}
                >
                  <div className="admin-product-info" style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '15px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>☰</div>
                    {cat.image ? (
                      <img src={cat.image} alt={cat.name} style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px' }} />
                    ) : (
                      <div style={{ width: '40px', height: '40px', background: '#e2e8f0', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', color: '#64748b', textAlign: 'center' }}>No Img</div>
                    )}
                    <span className="admin-product-name" style={{ textTransform: 'capitalize' }}>{cat.name}</span>
                  </div>
                  <div className="admin-item-actions">
                    <button onClick={() => { setEditingCategoryId(cat.id); setCategoryInput({ name: cat.name, image: cat.image || '' }); }} className="admin-btn-edit">Edit</button>
                    <button onClick={() => handleDeleteCategory(cat.id)} className="admin-btn-delete">Delete</button>
                  </div>
                </li>
              ))}
              {categories.length === 0 && (
                <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                  No categories found. Add one above!
                </div>
              )}
            </ul>
          </>
        ) : activeTab === 'orders' ? (
          <div className="admin-orders-list">
            {orders.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                No orders found.
              </div>
            ) : (
              orders.map((order) => (
                <div key={order.id} className="admin-order-card">
                  <div className="admin-order-header" onClick={() => setExpandedOrderId(expandedOrderId === order.id ? null : order.id)}>
                    <div className="admin-order-info-main">
                      <span className="admin-order-id">#{order.id.slice(-8)}</span>
                      <span className="admin-order-user">{order.user}</span>
                      <span className="admin-order-date">{new Date(order.time).toLocaleString()}</span>
                    </div>
                    <div className="admin-order-status-wrap">
                      <span className="admin-order-total">Rs. {order.total}</span>
                      <select 
                        value={order.status} 
                        onChange={(e) => {
                          e.stopPropagation();
                          handleUpdateOrderStatus(order.id, e.target.value);
                        }}
                        className={`admin-order-status-select status-${order.status}`}
                      >
                        <option value="pending_verification">Pending Verification</option>
                        <option value="processing">Processing</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                      <button 
                        className="admin-btn-delete"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteOrder(order.id);
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                  {expandedOrderId === order.id && (
                    <div className="admin-order-details">
                      <div className="admin-order-shipping-grid">
                        <div className="admin-shipping-col">
                          <h4>Customer Details:</h4>
                          <p><strong>Name:</strong> {order.shipping?.fullName || 'N/A'}</p>
                          <p><strong>Email:</strong> {order.user}</p>
                          <p><strong>Phone:</strong> {order.shipping?.phone || 'N/A'}</p>
                        </div>
                        <div className="admin-shipping-col">
                          <h4>Shipping Address:</h4>
                          <p>{order.shipping?.address || 'N/A'}</p>
                          <p><strong>City:</strong> {order.shipping?.city || 'N/A'}</p>
                        </div>
                        <div className="admin-shipping-col">
                          <h4>Payment Info:</h4>
                          <p>
                            <strong>Method:</strong> 
                            <span style={{ 
                              marginLeft: '8px',
                              padding: '2px 8px', 
                              borderRadius: '4px', 
                              fontSize: '12px',
                              fontWeight: '600',
                              backgroundColor: order.method === 'COD' ? '#fef08a' : order.method === 'Credit/Debit Card (Mock)' ? '#bbf7d0' : '#e2e8f0',
                              color: order.method === 'COD' ? '#854d0e' : order.method === 'Credit/Debit Card (Mock)' ? '#166534' : '#475569'
                            }}>
                              {order.method}
                            </span>
                          </p>
                          <p><strong>Currency:</strong> {order.currency}</p>
                        </div>
                      </div>
                      <h4>Order Items:</h4>
                      <ul className="admin-order-items">
                        {order.items && order.items.map((item, index) => (
                          <li key={index} className="admin-order-item">
                            <img src={Array.isArray(item.images) ? item.images[0] : item.image} alt={item.Name} className="admin-order-item-img" />
                            <div className="admin-order-item-info">
                              <span>{item.Name}</span>
                              <span className="admin-order-item-qty">Qty: {item.qty}</span>
                            </div>
                            <span className="admin-order-item-price">Rs. {item.price * item.qty}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        ) : activeTab === 'reviews' ? (
          <>
            <div className="admin-product-list" style={{ marginTop: '20px' }}>
              {allReviews.length === 0 ? (
                <div style={{ textAlign: 'center', color: '#64748b', padding: '40px' }}>
                  No reviews available yet.
                </div>
              ) : (
                allReviews.map((review) => (
                  <div key={`${review.productId}-${review.reviewId}`} className="admin-product-item" style={{ display: 'flex', flexDirection: 'column', padding: '20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                      <div>
                        <div style={{ fontWeight: '600', color: '#1e293b' }}>{review.userName}</div>
                        <div style={{ fontSize: '12px', color: '#64748b' }}>
                          {new Date(review.date).toLocaleString()} • On product: <span style={{ fontWeight: '500', color: '#3b82f6' }}>{review.productName}</span>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                        <div style={{ color: '#fbbf24', fontWeight: 'bold' }}>{review.rating} / 5</div>
                        <button 
                          onClick={() => handleDeleteReview(review.productId, review.reviewId)} 
                          className="admin-btn-delete"
                          style={{ padding: '6px 12px' }}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                    <div style={{ fontSize: '14px', color: '#475569', backgroundColor: '#f8fafc', padding: '15px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                      {review.comment}
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        ) : null}

        <div className="admin-debug-section">
          <button onClick={() => setShowUserDebug((s) => !s)} className="admin-debug-btn">
            {showUserDebug ? 'Hide' : 'Show'} signed-in user info
          </button>
          {showUserDebug && (
            <pre className="admin-debug-content">
              {JSON.stringify(user, null, 2)}
            </pre>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminAddProduct;
