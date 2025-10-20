import { useState, useEffect } from 'react';
import { Search, Edit2, X, Save } from 'lucide-react';

export default function UpdateCow() {
  const [cows, setCows] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [editingCow, setEditingCow] = useState(null);
  const [formData, setFormData] = useState({
    cowid: '',
    breed: '',
    weight: '',
    status: '',
    DOB: ''
  });

  // Fetch all cows on component mount
  useEffect(() => {
    fetchCows();
  }, []);

  const fetchCows = async (search = '') => {
    setLoading(true);
    setMessage({ text: '', type: '' });
    
    try {
      const url = search 
        ? `http://localhost/livestockmanagement/BACKEND/cows/update_cows.php?search=${encodeURIComponent(search)}`
        : 'http://localhost/livestockmanagement/BACKEND/cows/update_cows.php';
      
      const response = await fetch(url);
      const result = await response.json();

      if (result.success) {
        setCows(result.cows);
        if (result.count === 0) {
          setMessage({ text: 'No cows found', type: 'info' });
        }
      } else {
        setMessage({ text: result.error || 'Error fetching cows', type: 'error' });
      }
    } catch (error) {
      setMessage({ text: 'Network error. Please check your connection.', type: 'error' });
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchCows(searchTerm);
  };

  const handleEdit = (cow) => {
    setEditingCow(cow.cowid);
    setFormData({
      cowid: cow.cowid,
      breed: cow.breed,
      weight: cow.weight,
      status: cow.status,
      DOB: cow.DOB
    });
    setMessage({ text: '', type: '' });
  };

  const handleCancel = () => {
    setEditingCow(null);
    setFormData({
      cowid: '',
      breed: '',
      weight: '',
      status: '',
      DOB: ''
    });
    setMessage({ text: '', type: '' });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ text: '', type: '' });

    try {
      const response = await fetch('http://localhost/livestockmanagement/BACKEND/cows/update_cows.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });

      const result = await response.json();

      if (result.success) {
        setMessage({ text: result.message, type: 'success' });
        setEditingCow(null);
        fetchCows(searchTerm); // Refresh the list
      } else {
        setMessage({ text: result.error || 'Error updating cow', type: 'error' });
      }
    } catch (error) {
      setMessage({ text: 'Network error. Please check your connection.', type: 'error' });
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-md p-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Update Cow Information</h1>

        {/* Search Section */}
        <div className="mb-8">
          <div className="flex gap-3">
            <div className="flex-1">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by Cow ID or Breed..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              />
            </div>
            <button
              onClick={handleSearch}
              disabled={loading}
              className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center gap-2 disabled:bg-gray-400"
            >
              <Search size={20} />
              Search
            </button>
            <button
              onClick={() => {
                setSearchTerm('');
                fetchCows();
              }}
              className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition"
            >
              Show All
            </button>
          </div>
        </div>

        {/* Message Display */}
        {message.text && (
          <div className={`p-4 mb-6 rounded-lg border ${
            message.type === 'success' 
              ? 'bg-green-50 text-green-800 border-green-200' 
              : message.type === 'error'
              ? 'bg-red-50 text-red-800 border-red-200'
              : 'bg-blue-50 text-blue-800 border-blue-200'
          }`}>
            {message.text}
          </div>
        )}

        {/* Loading State */}
        {loading && !editingCow && (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
            <p className="mt-2 text-gray-600">Loading cows...</p>
          </div>
        )}

        {/* Cows Table */}
        {!loading && cows.length > 0 && !editingCow && (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-100 border-b-2 border-gray-300">
                  <th className="px-4 py-3 text-left font-semibold text-gray-700">Cow ID</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-700">Breed</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-700">Weight (kg)</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-700">Status</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-700">Date of Birth</th>
                  <th className="px-4 py-3 text-center font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {cows.map((cow, index) => (
                  <tr 
                    key={cow.cowid} 
                    className={`border-b hover:bg-gray-50 transition ${
                      index % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                    }`}
                  >
                    <td className="px-4 py-3 font-medium">{cow.cowid}</td>
                    <td className="px-4 py-3">{cow.breed}</td>
                    <td className="px-4 py-3">{cow.weight}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        cow.status === 'healthy' ? 'bg-green-100 text-green-800' :
                        cow.status === 'sick' ? 'bg-red-100 text-red-800' :
                        cow.status === 'pregnant' ? 'bg-purple-100 text-purple-800' :
                        cow.status === 'lactating' ? 'bg-blue-100 text-blue-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {cow.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">{cow.DOB}</td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => handleEdit(cow)}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
                      >
                        <Edit2 size={16} />
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-4 text-gray-600 text-sm">
              Showing {cows.length} cow{cows.length !== 1 ? 's' : ''}
            </p>
          </div>
        )}

        {/* Edit Form */}
        {editingCow && (
          <div className="border-2 border-green-500 rounded-lg p-6 bg-green-50">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">
                Editing Cow: {editingCow}
              </h2>
              <button
                onClick={handleCancel}
                className="text-gray-600 hover:text-gray-800 transition"
              >
                <X size={24} />
              </button>
            </div>

            <div className="bg-white rounded-lg p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-gray-700 font-medium mb-2">
                    Cow ID
                  </label>
                  <input
                    type="text"
                    name="cowid"
                    value={formData.cowid}
                    disabled
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-gray-700 font-medium mb-2">
                    Breed <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="breed"
                    value={formData.breed}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
                  />
                </div>

                <div>
                  <label className="block text-gray-700 font-medium mb-2">
                    Weight (kg) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="weight"
                    value={formData.weight}
                    onChange={handleChange}
                    required
                    step="0.01"
                    min="0"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
                  />
                </div>

                <div>
                  <label className="block text-gray-700 font-medium mb-2">
                    Status <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none bg-white"
                  >
                    <option value="">Select status</option>
                    <option value="healthy">Healthy</option>
                    <option value="sick">Sick</option>
                    <option value="pregnant">Pregnant</option>
                    <option value="lactating">Lactating</option>
                    <option value="dry">Dry</option>
                    <option value="normal">Normal</option>
                  </select>
                </div>

                <div>
                  <label className="block text-gray-700 font-medium mb-2">
                    Date of Birth <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    name="DOB"
                    value={formData.DOB}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={handleUpdate}
                  disabled={loading}
                  className="flex-1 py-3 px-4 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center justify-center gap-2 disabled:bg-gray-400 font-medium"
                >
                  <Save size={20} />
                  {loading ? 'Updating...' : 'Save Changes'}
                </button>
                <button
                  onClick={handleCancel}
                  className="px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition font-medium"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* No Results */}
        {!loading && cows.length === 0 && !editingCow && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No cows found. Try a different search or add new cows.</p>
          </div>
        )}
      </div>
    </div>
  );
}