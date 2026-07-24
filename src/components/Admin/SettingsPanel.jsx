import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { useSettings } from '../../context/SettingsContext';
import './SettingsPanel.css';

const SettingsPanel = ({ setStatus }) => {
  const { settings, loading } = useSettings();
  const [formData, setFormData] = useState(settings);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (settings) {
      // Convert admins array back to comma-separated string for editing
      setFormData({
        ...settings,
        admins: Array.isArray(settings.admins) ? settings.admins.join(', ') : settings.admins,
        currencySymbolsStr: JSON.stringify(settings.currencySymbols || { PKR: 'Rs.', USD: '$', EUR: '€', GBP: '£' }, null, 2),
        supportedLanguagesStr: JSON.stringify(settings.supportedLanguages || ['en', 'ur'], null, 2)
      });
    }
  }, [settings]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('social.')) {
      const key = name.split('.')[1];
      setFormData({ ...formData, social: { ...formData.social, [key]: value } });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setStatus({ type: 'info', message: 'Saving settings...' });

    try {
      // Process admins string back to array
      const adminsArray = typeof formData.admins === 'string'
        ? formData.admins.split(',').map(s => s.trim().toLowerCase()).filter(s => s !== '')
        : formData.admins;

      let parsedSymbols, parsedLangs;
      try {
        parsedSymbols = JSON.parse(formData.currencySymbolsStr);
        parsedLangs = JSON.parse(formData.supportedLanguagesStr);
      } catch (e) {
        throw new Error("Invalid JSON in Localization settings. Please check your syntax.");
      }

      const payload = {
        ...formData,
        admins: adminsArray,
        shippingRate: Number(formData.shippingRate) || 0,
        lowStockThreshold: Number(formData.lowStockThreshold) || 5,
        currencySymbols: parsedSymbols,
        supportedLanguages: parsedLangs
      };

      // Clean up temporary string properties from payload
      delete payload.currencySymbolsStr;
      delete payload.supportedLanguagesStr;

      await api.updateSettings(payload);
      setStatus({ type: 'success', message: 'Settings saved successfully!' });
    } catch (error) {
      console.error(error);
      setStatus({ type: 'error', message: 'Failed to save settings: ' + error.message });
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) return <p>Loading settings...</p>;

  return (
    <form className="settings-panel-form" onSubmit={handleSave}>

      <div className="settings-section">
        <h3>🏬 Global Store Details</h3>
        <div className="admin-form-group">
          <label>Store Name</label>
          <input name="storeName" value={formData.storeName || ''} onChange={handleChange} required />
        </div>
        <div className="admin-form-group">
          <label>Top Announcement Banner</label>
          <input name="announcementText" value={formData.announcementText || ''} onChange={handleChange} />
        </div>
        <div className="admin-form-group">
          <label>Support Email</label>
          <input type="email" name="supportEmail" value={formData.supportEmail || ''} onChange={handleChange} />
        </div>
        <div className="admin-form-group">
          <label>Support Phone</label>
          <input name="supportPhone" value={formData.supportPhone || ''} onChange={handleChange} />
        </div>
        <div className="admin-form-group">
          <label>Store Address</label>
          <input name="address" value={formData.address || ''} onChange={handleChange} />
        </div>
      </div>


      <div className="settings-section">
        <h3>🔗 Social Media Links</h3>
        <div className="settings-grid">
          <div className="admin-form-group">
            <label>Facebook URL</label>
            <input name="social.facebook" value={formData.social?.facebook || ''} onChange={handleChange} />
          </div>
          <div className="admin-form-group">
            <label>Twitter URL</label>
            <input name="social.twitter" value={formData.social?.twitter || ''} onChange={handleChange} />
          </div>
          <div className="admin-form-group">
            <label>Instagram URL</label>
            <input name="social.instagram" value={formData.social?.instagram || ''} onChange={handleChange} />
          </div>
          <div className="admin-form-group">
            <label>YouTube URL</label>
            <input name="social.youtube" value={formData.social?.youtube || ''} onChange={handleChange} />
          </div>
        </div>
      </div>

      <div className="settings-section">
        <h3>⚙️ E-Commerce Config</h3>
        <div className="settings-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
          <div className="admin-form-group">
            <label>Flat Shipping Rate (Rs.)</label>
            <input type="number" name="shippingRate" value={formData.shippingRate} onChange={handleChange} required />
          </div>
          <div className="admin-form-group">
            <label>Low Stock Warning Threshold</label>
            <input type="number" name="lowStockThreshold" value={formData.lowStockThreshold || 5} onChange={handleChange} required />
          </div>
        </div>
      </div>

      <div className="settings-section">
        <h3>🔐 Admin Access Management</h3>
        <div className="admin-form-group">
          <label>Authorized Admin Emails (comma separated)</label>
          <textarea
            name="admins"
            value={formData.admins || ''}
            onChange={handleChange}
            rows="3"
            placeholder="admin1@example.com, admin2@example.com"
            style={{ fontFamily: 'Inter' }}
            required
          />
          <small style={{ color: 'var(--text-secondary)' }}>Warning: Removing your own email will immediately revoke your access to this dashboard.</small>
        </div>
      </div>

      <div className="settings-section">
        <h3>🌍 Localization (JSON format)</h3>
        <div className="settings-grid" style={{ gridTemplateColumns: '1fr' }}>
          <div className="admin-form-group">
            <label>Currency Symbols</label>
            <textarea
              name="currencySymbolsStr"
              value={formData.currencySymbolsStr || ''}
              onChange={handleChange}
              rows="6"
              style={{ fontFamily: 'monospace', fontSize: '13px' }}
            />
          </div>
        </div>
        <div className="admin-form-group" style={{ marginTop: '15px' }}>
          <label>Supported Languages</label>
          <textarea
            name="supportedLanguagesStr"
            value={formData.supportedLanguagesStr || ''}
            onChange={handleChange}
            rows="3"
            style={{ fontFamily: 'monospace', fontSize: '13px' }}
          />
        </div>
      </div>

      <button type="submit" className="admin-btn-primary" disabled={isSaving}>
        {isSaving ? 'Saving Changes...' : 'Save All Settings'}
      </button>

    </form>
  );
};

export default SettingsPanel;
